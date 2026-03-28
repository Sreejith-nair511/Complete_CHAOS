"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";

type ServiceLogs = {
  edge: string[];        // edge_device_service logs
  device: string[];      // device_service logs
  telemetry: string[];
  detection: string[];
  recovery: string[];
  orchestrator: string[];
};

type Props = {
  serviceLogs: ServiceLogs | undefined;
};

const TABS = [
  { key: "edge", label: "🔌 Edge Device", icon: "🔌" },
  { key: "device", label: "⚙️ Device Service", icon: "⚙️" },
  { key: "telemetry", label: "📡 Telemetry", icon: "📡" },
  { key: "detection", label: "🤖 ML Detection", icon: "🤖" },
  { key: "recovery", label: "🔧 Recovery", icon: "🔧" },
  { key: "orchestrator", label: "☸️ Kubernetes", icon: "☸️" },
] as const;

export default function ServiceLogPanel({ serviceLogs }: Props) {
  const [activeTab, setActiveTab] = useState<string>("orchestrator");
  
  const logs = serviceLogs?.[activeTab as keyof ServiceLogs] ?? [];

  return (
    <Card className="border-white/10 bg-white/[0.03] p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-[0.35em] text-slate-500">
          Service Logs
        </h3>
        <span className="text-[10px] text-slate-600">Last 10 entries per service</span>
      </div>

      {/* Tab Navigation */}
      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          const logCount = serviceLogs?.[tab.key as keyof ServiceLogs]?.length ?? 0;
          
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`relative rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-cyan-500/20 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                  : "bg-white/5 text-slate-400 hover:bg-white/10"
              }`}
            >
              <span className="mr-1.5">{tab.icon}</span>
              {tab.label.split(" ")[1]}
              {logCount > 0 && (
                <span className="ml-2 rounded-full bg-white/20 px-1.5 py-0.5 text-[9px]">
                  {logCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Log Content */}
      <div className="min-h-[160px] max-h-[240px] overflow-y-auto rounded-lg bg-black/40 p-4 font-mono text-xs">
        <AnimatePresence mode="wait">
          {logs.length === 0 ? (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-slate-600"
            >
              No logs yet...
            </motion.p>
          ) : (
            logs.map((log, index) => {
              // Extract timestamp if present
              const timestampMatch = log.match(/^\[([\d:]+)\]/);
              const timestamp = timestampMatch ? timestampMatch[1] : null;
              const message = timestampMatch ? log.replace(/^\[[\d:]+\]\s*/, "") : log;
              
              // Color-code based on content
              let colorClass = "text-slate-300";
              if (message.includes("ERROR") || message.includes("FAILURE")) {
                colorClass = "text-red-400";
              } else if (message.includes("RECOVERY") || message.includes("COMPLETE")) {
                colorClass = "text-emerald-400";
              } else if (message.includes("RESTART") || message.includes("ANOMALY")) {
                colorClass = "text-yellow-400";
              } else if (message.includes("ACTIVE") || message.includes("RUNNING")) {
                colorClass = "text-cyan-400";
              }
              
              return (
                <motion.div
                  key={`${activeTab}-${index}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="mb-1.5 border-l-2 border-white/10 pl-3"
                >
                  <span className="text-slate-600">
                    {timestamp && <span className="mr-2 text-slate-500">[{timestamp}]</span>}
                    <span className={colorClass}>{message}</span>
                  </span>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
