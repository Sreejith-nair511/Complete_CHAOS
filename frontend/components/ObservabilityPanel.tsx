"use client";

import { Line } from "react-chartjs-2";
import { Card } from "@/components/ui/card";
import { ensureChartJsRegistered } from "@/lib/chartjs-register";

ensureChartJsRegistered();

const chartOpts = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 300 } as const,
  plugins: {
    legend: { labels: { color: "#94a3b8", font: { size: 10 } } }
  },
  scales: {
    x: { 
      ticks: { color: "#64748b", maxTicksLimit: 6, font: { size: 9 } }, 
      grid: { color: "rgba(148,163,184,.08)" } 
    },
    y: { 
      ticks: { color: "#64748b", font: { size: 9 } }, 
      grid: { color: "rgba(148,163,184,.08)" },
      beginAtZero: true
    }
  }
};

type Props = {
  labels: string[];
  delaySeries: number[];
  anomalySeries: number[];
  cpuSeries: number[];
  memorySeries: number[];
  packetLossSeries?: number[];
  systemLoadSeries?: number[];
  metrics: any | null;
};

export default function ObservabilityPanel({
  labels,
  delaySeries,
  anomalySeries,
  cpuSeries,
  memorySeries,
  packetLossSeries = [],
  systemLoadSeries = [],
  metrics
}: Props) {
  const f = metrics?.failure_count ?? 0;
  const r = metrics?.recovery_count ?? 0;

  // Use provided series or fallback to single values - with null safety
  const packetLoss = packetLossSeries.length > 0 ? packetLossSeries : [(metrics?.packet_loss ?? 0)];
  const systemLoad = systemLoadSeries.length > 0 ? systemLoadSeries : [((metrics?.system_load ?? 0) * 100)]; // Scale to percentage

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* Column 1: Core Metrics */}
      <div className="space-y-4">
        <Card className="border-cyan-500/20 p-3 shadow-[0_0_30px_-8px_rgba(34,211,238,0.3)]">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-300/80">Heartbeat Delay</p>
          <div className="relative mt-2 h-32">
            <Line
              data={{
                labels,
                datasets: [{
                  label: "Delay (s)",
                  data: delaySeries,
                  borderColor: "#22d3ee",
                  backgroundColor: "rgba(34,211,238,0.15)",
                  fill: true,
                  borderWidth: 2,
                  tension: 0.3,
                  pointRadius: 0
                }]
              }}
              options={chartOpts}
            />
          </div>
        </Card>

        <Card className="border-violet-500/20 p-3 shadow-[0_0_30px_-8px_rgba(139,92,246,0.3)]">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-300/80">Anomaly Score</p>
          <div className="relative mt-2 h-32">
            <Line
              data={{
                labels,
                datasets: [{
                  label: "Score",
                  data: anomalySeries,
                  borderColor: "#a78bfa",
                  backgroundColor: "rgba(167,139,250,0.15)",
                  fill: true,
                  borderWidth: 2,
                  tension: 0.3,
                  pointRadius: 0
                }]
              }}
              options={chartOpts}
            />
          </div>
        </Card>
      </div>

      {/* Column 2: Resource Usage */}
      <div className="space-y-4">
        <Card className="border-emerald-500/20 p-3 shadow-[0_0_30px_-8px_rgba(52,211,153,0.3)]">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-300/80">CPU Usage %</p>
          <div className="relative mt-2 h-32">
            <Line
              data={{
                labels,
                datasets: [{
                  label: "CPU %",
                  data: cpuSeries,
                  borderColor: "#34d399",
                  backgroundColor: "rgba(52,211,153,0.12)",
                  fill: true,
                  borderWidth: 2,
                  tension: 0.3,
                  pointRadius: 0
                }]
              }}
              options={chartOpts}
            />
          </div>
        </Card>

        <Card className="border-fuchsia-500/20 p-3 shadow-[0_0_30px_-8px_rgba(232,121,249,0.3)]">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-fuchsia-300/80">Memory Usage %</p>
          <div className="relative mt-2 h-32">
            <Line
              data={{
                labels,
                datasets: [{
                  label: "Mem %",
                  data: memorySeries,
                  borderColor: "#e879f9",
                  backgroundColor: "rgba(232,121,249,0.12)",
                  fill: true,
                  borderWidth: 2,
                  tension: 0.3,
                  pointRadius: 0
                }]
              }}
              options={chartOpts}
            />
          </div>
        </Card>
      </div>

      {/* Column 3: Network & System */}
      <div className="space-y-4">
        <Card className="border-amber-500/20 p-3 shadow-[0_0_30px_-8px_rgba(245,158,11,0.3)]">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-300/80">Packet Loss %</p>
          <div className="relative mt-2 h-32">
            <Line
              data={{
                labels,
                datasets: [{
                  label: "Loss %",
                  data: packetLoss,
                  borderColor: "#fbbf24",
                  backgroundColor: "rgba(251,191,36,0.12)",
                  fill: true,
                  borderWidth: 2,
                  tension: 0.3,
                  pointRadius: 0
                }]
              }}
              options={chartOpts}
            />
          </div>
        </Card>

        <Card className="border-blue-500/20 p-3 shadow-[0_0_30px_-8px_rgba(59,130,246,0.3)]">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-300/80">System Load</p>
          <div className="relative mt-2 h-32">
            <Line
              data={{
                labels,
                datasets: [{
                  label: "Load",
                  data: systemLoad,
                  borderColor: "#60a5fa",
                  backgroundColor: "rgba(96,165,250,0.12)",
                  fill: true,
                  borderWidth: 2,
                  tension: 0.3,
                  pointRadius: 0
                }]
              }}
              options={chartOpts}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
