"use client";

import { Line } from "react-chartjs-2";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import type { ExposedMetricsPayload } from "@/lib/api";
import { ensureChartJsRegistered } from "@/lib/chartjs-register";

ensureChartJsRegistered();

const chartOpts = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 400 } as const,
  plugins: {
    legend: { labels: { color: "#cbd5e1", font: { size: 11 } } }
  },
  scales: {
    x: { ticks: { color: "#64748b", maxTicksLimit: 8 }, grid: { color: "rgba(148,163,184,.08)" } },
    y: { ticks: { color: "#64748b" }, grid: { color: "rgba(148,163,184,.08)" } }
  }
};

type Props = {
  labels: string[];
  delaySeries: number[];
  anomalySeries: number[];
  cpuSeries: number[];
  memorySeries: number[];
  metrics: ExposedMetricsPayload | null;
};

export default function EmbeddedObservability({
  labels,
  delaySeries,
  anomalySeries,
  cpuSeries,
  memorySeries,
  metrics
}: Props) {
  const f = metrics?.failure_count ?? 0;
  const r = metrics?.recovery_count ?? 0;

  return (
    <section className="mb-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.35em] text-violet-300/90">Observability</h2>
          <p className="mt-1 text-lg font-black text-slate-100">Embedded metrics</p>
          <p className="mt-0.5 max-w-2xl text-sm text-slate-500">
            Gauges mirrored from <span className="text-cyan-400/90">/metrics</span> via{" "}
            <span className="text-cyan-400/90">/api/observability-metrics</span> — Grafana optional.
          </p>
        </div>
        <p className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-wider text-slate-400">
          Monitoring powered by Prometheus
        </p>
      </div>

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <Card className="border-cyan-500/20 p-4 shadow-[0_0_40px_-12px_rgba(34,211,238,0.35)]">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300/80">Heartbeat delay</p>
          <div className="relative mt-2 h-44">
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "Delay (s)",
                    data: delaySeries,
                    borderColor: "#22d3ee",
                    backgroundColor: "rgba(34,211,238,0.12)",
                    fill: true,
                    borderWidth: 2,
                    tension: 0.3,
                    pointRadius: 0
                  }
                ]
              }}
              options={chartOpts}
            />
          </div>
        </Card>

        <Card className="border-violet-500/20 p-4 shadow-[0_0_40px_-12px_rgba(139,92,246,0.35)]">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-300/80">Anomaly score</p>
          <div className="relative mt-2 h-44">
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "Score",
                    data: anomalySeries,
                    borderColor: "#a78bfa",
                    backgroundColor: "rgba(167,139,250,0.12)",
                    fill: true,
                    borderWidth: 2,
                    tension: 0.3,
                    pointRadius: 0
                  }
                ]
              }}
              options={chartOpts}
            />
          </div>
        </Card>

        <Card className="border-emerald-500/20 p-4 shadow-[0_0_40px_-12px_rgba(52,211,153,0.3)]">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300/80">CPU usage %</p>
          <div className="relative mt-2 h-44">
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "CPU %",
                    data: cpuSeries,
                    borderColor: "#34d399",
                    backgroundColor: "rgba(52,211,153,0.1)",
                    fill: true,
                    borderWidth: 2,
                    tension: 0.3,
                    pointRadius: 0
                  }
                ]
              }}
              options={chartOpts}
            />
          </div>
        </Card>

        <Card className="border-fuchsia-500/20 p-4 shadow-[0_0_40px_-12px_rgba(232,121,249,0.3)]">
          <p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-300/80">Memory usage %</p>
          <div className="relative mt-2 h-44">
            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "Mem %",
                    data: memorySeries,
                    borderColor: "#e879f9",
                    backgroundColor: "rgba(232,121,249,0.1)",
                    fill: true,
                    borderWidth: 2,
                    tension: 0.3,
                    pointRadius: 0
                  }
                ]
              }}
              options={chartOpts}
            />
          </div>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="rounded-2xl border border-rose-500/30 bg-gradient-to-br from-rose-500/10 to-transparent p-3"
        >
          <p className="text-[10px] uppercase tracking-widest text-rose-200/70">failure_count</p>
          <p className="mt-1 font-mono text-2xl font-black text-rose-200">{Math.round(f)}</p>
        </motion.div>
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent p-3"
        >
          <p className="text-[10px] uppercase tracking-widest text-emerald-200/70">recovery_count</p>
          <p className="mt-1 font-mono text-2xl font-black text-emerald-200">{Math.round(r)}</p>
        </motion.div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">heartbeat_delay</p>
          <p className="mt-1 font-mono text-lg font-bold text-cyan-200">{(metrics?.heartbeat_delay ?? 0).toFixed(3)} s</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">anomaly_score</p>
          <p className="mt-1 font-mono text-lg font-bold text-violet-200">{(metrics?.anomaly_score ?? 0).toFixed(2)}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">cpu_usage</p>
          <p className="mt-1 font-mono text-lg font-bold text-emerald-200">{(metrics?.cpu_usage ?? 0).toFixed(1)}%</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">packet_loss</p>
          <p className="mt-1 font-mono text-lg font-bold text-amber-200">{(metrics?.packet_loss ?? 0).toFixed(2)}%</p>
        </div>
      </div>
    </section>
  );
}
