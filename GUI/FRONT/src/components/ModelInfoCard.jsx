import React from "react";
import {
  Activity,
  Cpu,
  Database,
  Gauge,
  Layers,
  Sliders,
  Target,
  TrendingUp,
} from "lucide-react";

export default function ModelInfoCard({ model }) {
  const specs = [
    { icon: Cpu, label: "Architecture", value: model.architecture },
    { icon: Database, label: "Model Size", value: `${model.size} (${model.params})` },
    { icon: Target, label: "Accuracy", value: model.accuracy },
    { icon: Activity, label: "F1-Score", value: model.f1 },
    { icon: TrendingUp, label: "Precision", value: model.precision },
    { icon: TrendingUp, label: "Recall", value: model.recall },
    { icon: Gauge, label: "Inference Time", value: model.inferenceTime },
    { icon: Sliders, label: "Learning Rate", value: model.learningRate },
    { icon: Layers, label: "Batch Size", value: model.batchSize },
    { icon: Layers, label: "Epochs", value: model.epochs },
  ];

  return (
    <section className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Model Information
        </h2>
        <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-cyan-300 border border-indigo-500/20">
          {model.name}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {specs.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="p-3 rounded-xl bg-slate-100/70 dark:bg-navy-950/60 border border-slate-200/70 dark:border-slate-800 hover:border-indigo-400/40 transition"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              <Icon className="w-3 h-3 text-indigo-500 dark:text-indigo-400 shrink-0" />
              <span className="truncate">{label}</span>
            </div>
            <div className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100 truncate" title={value}>
              {value}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
