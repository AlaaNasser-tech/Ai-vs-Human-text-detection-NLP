import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bot, CheckCircle2, Clock, Cpu, UserCheck } from "lucide-react";

export default function ResultCard({ result }) {
  const [displayPct, setDisplayPct] = useState(0);

  const targetPct = Math.round(result.confidence * 1000) / 10;
  const humanPct = Math.round(result.humanProb * 1000) / 10;
  const aiPct = Math.round(result.aiProb * 1000) / 10;
  const isHuman = result.prediction === "Human-written";

  useEffect(() => {
    setDisplayPct(0);
    const start = performance.now();
    const duration = 850;
    let animId = 0;

    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayPct(Number((targetPct * eased).toFixed(1)));
      if (t < 1) animId = requestAnimationFrame(tick);
    }
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [result, targetPct]);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - targetPct / 100);

  return (
    <motion.div
      key={result.id || result.timestamp}
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Top Verdict Badge */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <motion.div
          initial={{ scale: 0.86, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border shadow-sm ${
            isHuman
              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/35"
              : "bg-pink-500/12 text-pink-700 dark:text-pink-300 border-pink-500/35"
          }`}
        >
          {isHuman ? <UserCheck className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
          {result.prediction}
        </motion.div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Analysis Complete
        </span>
      </div>

      {/* Circular Confidence Meter + Dual Probability Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-[144px_1fr] gap-6 items-center">
        <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
          <div
            className={`absolute inset-3 rounded-full blur-xl opacity-25 ${
              isHuman ? "bg-emerald-500" : "bg-pink-500"
            }`}
          />
          <svg className="relative w-full h-full -rotate-90" viewBox="0 0 124 124">
            <defs>
              <linearGradient id="meterHuman" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
              <linearGradient id="meterAI" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
            <circle
              cx="62"
              cy="62"
              r={radius}
              fill="none"
              stroke="currentColor"
              className="text-slate-200/80 dark:text-slate-800/90"
              strokeWidth="9"
            />
            <motion.circle
              cx="62"
              cy="62"
              r={radius}
              fill="none"
              stroke={isHuman ? "url(#meterHuman)" : "url(#meterAI)"}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono tabular-nums text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {displayPct.toFixed(1)}%
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Confidence
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-emerald-600 dark:text-emerald-400">Human Probability</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">{humanPct.toFixed(1)}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: `${humanPct}%` }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-pink-600 dark:text-pink-400">AI Probability</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">{aiPct.toFixed(1)}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: `${aiPct}%` }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Prediction Explanation */}
      <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-navy-950/70 border border-slate-200/80 dark:border-slate-800">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
          Prediction Explanation
        </div>
        <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {result.explanation}
        </p>
      </div>

      {/* Footer Meta Chips */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-100/70 dark:bg-navy-950/60 border border-slate-200/70 dark:border-slate-800">
          <Cpu className="w-4 h-4 text-indigo-500 dark:text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Model Name
            </div>
            <div className="text-xs font-mono font-bold truncate text-slate-900 dark:text-white">
              {result.modelName}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-100/70 dark:bg-navy-950/60 border border-slate-200/70 dark:border-slate-800">
          <Clock className="w-4 h-4 text-purple-500 dark:text-purple-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Inference Time
            </div>
            <div className="text-xs font-mono font-bold text-slate-900 dark:text-white">
              {result.inferenceMs} ms
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
