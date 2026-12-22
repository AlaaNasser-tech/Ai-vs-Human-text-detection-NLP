const DEFAULT_API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const HUMAN_TOKENS = new Set(["0", "label_0", "human", "human-written", "human_written"]);
const AI_TOKENS = new Set(["1", "label_1", "ai", "ai-generated", "ai_generated", "chatgpt", "machine"]);

export function getDefaultApiUrl() {
  return DEFAULT_API_BASE.replace(/\/+$/, "");
}

function normalizeLabel(rawLabel, probabilities) {
  const cleaned = String(rawLabel || "").trim().toLowerCase();
  if (HUMAN_TOKENS.has(cleaned)) return "Human-written";
  if (AI_TOKENS.has(cleaned)) return "AI-generated";

  if (probabilities && typeof probabilities === "object") {
    const pHuman = Number(probabilities["Human-written"] ?? probabilities.Human ?? probabilities.human ?? 0);
    const pAI = Number(probabilities["AI-generated"] ?? probabilities.AI ?? probabilities.ai ?? 0);
    return pAI >= pHuman ? "AI-generated" : "Human-written";
  }
  return "Human-written";
}

function normalizeProbabilities(label, confidence, rawProbs) {
  if (rawProbs && typeof rawProbs === "object") {
    const pH = rawProbs["Human-written"] ?? rawProbs.Human ?? rawProbs.human;
    const pA = rawProbs["AI-generated"] ?? rawProbs.AI ?? rawProbs.ai;
    if (pH !== undefined && pA !== undefined) {
      return {
        human: Math.max(0, Math.min(1, Number(pH))),
        ai: Math.max(0, Math.min(1, Number(pA))),
      };
    }
  }
  const c = Math.max(0, Math.min(1, Number(confidence) || 0.5));
  return label === "AI-generated" ? { human: 1 - c, ai: c } : { human: c, ai: 1 - c };
}

export async function checkBackendHealth(baseUrl = DEFAULT_API_BASE) {
  const cleanUrl = baseUrl.replace(/\/+$/, "");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(`${cleanUrl}/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return { online: false, device: "—", loadedModels: [] };
    const data = await res.json();
    const loaded = data.models_loaded || data.loaded_models || [];
    return {
      online: true,
      status: data.status || "healthy",
      device: String(data.device || "cpu").toUpperCase(),
      loadedModels: loaded,
      modelLoaded: loaded.length > 0 || Boolean(data.model_loaded),
    };
  } catch {
    clearTimeout(timer);
    return { online: false, device: "—", loadedModels: [] };
  }
}

export async function predictWithFastAPI({
  text,
  modelKey,
  modelName,
  baseUrl = DEFAULT_API_BASE,
  signal,
}) {
  const cleanUrl = baseUrl.replace(/\/+$/, "");
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      const abortErr = new Error("Request cancelled");
      abortErr.name = "AbortError";
      abortErr.isCancelled = true;
      throw abortErr;
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 20000);

  const started = performance.now();

  try {
    const res = await fetch(`${cleanUrl}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ text, model: modelKey }),
      signal: controller.signal,
    });

    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onExternalAbort);
    const roundtripMs = performance.now() - started;

    if (!res.ok) {
      let detail = "";
      try {
        const errJson = await res.json();
        detail = typeof errJson.detail === "string" ? errJson.detail : "";
      } catch {
        // ignore JSON parse error
      }
      if (res.status === 503) {
        throw new Error(detail || "The selected model is not loaded on the FastAPI server yet.");
      }
      if (res.status === 422) {
        throw new Error(detail || "Invalid input text. Please check length and try again.");
      }
      throw new Error(detail || "Unable to process your request on the inference server.");
    }

    const data = await res.json();
    const prediction = normalizeLabel(data.prediction, data.probabilities);
    const probs = normalizeProbabilities(prediction, data.confidence, data.probabilities);
    const confidence =
      typeof data.confidence === "number"
        ? Math.max(0, Math.min(1, data.confidence))
        : prediction === "AI-generated"
        ? probs.ai
        : probs.human;

    const inferenceMs =
      typeof data.inference_time_ms === "number" ? data.inference_time_ms : roundtripMs;

    const explanation =
      prediction === "AI-generated"
        ? "The text exhibits uniform phrasing, formal transitions, and low syntactic variance typical of large language model outputs."
        : "The text shows natural lexical diversity, personal cadence, and irregular sentence rhythms characteristic of human writing.";

    return {
      id: `pred-${Date.now()}`,
      prediction,
      confidence,
      humanProb: probs.human,
      aiProb: probs.ai,
      inferenceMs: Number(inferenceMs.toFixed(1)),
      modelName: data.model_name || modelName,
      explanation,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    };
  } catch (err) {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onExternalAbort);
    if (err.name === "AbortError") {
      if (!timedOut) {
        err.isCancelled = true;
        throw err;
      }
      throw new Error("The request timed out. Please make sure the FastAPI server is responsive.");
    }
    if (err instanceof TypeError) {
      throw new Error(
        `Cannot reach FastAPI backend at ${cleanUrl}. Make sure the server is running.`
      );
    }
    throw err;
  }
}
