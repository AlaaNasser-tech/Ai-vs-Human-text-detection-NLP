import React, { useState } from "react";
import {
  Github,
  HelpCircle,
  Info,
  Moon,
  RefreshCw,
  Settings,
  Sparkles,
  Sun,
} from "lucide-react";

export default function Navbar({
  darkMode,
  onToggleTheme,
  health,
  onRefreshHealth,
  apiUrl,
  onApiUrlChange,
  onOpenModal,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <header className="sticky top-3 z-30 mb-6">
      <div className="glass-card px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-cyan-500 flex items-center justify-center shadow-glow shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                AI Text Detection
              </h1>
              <span className="hidden sm:inline-block text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                v1.4
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 hidden md:block">
              Graduation Project · Multi-Model Transformer Detection
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Live API Status Pill */}
          <button
            type="button"
            onClick={onRefreshHealth}
            title="Click to re-check FastAPI /health"
            className={`hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-transform hover:-translate-y-0.5 ${
              health.online
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/25"
                : "bg-rose-500/10 text-rose-600 dark:text-rose-300 border-rose-500/25"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                health.online ? "bg-emerald-400 animate-pulse" : "bg-rose-500"
              }`}
            />
            <span>
              {health.online ? `API Live · ${health.device}` : "API Offline"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal("about")}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/80 transition"
          >
            <Info className="w-3.5 h-3.5" />
            About
          </button>

          <button
            type="button"
            onClick={() => onOpenModal("help")}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/80 transition"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Help
          </button>

          <a
            href="https://github.com/AlaaNasser-tech/Ai-vs-Human-text-detection-NLP"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub Repository"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/80 transition"
          >
            <Github className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            aria-label="API Settings"
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/80 transition"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle Theme"
            className="p-2 rounded-xl bg-slate-100 dark:bg-navy-800 text-slate-700 dark:text-amber-300 border border-slate-200/80 dark:border-slate-700/60 hover:scale-105 transition"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible API Settings Bar */}
      {settingsOpen && (
        <div className="mt-2 glass-card p-4 animate-fade-in flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              FastAPI Backend URL
            </label>
            <input
              type="text"
              value={apiUrl}
              onChange={(e) => onApiUrlChange(e.target.value)}
              placeholder="http://127.0.0.1:8000"
              className="w-full px-3.5 py-2 rounded-xl text-sm font-mono bg-white dark:bg-navy-950 border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="button"
            onClick={onRefreshHealth}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Test Connection
          </button>
        </div>
      )}
    </header>
  );
}
