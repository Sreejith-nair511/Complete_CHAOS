"use client";

import { motion } from "framer-motion";
import { DashboardEvent } from "@/lib/api";
import { Card } from "@/components/ui/card";

function colorFor(type: string) {
  if (type.includes("FAILURE")) return "text-red-300 drop-shadow-[0_0_8px_rgba(248,113,113,0.5)]";
  if (type.includes("RECOVERY")) return "text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.35)]";
  if (type.includes("CHAOS")) return "text-orange-300";
  if (type.includes("DEVICE")) return "text-cyan-300";
  if (type.includes("TELEMETRY")) return "text-emerald-300";
  if (type.includes("SERVICE RESTART")) return "text-orange-300";
  if (type.includes("HEARTBEAT")) return "text-slate-400";
  return "text-emerald-300";
}

function borderFor(type: string) {
  if (type.includes("FAILURE")) return "border-red-500/25 bg-red-500/5";
  if (type.includes("RECOVERY")) return "border-amber-500/25 bg-amber-500/5";
  if (type.includes("CHAOS")) return "border-orange-500/25 bg-orange-500/5";
  if (type.includes("TELEMETRY")) return "border-emerald-500/20 bg-emerald-500/5";
  if (type.includes("SERVICE RESTART")) return "border-orange-500/30 bg-orange-500/5";
  return "border-white/10 bg-white/5";
}

export default function EventLog({ events }: { events: DashboardEvent[] }) {
  const visible = events.filter((e) => !e.type.toUpperCase().includes("HEARTBEAT"));
  return (
    <Card className="p-5">
      <h2 className="mb-3 text-lg font-black tracking-tight">Event log</h2>
      <p className="mb-3 text-xs text-slate-500">Live stream (color-coded by event class)</p>
      <div className="max-h-[380px] space-y-2 overflow-y-auto pr-2 text-sm">
        {visible.map((event) => (
          <motion.div
            key={`${event.ts}-${event.message}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-lg border px-3 py-2 ${borderFor(event.type)}`}
          >
            <div className="flex justify-between text-xs text-slate-400">
              <span className={colorFor(event.type)}>{event.type}</span>
              <span>{new Date(event.ts * 1000).toLocaleTimeString()}</span>
            </div>
            <p className="mt-1 text-slate-100">{event.message}</p>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}
