import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ClipboardPaste,
  Sparkles,
  Trash2,
  Waves,
  X,
} from "lucide-react";
import Navbar from "./components/Navbar";
import LoadingCard from "./components/LoadingCard";
import ResultCard from "./components/ResultCard";
import ModelInfoCard from "./components/ModelInfoCard";
import HistoryCard from "./components/HistoryCard";
import { EXAMPLE_TEXTS, MODELS } from "./data/models";
import {
  checkBackendHealth,
  getDefaultApiUrl,
  predictWithFastAPI,
} from "./services/api";

// Real-time prediction configuration (adjust debounce delay here if needed)
export const REALTIME_DEBOUNCE_MS = 450;
const MIN_REALTIME_CHARS = 10;
const MAX_CHARS = 10000;

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [apiUrl, setApiUrl] = useState(getDefaultApiUrl());
  const [health, setHealth] = useState({ online: false, device: "—", loadedModels: [] });
  const [selectedModelKey, setSelectedModelKey] = useState(MODELS[0].key);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeModal, setActiveModal] = useState(null);
  const [toast, setToast] = useState(null);

  const debounceTimerRef = useRef(null);
  const abortControllerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const selectedModel = useMemo(
    () => MODELS.find((m) => m.key === selectedModelKey) || MODELS[0],
    [selectedModelKey]
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  const showToast = useCallback((message) => {
    clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => {
    clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const refreshHealth = useCallback(async () => {
    const status = await checkBackendHealth(apiUrl);
    setHealth(status);
  }, [apiUrl]);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const wordCount = useMemo(() => {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [text]);

  const runPrediction = useCallback(
    async (inputText, modelObj, { isManual = false } = {}) => {
      const cleaned = inputText.trim();

      if (!cleaned) {
        if (isManual) showToast("Please enter or paste some text before analyzing.");
        return;
      }
      if (cleaned.length < MIN_REALTIME_CHARS) {
        if (isManual) {
          showToast(`Text is too short. Please enter at least ${MIN_REALTIME_CHARS} characters.`);
        }
        return;
      }
      if (inputText.length > MAX_CHARS) {
        showToast(`Text exceeds the ${MAX_CHARS.toLocaleString()}-character limit.`);
        return;
      }

      // Cancel any previous in-flight request before starting a new one
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);
      try {
        const predictionResult = await predictWithFastAPI({
          text: cleaned,
          modelKey: modelObj.key,
          modelName: modelObj.name,
          baseUrl: apiUrl,
          signal: controller.signal,
        });

        // Ignore if this request was superseded
        if (controller.signal.aborted) return;

        setResult(predictionResult);
        setHistory((prev) => [predictionResult, ...prev].slice(0, 10));
        setHealth((prev) => (prev.online ? prev : { ...prev, online: true }));
      } catch (err) {
        // Silently ignore intentionally cancelled requests
        if (err?.isCancelled || err?.name === "AbortError") {
          return;
        }
        showToast(err?.message || "Unable to reach the prediction API.");
        refreshHealth();
      } finally {
        if (abortControllerRef.current === controller) {
          setLoading(false);
          abortControllerRef.current = null;
        }
      }
    },
    [apiUrl, refreshHealth, showToast]
  );

  // Automatic real-time prediction with 450 ms debounce & request cancellation
  useEffect(() => {
    clearTimeout(debounceTimerRef.current);

    // Abort any in-flight request immediately as the user keeps typing
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setLoading(false);
    }

    const cleaned = text.trim();
    if (!cleaned) {
      setResult(null);
      return undefined;
    }

    if (cleaned.length < MIN_REALTIME_CHARS || text.length > MAX_CHARS) {
      return undefined;
    }

    debounceTimerRef.current = setTimeout(() => {
      runPrediction(text, selectedModel, { isManual: false });
    }, REALTIME_DEBOUNCE_MS);

    return () => {
      clearTimeout(debounceTimerRef.current);
    };
  }, [text, selectedModel, runPrediction]);

  // Cleanup timers and pending requests on unmount
  useEffect(() => {
    return () => {
      clearTimeout(debounceTimerRef.current);
      clearTimeout(toastTimerRef.current);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleManualAnalyze = () => {
    clearTimeout(debounceTimerRef.current);
    runPrediction(text, selectedModel, { isManual: true });
  };

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) setText(clip);
    } catch {
      showToast("Clipboard access was blocked by the browser. Please paste with Ctrl+V.");
    }
  };

  const handleClear = () => {
    clearTimeout(debounceTimerRef.current);
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setLoading(false);
    setText("");
    setResult(null);
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden bg-dot-grid">
      {/* Ambient Background Glow Blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="animate-blob absolute -top-28 -left-24 w-96 h-96 rounded-full bg-purple-600/20 dark:bg-purple-600/25 blur-3xl" />
        <div className="animate-blob-delayed absolute top-16 -right-24 w-[28rem] h-[28rem] rounded-full bg-cyan-500/15 dark:bg-cyan-500/20 blur-3xl" />
        <div className="animate-blob absolute bottom-0 left-1/3 w-96 h-96 rounded-full bg-blue-600/15 dark:bg-blue-600/20 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-12">
        <Navbar
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((d) => !d)}
          health={health}
          onRefreshHealth={refreshHealth}
          apiUrl={apiUrl}
          onApiUrlChange={setApiUrl}
          onOpenModal={setActiveModal}
        />

        {/* Main 2-Column Workspace */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          {/* Left: Input Card */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 glass-card p-5 sm:p-6 flex flex-col"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Input Text
              </h2>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Select NLP Model"
                  value={selectedModelKey}
                  onChange={(e) => setSelectedModelKey(e.target.value)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-navy-950 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {MODELS.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20">
                  Active · {selectedModel.params}
                </span>
              </div>
            </div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or type any paragraph to analyze automatically... (minimum 10 characters)"
              rows={9}
              className="w-full flex-1 p-4 rounded-xl text-sm leading-relaxed bg-white/90 dark:bg-navy-950/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500 transition resize-y"
            />

            {/* Counters */}
            <div className="flex flex-wrap items-center justify-between gap-2 mt-3 mb-4 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>
                {text.length.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters ·{" "}
                {wordCount.toLocaleString()} words
              </span>
              <span className="text-[11px] font-sans font-medium text-indigo-500 dark:text-cyan-400">
                Real-time Detection Active ({REALTIME_DEBOUNCE_MS}ms)
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <motion.button
                type="button"
                disabled={loading}
                whileHover={loading ? {} : { y: -1.5 }}
                whileTap={loading ? {} : { scale: 0.985 }}
                onClick={handleManualAnalyze}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white cta-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4" />
                {loading ? "Analyzing..." : "Analyze Text"}
              </motion.button>

              <button
                type="button"
                onClick={handlePaste}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-400/50 hover:-translate-y-0.5 transition"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Paste
              </button>

              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-rose-400/50 hover:text-rose-500 hover:-translate-y-0.5 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>

            {/* Example Pill Buttons */}
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_TEXTS.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => setText(ex.text)}
                  className="px-3 py-1.5 rounded-full text-[11px] font-medium bg-slate-100/90 dark:bg-navy-950/70 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-400/50 hover:text-indigo-600 dark:hover:text-cyan-300 transition"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </motion.section>

          {/* Right: Analysis Results / Loading / Empty State */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.06 }}
            className="lg:col-span-5 glass-card p-5 sm:p-6 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Analysis Results
              </h2>
              {result && !loading && (
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {result.timestamp}
                </span>
              )}
            </div>

            <div className="flex-1 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {loading ? (
                  <LoadingCard key="loading" modelName={selectedModel.name} />
                ) : result ? (
                  <ResultCard key={result.id} result={result} />
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-10 px-4"
                  >
                    <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500/15 via-blue-500/15 to-cyan-500/15 border border-indigo-400/25 flex items-center justify-center">
                      <Waves className="w-9 h-9 text-indigo-500 dark:text-cyan-400" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                      No Text Analyzed Yet
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 max-w-xs mx-auto mb-4">
                      Start typing or paste text on the left — real-time detection runs
                      automatically after you pause, or click <strong>Analyze Text</strong> anytime.
                    </p>
                    <span className="inline-block px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-slate-200/70 dark:bg-navy-800 text-slate-600 dark:text-slate-300">
                      Ready for Input
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.section>
        </main>

        {/* Bottom 2-Column Section: Model Info + Recent History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ModelInfoCard model={selectedModel} />
          <HistoryCard history={history} onClearHistory={() => setHistory([])} />
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Graduation Project · Faculty of Computer Science · Helwan National University · 2026
        </footer>
      </div>

      {/* Friendly Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            role="alert"
            className="fixed bottom-5 right-5 z-50 max-w-sm glass-card px-4 py-3.5 border-rose-500/35 dark:border-rose-400/35 flex items-start gap-3"
          >
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 flex-1">
              <div className="font-semibold text-rose-600 dark:text-rose-300 mb-0.5">
                Prediction Error
              </div>
              {toast.message}
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* About / Help Modal */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card max-w-md w-full p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {activeModal === "about" ? "About AI Text Detection" : "Quick Help"}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {activeModal === "about" ? (
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Real-time React + Tailwind + Framer Motion interface for our multi-model NLP
                  Graduation Project (MiniLM, ELECTRA, DistilBERT, RoBERTa, DeBERTa, BERT),
                  connected directly to the existing FastAPI backend.
                </p>
              ) : (
                <ul className="text-sm space-y-2 text-slate-600 dark:text-slate-300 list-disc pl-5">
                  <li>Start typing or paste text — predictions run automatically after {REALTIME_DEBOUNCE_MS}ms.</li>
                  <li>Use the Analyze Text button anytime to trigger a manual prediction.</li>
                  <li>Open Settings in the top bar to adjust the FastAPI URL if needed.</li>
                </ul>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
