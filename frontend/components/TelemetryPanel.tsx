"use client";

import type { ReactNode } from "react";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { Activity, Gauge, Network, Timer } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Card } from "@/components/ui/card";
import type { TelemetryHistory } from "@/lib/api";

type Props = {
  cpu: number;
  memory: number;
  packetLoss: number;
  responseMs: number;
  systemLoad: number;
  history?: TelemetryHistory;
};

function Bar({
  label,
  value,
  max,
  color,
  icon
}: {
  label: string;
  value: number;
  max: number;
  color: string;
  icon: ReactNode;
}) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-slate-400">
          {icon}
          {label}
        </span>
        <span className="font-mono text-slate-200">{value.toFixed(value < 10 ? 2 : 1)}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 140, damping: 22 }}
        />
      </div>
    </div>
  );
}

export default function TelemetryPanel({ cpu, memory, packetLoss, responseMs, systemLoad, history }: Props) {
  const chartRows = useMemo(() => {
    const c = history?.cpu ?? [];
    const m = history?.memory ?? [];
    const d = history?.heartbeat_delay ?? [];
    const r = history?.response_ms ?? [];
    const loss = history?.packet_loss ?? [];
    const n = Math.max(c.length, m.length, d.length, r.length, loss.length, 1);
    const rows: {
      sample: string;
      cpu: number;
      memory: number;
      delay_s: number;
      rtt: number;
      loss: number;
    }[] = [];
    for (let i = 0; i < n; i++) {
      rows.push({
        sample: String(i + 1),
        cpu: c[i] ?? cpu,
        memory: m[i] ?? memory,
        delay_s: d[i] ?? 0,
        rtt: r[i] ?? responseMs,
        loss: loss[i] ?? packetLoss
      });
    }
    return rows.slice(-30);
  }, [history, cpu, memory, packetLoss, responseMs]);

  return (
    <Card className="border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-950/90 p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.35em] text-slate-500">Telemetry</h2>
          <p className="mt-1 text-lg font-black text-slate-100">Edge resource plane</p>
          <p className="text-xs text-slate-500">Live metrics from PS1 shared state · last 30 samples</p>
        </div>
        <p className="rounded-full border border-white/10 bg-white/5 px-2 py-1 font-mono text-[10px] text-slate-400">
          load {(systemLoad * 100).toFixed(0)}%
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Bar
            label="CPU usage %"
            value={cpu}
            max={100}
            color="bg-gradient-to-r from-cyan-500 to-emerald-400"
            icon={<Gauge className="h-3.5 w-3.5 text-cyan-400" />}
          />
          <Bar
            label="Memory usage %"
            value={memory}
            max={100}
            color="bg-gradient-to-r from-violet-500 to-fuchsia-400"
            icon={<Activity className="h-3.5 w-3.5 text-violet-400" />}
          />
          <Bar
            label="Packet loss %"
            value={packetLoss}
            max={5}
            color="bg-gradient-to-r from-amber-500 to-rose-500"
            icon={<Network className="h-3.5 w-3.5 text-amber-400" />}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Timer className="h-3.5 w-3.5 text-sky-400" />
                Response time
              </span>
              <motion.span
                key={responseMs}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                className="font-mono text-cyan-200"
              >
                {responseMs.toFixed(1)} ms
              </motion.span>
            </div>
            <p className="text-[10px] text-slate-600">heartbeat_delay × 1000 (edge path)</p>
          </div>
        </div>

        <div className="min-h-[220px] rounded-xl border border-white/10 bg-black/20 p-2">
          <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">Live trend (Recharts)</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartRows} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="sample" tick={{ fill: "#64748b", fontSize: 10 }} />
              <YAxis yAxisId="l" tick={{ fill: "#64748b", fontSize: 10 }} width={32} domain={[0, 100]} />
              <YAxis yAxisId="r" orientation="right" tick={{ fill: "#64748b", fontSize: 10 }} width={36} domain={["auto", "auto"]} />
              <Tooltip
                contentStyle={{ background: "#0f172a", border: "1px solid rgba(148,163,184,0.2)", borderRadius: 8 }}
                labelStyle={{ color: "#94a3b8" }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line yAxisId="l" type="monotone" dataKey="cpu" name="CPU %" stroke="#22d3ee" strokeWidth={2} dot={false} isAnimationActive animationDuration={300} />
              <Line
                yAxisId="l"
                type="monotone"
                dataKey="memory"
                name="Mem %"
                stroke="#a78bfa"
                strokeWidth={2}
                dot={false}
                isAnimationActive
                animationDuration={300}
              />
              <Line
                yAxisId="r"
                type="monotone"
                dataKey="rtt"
                name="RTT ms"
                stroke="#f472b6"
                strokeWidth={2}
                dot={false}
                isAnimationActive
                animationDuration={300}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
