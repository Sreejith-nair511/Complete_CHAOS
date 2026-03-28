"use client";

import { motion } from "framer-motion";
import { Cpu } from "lucide-react";
import { useEffect, useState } from "react";
import TopNav from "@/components/TopNav";
import { Card } from "@/components/ui/card";
import type { StatusPayload } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export default function DevicePage() {
  const [data, setData] = useState<StatusPayload | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch(`${API_BASE}/api/status`, { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as StatusPayload;
      setData(json);
    };

    fetchData();
    const interval = setInterval(fetchData, 1000);
    return () => clearInterval(interval);
  }, []);

  const lastHeartbeat = data?.last_heartbeat
    ? new Date(data.last_heartbeat * 1000).toLocaleTimeString()
    : "--";
  const telemetryRateHz =
    data && typeof data.telemetry_rate_hz === "number"
      ? data.telemetry_rate_hz
      : data && data.heartbeat_delay > 0
        ? 1 / data.heartbeat_delay
        : 0;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:px-8">
      <TopNav />
      <Card className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10">
              <Cpu className="h-6 w-6 text-cyan-300" aria-hidden />
            </div>
            <div>
              <h1 className="text-3xl font-black">Device Runtime</h1>
              <p className="mt-1 text-slate-300">Live edge device abstraction and telemetry health.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-emerald-400/90">Live</span>
            <motion.span
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.4 }}
              className="h-4 w-4 rounded-full bg-emerald-400"
              aria-hidden
            />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Device name</p>
            <motion.p
              key={data?.device_name ?? "loading"}
              initial={{ opacity: 0.6 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="mt-2 text-2xl font-bold text-cyan-300"
            >
              {data?.device_name?.trim() ? data.device_name : "Loading..."}
            </motion.p>
          </Card>
          <Card className="p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Status</p>
            <p className="mt-2 text-2xl font-bold text-emerald-300">
              {data?.device_status?.trim() ? data.device_status : "Loading..."}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Last heartbeat</p>
            <p className="mt-2 text-2xl font-bold">{lastHeartbeat}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Telemetry rate</p>
            <p className="mt-2 text-2xl font-bold">{telemetryRateHz.toFixed(2)} Hz</p>
          </Card>
        </div>
      </Card>
    </main>
  );
}
