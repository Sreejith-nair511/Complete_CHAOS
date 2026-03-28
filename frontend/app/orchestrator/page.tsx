"use client";

import { motion } from "framer-motion";
import ClusterTopology from "@/components/ClusterTopology";
import TopNav from "@/components/TopNav";
import { Card } from "@/components/ui/card";
import { useStatusPolling } from "@/lib/use-status";

function podStatusLabel(raw: string) {
  const u = raw.toUpperCase();
  if (u === "RUNNING" || u === "RESTARTING") return u;
  return raw.toUpperCase();
}

export default function OrchestratorPage() {
  const { status, loading } = useStatusPolling();
  if (loading || !status) return <div className="p-8 text-slate-300">Loading orchestrator...</div>;

  const serviceRows = status.service_health_map ?? [];
  const restartLogs = status.restart_logs ?? [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <TopNav />
      <Card className="p-6">
        <h1 className="text-3xl font-black">Orchestrator</h1>
        <p className="mt-1 text-slate-300">
          Kubernetes-style service orchestration and pod restarts on failure → recovery cycles.
        </p>

        <ClusterTopology
          services={serviceRows}
          deviceName={status.device_name}
          deviceStatus={status.device_status}
          systemStatus={status.status}
        />

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {serviceRows.map((svc) => {
            const running = svc.status.toLowerCase() === "running";
            return (
              <motion.div
                key={svc.name}
                layout
                animate={
                  running
                    ? { boxShadow: "0 0 0 1px rgba(52,211,153,0.2)" }
                    : { boxShadow: "0 0 28px rgba(251,191,36,0.25)" }
                }
              >
                <Card className="h-full p-4">
                  <p className="text-xs uppercase tracking-widest text-slate-400">{svc.name} pod</p>
                  <p
                    className={`mt-2 text-xl font-black tracking-wide ${
                      running ? "text-emerald-300" : "text-amber-300"
                    }`}
                  >
                    {podStatusLabel(svc.status)}
                  </p>
                  <div className="mt-3 h-2 rounded-full bg-white/10">
                    <motion.div
                      className={`h-2 rounded-full ${svc.health > 60 ? "bg-emerald-400" : "bg-amber-400"}`}
                      initial={false}
                      animate={{ width: `${Math.max(0, Math.min(100, svc.health))}%` }}
                      transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">Health {svc.health}%</p>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <Card className="mt-6 p-4">
          <p className="text-xs uppercase tracking-widest text-slate-400">Restart events</p>
          <div className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-2">
            {restartLogs.length === 0 ? (
              <p className="text-sm text-slate-400">No restart events yet.</p>
            ) : (
              restartLogs.map((log, idx) => (
                <motion.div
                  key={`${log.ts}-${idx}`}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm"
                >
                  <div className="flex justify-between text-xs text-slate-400">
                    <span className="font-mono text-violet-300/90">orchestrator</span>
                    <span>{new Date(log.ts * 1000).toLocaleTimeString()}</span>
                  </div>
                  <p className="mt-1 font-mono text-slate-100">{log.message}</p>
                </motion.div>
              ))
            )}
          </div>
        </Card>
      </Card>
    </main>
  );
}

