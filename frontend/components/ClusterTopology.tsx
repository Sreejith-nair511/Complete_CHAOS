"use client";

import { motion } from "framer-motion";

type Svc = { name: string; status: string; health: number };

type Props = {
  services: Svc[] | undefined;
  deviceName?: string;
  deviceStatus?: string;
  systemStatus?: string;
};

function statusTone(raw: string, failureOverride: boolean) {
  const s = raw.toUpperCase();
  if (failureOverride) {
    return {
      ring: "border-red-500/55 bg-red-500/15 text-red-100",
      pulse: true,
      label: "DEGRADED"
    };
  }
  if (s === "RUNNING") {
    return { ring: "border-emerald-500/45 bg-emerald-500/10 text-emerald-200", pulse: false, label: "RUNNING" };
  }
  if (s === "RESTARTING") {
    return { ring: "border-amber-500/50 bg-amber-500/12 text-amber-200", pulse: true, label: "RESTARTING" };
  }
  if (s === "RECOVERING") {
    return { ring: "border-yellow-400/50 bg-yellow-500/12 text-yellow-200", pulse: true, label: "RECOVERING" };
  }
  return { ring: "border-slate-500/40 bg-white/5 text-slate-200", pulse: false, label: s };
}

function FlowEdge() {
  return (
    <motion.div
      className="hidden h-1 flex-1 min-w-[24px] max-w-[100px] rounded-full bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent md:block"
      animate={{ opacity: [0.35, 1, 0.35] }}
      transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

export default function ClusterTopology({
  services,
  deviceName = "Edge",
  deviceStatus = "—",
  systemStatus = "HEALTHY"
}: Props) {
  const rows = services ?? [];
  const fail = systemStatus === "FAILURE";
  const det = rows.find((s) => s.name === "detection_service");
  const rec = rows.find((s) => s.name === "recovery_service");
  const detSt = det?.status ?? "RUNNING";
  const recSt = rec?.status ?? "RUNNING";

  const edgeInit =
    deviceStatus.toUpperCase().includes("INIT") || deviceName.toLowerCase().includes("detecting");
  const edgeMeta = statusTone(edgeInit ? "RESTARTING" : "RUNNING", false);
  const gwMeta = statusTone("RUNNING", fail);
  const detMeta = statusTone(detSt, fail);
  const recMeta = statusTone(recSt, fail);

  function NodeBox({
    title,
    subtitle,
    meta
  }: {
    title: string;
    subtitle: string;
    meta: ReturnType<typeof statusTone>;
  }) {
    return (
      <motion.div
        className={`flex min-h-[5.5rem] min-w-[8.5rem] max-w-[11rem] flex-col items-center justify-center rounded-xl border px-3 py-3 text-center ${meta.ring}`}
        animate={
          meta.pulse
            ? {
                scale: [1, 1.04, 1],
                boxShadow: [
                  "0 0 0 0 transparent",
                  "0 0 22px rgba(251,191,36,0.35)",
                  "0 0 0 0 transparent"
                ]
              }
            : {
                boxShadow: [
                  "0 0 14px -4px rgba(52,211,153,0.35)",
                  "0 0 24px -4px rgba(52,211,153,0.5)",
                  "0 0 14px -4px rgba(52,211,153,0.35)"
                ]
              }
        }
        transition={{ duration: meta.pulse ? 1.15 : 2.5, repeat: Infinity }}
      >
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{title}</span>
        <span className="mt-1 line-clamp-2 text-[11px] font-black leading-tight text-slate-50">{subtitle}</span>
        <span className="mt-1 text-[9px] font-mono uppercase opacity-90">{meta.label}</span>
      </motion.div>
    );
  }

  return (
    <div className="relative mb-8 overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-b from-slate-900/90 to-slate-950 p-6">
      <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-cyan-400/80">Kubernetes cluster view</p>

      <div className="flex flex-col items-stretch gap-6 md:flex-row md:flex-wrap md:items-center md:justify-center">
        <NodeBox title="Edge device" subtitle={deviceName} meta={edgeMeta} />
        <FlowEdge />
        <NodeBox title="API gateway" subtitle="FastAPI · PS1" meta={gwMeta} />
        <FlowEdge />
        <NodeBox title="Detection engine" subtitle="ML / rule anomaly" meta={detMeta} />
        <FlowEdge />
        <NodeBox title="Recovery engine" subtitle="Self-heal rollout" meta={recMeta} />
      </div>

      <motion.div
        className="pointer-events-none absolute inset-x-6 bottom-4 h-px bg-gradient-to-r from-transparent via-emerald-400/25 to-transparent"
        animate={{ opacity: [0.2, 0.55, 0.2] }}
        transition={{ duration: 2.8, repeat: Infinity }}
      />
    </div>
  );
}
