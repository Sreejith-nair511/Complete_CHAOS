"use client";

import { Cpu } from "lucide-react";
import { Card } from "@/components/ui/card";

type Props = {
  deviceName: string;
  deviceStatus: string;
};

export default function DeviceCard({ deviceName, deviceStatus }: Props) {
  return (
    <Card className="relative overflow-hidden border-cyan-400/35 p-6 shadow-[0_0_40px_rgba(34,211,238,0.18)]">
      <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-cyan-500/20 via-transparent to-violet-500/10 opacity-80" />
      <div className="relative flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight">Device</h2>
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
          </span>
          <Cpu className="h-5 w-5 text-cyan-300" />
        </div>
      </div>
      <p className="relative mt-4 text-2xl font-black text-cyan-200">{deviceName}</p>
      <p className="relative mt-2 text-sm text-slate-400">
        Edge status:{" "}
        <span
          className={`font-bold ${
            deviceStatus === "INITIALIZING" ? "animate-pulse text-amber-300" : "text-emerald-300"
          }`}
        >
          {deviceStatus}
        </span>
      </p>
    </Card>
  );
}
