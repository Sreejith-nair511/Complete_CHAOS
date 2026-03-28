"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { DashboardEvent } from "@/lib/api";

const STAGES = [
  { id: "inject", label: "Inject" },
  { id: "detect", label: "Detect" },
  { id: "decide", label: "Decide" },
  { id: "recover", label: "Recover" }
] as const;

function activeIndex(status: "HEALTHY" | "FAILURE", events: DashboardEvent[]): number {
  const t = events[0]?.type ?? "";
  if (t.includes("CHAOS")) return 0;
  if (t.includes("FAILURE") && t.includes("DETECTED")) return 1;
  if (status === "FAILURE") {
    if (t.includes("RECOVERY")) return 3;
    return 2;
  }
  if (t.includes("RECOVERY")) return 3;
  return 1;
}

export default function FlowBar({
  status,
  events = []
}: {
  status: "HEALTHY" | "FAILURE";
  events?: DashboardEvent[];
}) {
  const active = activeIndex(status, events);

  return (
    <Card className="border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-950/90 p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-slate-400">System flow</h3>
      <div className="grid grid-cols-4 gap-2 text-center">
        {STAGES.map((stage, index) => {
          const on = index === active;
          return (
            <motion.div
              key={stage.id}
              layout
              animate={
                on
                  ? {
                      boxShadow: [
                        "0 0 0 0 rgba(34,211,238,0)",
                        "0 0 20px 2px rgba(34,211,238,0.45)",
                        "0 0 0 0 rgba(34,211,238,0)"
                      ]
                    }
                  : { boxShadow: "0 0 0 0 transparent" }
              }
              transition={{ duration: 2, repeat: on ? Infinity : 0 }}
              className={`relative overflow-hidden rounded-xl border px-2 py-3 text-xs font-black tracking-wide ${
                on
                  ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                  : "border-white/10 bg-white/[0.04] text-slate-500"
              }`}
            >
              {on && (
                <motion.span
                  className="absolute inset-0 bg-gradient-to-t from-cyan-500/20 to-transparent"
                  layoutId="flowGlow"
                />
              )}
              <span className="relative z-10">{stage.label}</span>
            </motion.div>
          );
        })}
      </div>
      <p className="mt-3 text-[10px] text-slate-500">
        Highlight follows the latest pipeline stage (telemetry → detection → decision → recovery).
      </p>
    </Card>
  );
}
