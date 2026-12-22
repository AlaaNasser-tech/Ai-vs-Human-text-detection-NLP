/**
 * Mock JSON API simulator for frontend development and UI demonstration.
 * Replace `simulatePrediction` with a real `fetch()` call when connecting your API.
 */

const AI_PHRASES = [
  "it is important",
  "healthcare provider",
  "may indicate",
  "leveraging",
  "self-attention",
  "state-of-the-art",
  "in conclusion",
  "furthermore",
  "moreover",
  "comprehensive",
  "underlying",
  "revolutionized",
];

const HUMAN_PHRASES = [
  "hi,",
  "hello,",
  "thanks for",
  "regards,",
  "dr.",
  "honestly,",
  "i kept",
  "over coffee",
  "my thesis",
  "please visit",
];

export const INITIAL_MOCK_HISTORY = [
  {
    id: "mock-1",
    timestamp: "10:42:18",
    modelName: "DeBERTa-v3-small",
    prediction: "AI-generated",
    confidence: 0.984,
    humanProb: 0.016,
    aiProb: 0.984,
    inferenceMs: 14.2,
  },
  {
    id: "mock-2",
    timestamp: "10:35:04",
    modelName: "MiniLM",
    prediction: "Human-written",
    confidence: 0.968,
    humanProb: 0.968,
    aiProb: 0.032,
    inferenceMs: 2.4,
  },
];

export async function simulatePrediction({ text, model }) {
  // Simulate realistic network + inference latency so the loading animation plays smoothly
  await new Promise((resolve) => setTimeout(resolve, 2100));

  const lower = text.toLowerCase();
  const aiScore = AI_PHRASES.reduce((acc, p) => acc + (lower.includes(p) ? 1 : 0), 0);
  const humanScore = HUMAN_PHRASES.reduce((acc, p) => acc + (lower.includes(p) ? 1 : 0), 0);

  let prediction = "Human-written";
  let humanProb = 0.946;
  let aiProb = 0.054;

  if (aiScore > humanScore) {
    prediction = "AI-generated";
    aiProb = Math.min(0.992, 0.91 + aiScore * 0.024);
    humanProb = Number((1 - aiProb).toFixed(4));
  } else if (humanScore > aiScore) {
    prediction = "Human-written";
    humanProb = Math.min(0.991, 0.92 + humanScore * 0.022);
    aiProb = Number((1 - humanProb).toFixed(4));
  } else {
    const words = text.trim().split(/\s+/);
    const avgWordLen = words.reduce((s, w) => s + w.length, 0) / Math.max(1, words.length);
    if (avgWordLen >= 5.6) {
      prediction = "AI-generated";
      aiProb = 0.884;
      humanProb = 0.116;
    } else {
      prediction = "Human-written";
      humanProb = 0.912;
      aiProb = 0.088;
    }
  }

  const confidence = prediction === "AI-generated" ? aiProb : humanProb;
  const baseLatency = parseFloat(model.inferenceTime) || 9.5;
  const inferenceMs = Number((baseLatency + (Math.random() * 1.4 - 0.5)).toFixed(1));

  const explanation =
    prediction === "AI-generated"
      ? "Mock API response: High statistical regularity, formal transitions, and uniform sentence structure consistent with AI-generated prose."
      : "Mock API response: Natural lexical variety, conversational cadence, and irregular sentence rhythms typical of human writing.";

  return {
    id: `pred-${Date.now()}`,
    prediction,
    confidence: Number(confidence.toFixed(4)),
    humanProb: Number(humanProb.toFixed(4)),
    aiProb: Number(aiProb.toFixed(4)),
    inferenceMs,
    modelName: model.name,
    explanation,
    timestamp: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };
}
