import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, CheckCircle2 } from "lucide-react";
import { LOADING_STEPS } from "../data/models";

export default function LoadingCard({ modelName }) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    setStepIdx(0);
    const interval = setInterval(() => {
      setStepIdx((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 340);
    return () => clearInterval(interval);
  }, [modelName]);

  return (
    <motion.div
      key="loading-card"
      initial={{ opacity: 0, scale: 0.975 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.975 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center justify-center py-7 px-4"
      role="status"
      aria-live="polite"
    >
      {/* Dual Counter-Rotating Rings + Soft Halo + AI Brain */}
      <div className="relative w-32 h-32 flex items-center justify-center mb-6">
        <motion.div
          animate={{ opacity: [0.35, 0.65, 0.35], scale: [0.92, 1.08, 0.92] }}
          transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
          className="absolute inset-3 rounded-full bg-gradient-to-tr from-indigo-500/25 via-purple-500/20 to-cyan-400/25 blur-xl"
        />

        <motion.svg
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3.6, ease: "linear" }}
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 120 120"
        >
          <defs>
            <linearGradient id="outerRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          <circle
            cx="60"
            cy="60"
            r="53"
            fill="none"
            stroke="currentColor"
            className="text-slate-200/80 dark:text-slate-800/80"
            strokeWidth="2.5"
          />
          <circle
            cx="60"
            cy="60"
            r="53"
            fill="none"
            stroke="url(#outerRingGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="96 240"
          />
        </motion.svg>

        <motion.svg
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 5.4, ease: "linear" }}
          className="absolute inset-3 w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)]"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="url(#outerRingGrad)"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="44 120"
          />
        </motion.svg>

        <motion.div
          animate={{ scale: [0.96, 1.04, 0.96] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="relative w-16 h-16 rounded-2xl bg-white/90 dark:bg-navy-900/90 border border-indigo-400/25 flex items-center justify-center shadow-lg"
        >
          <Brain className="w-8 h-8 text-indigo-600 dark:text-cyan-300" />
        </motion.div>
      </div>

      <h3 className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white mb-1">
        Analyzing with {modelName}
      </h3>

      <div className="h-5 mb-5 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={LOADING_STEPS[stepIdx]}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className="text-xs font-medium text-indigo-600 dark:text-indigo-300"
          >
            {LOADING_STEPS[stepIdx]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Sleek Indeterminate Progress Line */}
      <div className="w-full max-w-xs h-1 rounded-full bg-slate-200/90 dark:bg-slate-800/90 overflow-hidden relative mb-6">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "280%" }}
          transition={{ repeat: Infinity, duration: 1.35, ease: [0.4, 0, 0.2, 1] }}
          className="absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400"
        />
      </div>

      {/* Clean Sequential Step List */}
      <div className="w-full max-w-xs space-y-1.5 text-xs">
        {LOADING_STEPS.map((label, idx) => {
          const done = idx < stepIdx;
          const active = idx === stepIdx;
          return (
            <motion.div
              key={label}
              layout
              className={`flex items-center justify-between px-3 py-1.5 rounded-xl transition-colors duration-300 ${
                active
                  ? "bg-indigo-500/10 dark:bg-indigo-400/15 text-indigo-700 dark:text-indigo-200 font-medium border border-indigo-500/20"
                  : done
                  ? "text-emerald-600 dark:text-emerald-400/90"
                  : "text-slate-400 dark:text-slate-600"
              }`}
            >
              <span className="flex items-center gap-2">
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      active ? "bg-indigo-500 dark:bg-cyan-400 animate-ping" : "bg-slate-400/40"
                    }`}
                  />
                )}
                {label}
              </span>
              {active && (
                <span className="font-mono text-[10px] uppercase tracking-wider opacity-80">
                  Running
                </span>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
