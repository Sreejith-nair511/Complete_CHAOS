"use client";

import { Cpu, Activity, Wifi } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

type Props = {
  deviceName: string;
  deviceStatus: string;
  serviceLogs?: string[];
};

export default function EdgeDeviceCard({ deviceName, deviceStatus, serviceLogs }: Props) {
  const isActive = deviceStatus === "ACTIVE";
  const isInitializing = deviceStatus === "INITIALIZING" || !deviceName || deviceName === "Detecting Device...";
  
  // Get latest log entry
  const latestLog = serviceLogs?.[0] ?? "Waiting for device...";
  
  return (
    <Card className="relative overflow-hidden border-cyan-400/35 p-6 shadow-[0_0_40px_rgba(34,211,238,0.18)]">
      <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-cyan-500/20 via-transparent to-violet-500/10 opacity-80" />
      
      {/* Header */}
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/20">
            <Cpu className="h-6 w-6 text-cyan-300" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">Edge Device</h2>
            <p className="text-xs text-slate-400">Physical hardware layer</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <motion.span
            animate={{
              boxShadow: isActive
                ? ["0 0 0 0 rgba(52,211,153,0)", "0 0 20px 4px rgba(52,211,153,0.6)", "0 0 0 0 rgba(52,211,153,0)"]
                : [
                    "0 0 0 0 rgba(250,204,21,0)",
                    "0 0 20px 4px rgba(250,204,21,0.5)",
                    "0 0 0 0 rgba(250,204,21,0)"
                  ]
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className={`relative flex h-4 w-4 rounded-full ${
              isActive ? "bg-emerald-400" : isInitializing ? "bg-amber-400" : "bg-slate-500"
            }`}
          >
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full ${
                isActive ? "bg-emerald-400 opacity-40" : isInitializing ? "bg-amber-400 opacity-40" : "hidden"
              }`}
            />
          </motion.span>
        </div>
      </div>

      {/* Device Name */}
      <div className="relative mt-5">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Connected Device</p>
        <motion.p
          key={deviceName}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-2 text-2xl font-black ${
            isActive ? "text-cyan-200 drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]" : "text-slate-400"
          }`}
        >
          {isInitializing ? "Detecting Device..." : deviceName}
        </motion.p>
      </div>

      {/* Status Badge */}
      <div className="relative mt-4 flex items-center gap-3">
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${
            isActive
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
              : isInitializing
              ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              : "bg-slate-500/20 text-slate-400 border border-slate-500/40"
          }`}
        >
          {isActive ? "● ACTIVE" : isInitializing ? "○ INITIALIZING" : "○ IDLE"}
        </span>
        
        {isActive && (
          <span className="flex items-center gap-1 text-xs text-cyan-400">
            <Wifi className="h-3 w-3" />
            COM Port Detected
          </span>
        )}
      </div>

      {/* Latest Log */}
      <div className="relative mt-5 rounded-lg bg-black/30 p-3 font-mono text-xs">
        <div className="mb-1 flex items-center gap-2">
          <Activity className="h-3 w-3 text-slate-500" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Latest Activity</span>
        </div>
        <p className="truncate text-slate-300">{latestLog}</p>
      </div>
    </Card>
  );
}
