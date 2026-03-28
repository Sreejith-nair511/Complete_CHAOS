"use client";

import { ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { OBSERVABILITY } from "@/lib/observability-config";
import ObservabilityPanel from "@/components/ObservabilityPanel";
import { useStatusPolling } from "@/lib/use-status";

export default function ObservabilityControl() {
  const { status, exposedMetrics, trendDelay, trendAnomaly, trendCpu, trendMemory } = useStatusPolling();

  const delayLabels = trendDelay.map((p) => p.label);
  const delayValues = trendDelay.map((p) => p.value);
  const anomalyValues = trendAnomaly.map((p) => p.value);
  const cpuValues = trendCpu.map((p) => p.value);
  const memoryValues = trendMemory.map((p) => p.value);

  if (!status || !exposedMetrics) {
    return (
      <Card className="border-violet-500/20 bg-slate-950/60 p-8 text-center text-slate-400">
        Loading observability data...
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-violet-500/20 bg-slate-950/60">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.35em] text-violet-300/90">Observability Panel</h2>
          <p className="mt-1 text-sm text-slate-400">
            Real-time metrics · Prometheus-aligned · 1s refresh
          </p>
        </div>
        <a
          href={OBSERVABILITY.grafana}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:underline"
        >
          Open Grafana <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
      
      <div className="p-5">
        <ObservabilityPanel
          labels={delayLabels}
          delaySeries={delayValues}
          anomalySeries={anomalyValues.length ? anomalyValues : delayValues}
          cpuSeries={cpuValues.length ? cpuValues : [(exposedMetrics?.cpu_usage ?? 0)]}
          memorySeries={memoryValues.length ? memoryValues : [(exposedMetrics?.memory_usage ?? 0)]}
          packetLossSeries={status.telemetry_history?.packet_loss || []}
          metrics={exposedMetrics}
        />
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-3 gap-3 border-t border-white/10 bg-white/[0.02] px-5 py-4 lg:grid-cols-6">
        <div className="text-center">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">Failures</p>
          <p className="mt-1 font-mono text-xl font-black text-rose-400">{Math.round(exposedMetrics?.failure_count ?? 0)}</p>
        </div>
        <div className="text-center">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">Recoveries</p>
          <p className="mt-1 font-mono text-xl font-black text-emerald-400">{Math.round(exposedMetrics?.recovery_count ?? 0)}</p>
        </div>
        <div className="text-center">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">Delay</p>
          <p className="mt-1 font-mono text-lg font-bold text-cyan-300">{(exposedMetrics?.heartbeat_delay ?? 0).toFixed(3)}s</p>
        </div>
        <div className="text-center">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">Anomaly</p>
          <p className="mt-1 font-mono text-lg font-bold text-violet-300">{(exposedMetrics?.anomaly_score ?? 0).toFixed(2)}</p>
        </div>
        <div className="text-center">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">CPU</p>
          <p className="mt-1 font-mono text-lg font-bold text-emerald-300">{(exposedMetrics?.cpu_usage ?? 0).toFixed(1)}%</p>
        </div>
        <div className="text-center">
          <p className="text-[9px] uppercase tracking-widest text-slate-500">Loss</p>
          <p className="mt-1 font-mono text-lg font-bold text-amber-300">{(exposedMetrics?.packet_loss ?? 0).toFixed(2)}%</p>
        </div>
      </div>
    </Card>
  );
}
