"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";

type ServiceRow = { name: string; status: string; health: number; restarts?: number; uptime_s?: number };

const LABELS: Record<string, string> = {
  edge_device_service: "edge (physical)",
  device_service: "device",
  telemetry_service: "telemetry",
  detection_service: "detection",
  recovery_service: "recovery",
  orchestrator_service: "orchestrator",
  observability_service: "observability"
};

function displayStatus(raw: string) {
  const u = raw.toUpperCase();
  if (u === "RUNNING") return "RUNNING";
  if (u === "RESTARTING") return "RESTARTING";
  if (u === "RECOVERING") return "RECOVERING";
  return u;
}

function formatUptime(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(0)}m`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)}h`;
  return `${(seconds / 86400).toFixed(1)}d`;
}

export default function CoreServicesStrip({ services }: { services: ServiceRow[] | undefined }) {
  const rows = services ?? [];
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 lg:grid-cols-3">
      {rows.map((svc) => {
        const st = svc.status.toLowerCase();
        const up = st === "running";
        const recovering = st === "recovering";
        const restarting = st === "restarting";
        const label = LABELS[svc.name] ?? svc.name;
        const restarts = svc.restarts ?? 0;
        const uptime = svc.uptime_s ?? 0;
        
        return (
          <motion.div
            key={svc.name}
            layout
            initial={false}
            animate={
              up
                ? {
                    boxShadow: "0 0 24px -4px rgba(52,211,153,0.55), 0 0 0 1px rgba(52,211,153,0.3)"
                  }
                : recovering || restarting
                  ? {
                      boxShadow: [
                        "0 0 0 0 rgba(250,204,21,0)",
                        "0 0 30px 4px rgba(250,204,21,0.45)",
                        "0 0 0 0 rgba(250,204,21,0)"
                      ]
                    }
                  : {
                      boxShadow: [
                        "0 0 0 0 rgba(251,146,60,0)",
                        "0 0 30px 4px rgba(248,113,113,0.5)",
                        "0 0 0 0 rgba(251,146,60,0)"
                      ]
                    }
            }
            transition={up ? { duration: 0.35 } : { duration: 1.05, repeat: Infinity }}
          >
            <Card className="h-full p-4">
              <div className="flex items-start justify-between">
                <p className="text-xs uppercase tracking-widest text-slate-400">{label}</p>
                {restarts > 0 && (
                  <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[9px] font-bold text-amber-300">
                    ↻ {restarts}
                  </span>
                )}
              </div>
              <p
                className={`mt-2 text-lg font-black tracking-tight ${
                  up
                    ? "text-emerald-300 drop-shadow-[0_0_12px_rgba(52,211,153,0.35)]"
                    : recovering || restarting
                      ? "text-yellow-300 drop-shadow-[0_0_14px_rgba(250,204,21,0.45)]"
                      : "text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.5)]"
                }`}
              >
                {displayStatus(svc.status)}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className={`h-full rounded-full ${
                    up ? "bg-emerald-400" : recovering || restarting ? "bg-yellow-400" : "bg-amber-400"
                  }`}
                  initial={false}
                  animate={{ width: `${Math.max(0, Math.min(100, svc.health))}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 18 }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between">
                <p className="text-xs text-slate-500">Health {svc.health}%</p>
                <p className="text-[10px] text-slate-600">↑ {formatUptime(uptime)}</p>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
