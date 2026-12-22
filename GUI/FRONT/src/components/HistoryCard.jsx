import React from "react";
import { History, Trash2 } from "lucide-react";

export default function HistoryCard({ history, onClearHistory }) {
  return (
    <section className="glass-card p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-500 dark:text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Recent History
          </h2>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-rose-500 hover:bg-rose-500/10 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-10 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-700/70 rounded-xl">
          No predictions yet. Completed analyses will appear here automatically.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-semibold">Timestamp</th>
                <th className="py-2 pr-3 font-semibold">Model</th>
                <th className="py-2 pr-3 font-semibold">Prediction</th>
                <th className="py-2 text-right font-semibold">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {history.map((item, idx) => {
                const isHuman = item.prediction === "Human-written";
                return (
                  <tr key={`${item.timestamp}-${idx}`} className="hover:bg-slate-100/60 dark:hover:bg-navy-800/40 transition">
                    <td className="py-2.5 pr-3 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {item.timestamp}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {item.modelName}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          isHuman
                            ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                            : "bg-pink-500/12 text-pink-700 dark:text-pink-300"
                        }`}
                      >
                        {item.prediction}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {(item.confidence * 100).toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
