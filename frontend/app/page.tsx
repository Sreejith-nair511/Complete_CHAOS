"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import CoreServicesStrip from "@/components/CoreServicesStrip";
import ControlPlaneActions from "@/components/ControlPlaneActions";
import DeviceCard from "@/components/DeviceCard";
import EdgeDeviceCard from "@/components/EdgeDeviceCard";
import DeviceNotification from "@/components/DeviceNotification";
import TelemetryPanel from "@/components/TelemetryPanel";
import EventLog from "@/components/EventLog";
import FlowBar from "@/components/FlowBar";
import StatusCard from "@/components/StatusCard";
import ObservabilityControl from "@/components/ObservabilityControl";
import TopNav from "@/components/TopNav";
import ServiceLogPanel from "@/components/ServiceLogPanel";
import { Card } from "@/components/ui/card";
import { useStatusPolling } from "@/lib/use-status";

const EmbeddedObservability = dynamic(() => import("@/components/EmbeddedObservability"), {
  ssr: false,
  loading: () => (
    <section className="mb-6 rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-slate-500">
      Loading observability charts…
    </section>
  )
});

export default function Page() {
  const {
    status: data,
    exposedMetrics,
    trendDelay,
    trendAnomaly,
    trendCpu,
    trendMemory,
    loading,
    triggerInject,
    triggerRecover
  } = useStatusPolling();
  const [injecting, setInjecting] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [lastStatus, setLastStatus] = useState<"HEALTHY" | "FAILURE" | null>(null);
  const [previousDeviceName, setPreviousDeviceName] = useState<string>("");

  // Track device changes for notifications
  useEffect(() => {
    if (!data) return;
    
    // Initialize previous device name on first load
    if (!previousDeviceName && data.device_name) {
      setPreviousDeviceName(data.device_name);
      return;
    }
    
    // Detect device change
    if (previousDeviceName && data.device_name !== previousDeviceName) {
      // Device changed - notification component will handle display
      setPreviousDeviceName(data.device_name);
    }
  }, [data?.device_name, previousDeviceName]);

  const delayLabels = useMemo(() => trendDelay.map((p) => p.label), [trendDelay]);
  const delayValues = useMemo(() => trendDelay.map((p) => p.value), [trendDelay]);
  const anomalyValues = useMemo(() => trendAnomaly.map((p) => p.value), [trendAnomaly]);
  const cpuValues = useMemo(() => trendCpu.map((p) => p.value), [trendCpu]);
  const memValues = useMemo(() => trendMemory.map((p) => p.value), [trendMemory]);

  async function onInjectFailure() {
    try {
      setInjecting(true);
      await triggerInject();
    } finally {
      setInjecting(false);
    }
  }

  async function onRecover() {
    try {
      setRecovering(true);
      await triggerRecover();
    } finally {
      setRecovering(false);
    }
  }

  if (loading || !data) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-400">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="h-10 w-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-400"
        />
        <p className="text-sm tracking-wide">Loading control plane…</p>
      </div>
    );
  }

  const adaptiveThreshold = Number(data.adaptive_threshold_s ?? 0);
  const selfHealingScore = Number(data.self_healing_score ?? 0);
  const cpuUsage = Number(data.cpu_usage ?? 0);
  const memoryUsage = Number(data.memory_usage ?? 0);
  const packetLoss = Number(data.packet_loss ?? 0);
  const responseMs = Number(data.response_time_ms ?? 0);
  const systemLoad = Number(data.system_load ?? 0);
  const services = data.service_health_map ?? [];

  return (
    <main className="relative mx-auto max-w-[1600px] px-4 py-8 md:px-8">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(56,189,248,0.12),transparent)]" />

      {/* Device Connection/Disconnection Notification */}
      <DeviceNotification 
        deviceName={data?.device_name ?? "Detecting Device..."}
        deviceStatus={data?.device_status ?? "INITIALIZING"}
        previousDeviceName={previousDeviceName}
      />

      <TopNav />

      <header className="glass relative mb-8 overflow-hidden rounded-3xl border border-white/10 p-8 shadow-[0_0_80px_-20px_rgba(34,211,238,0.25)]">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute -bottom-16 left-1/4 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-cyan-300/90">Unified platform</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight text-white md:text-5xl">PS1 Control Plane</h1>
            <p className="mt-2 max-w-2xl text-slate-400">
              Single view: 6 microservices (5 virtual + 1 physical), Prometheus-aligned metrics, device edge, and autonomous recovery — cloud-native
              operations console.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              Live · 1s refresh
            </span>
            {data && (
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300">
                📋 Events: {data.events?.length ?? 0}
              </span>
            )}
          </div>
        </div>
      </header>

      <section className="mb-8 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <StatusCard status={data.status} />
        </div>
        <EdgeDeviceCard 
          deviceName={data.device_name} 
          deviceStatus={data.device_status}
          serviceLogs={data.service_logs?.device}
        />
      </section>

      <section className="mb-8">
        <TelemetryPanel
          cpu={cpuUsage}
          memory={memoryUsage}
          packetLoss={packetLoss}
          responseMs={responseMs}
          systemLoad={systemLoad}
          history={data.telemetry_history}
        />
      </section>

      <section className="mb-8">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-[0.35em] text-slate-500">
            Kubernetes Orchestration — 5 virtual + 1 physical
          </h2>
          <span className="text-[10px] text-slate-600">6 managed pods · Live status</span>
        </div>
        <CoreServicesStrip services={services} />
      </section>

      <EmbeddedObservability
        labels={delayLabels}
        delaySeries={delayValues}
        anomalySeries={anomalyValues.length ? anomalyValues : delayValues}
        cpuSeries={cpuValues.length ? cpuValues : [cpuUsage]}
        memorySeries={memValues.length ? memValues : [memoryUsage]}
        metrics={exposedMetrics}
      />

      <section className="mb-8">
        <ObservabilityControl />
      </section>

      <section className="mb-8 grid gap-4 md:grid-cols-2">
        <Card className="border-white/10 bg-white/[0.03] p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Adaptive threshold</p>
          <p className="mt-2 font-mono text-3xl font-black text-slate-100">{adaptiveThreshold.toFixed(2)} s</p>
        </Card>
        <Card className="border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-transparent p-5 shadow-[0_0_40px_-16px_rgba(34,211,238,0.4)]">
          <p className="text-xs font-bold uppercase tracking-widest text-cyan-200/70">Self-healing score</p>
          <p className="mt-2 font-mono text-3xl font-black text-cyan-200">{selfHealingScore.toFixed(2)}</p>
        </Card>
      </section>

      {/* Service Logs Panel */}
      <section className="mb-8">
        <ServiceLogPanel serviceLogs={data.service_logs} />
      </section>

      <section className="mb-8 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FlowBar status={data.status} events={data.events ?? []} />
        </div>
        <ControlPlaneActions
          onInject={onInjectFailure}
          onRecover={onRecover}
          injecting={injecting}
          recovering={recovering}
        />
      </section>

      <section>
        <EventLog events={data.events ?? []} />
      </section>

      <AnimatePresence>
        {showAlert && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="fixed bottom-6 right-6 z-50 rounded-xl border border-red-400/60 bg-red-950/90 px-5 py-4 text-red-100 shadow-[0_0_40px_rgba(248,113,113,0.45)] backdrop-blur-xl"
          >
            <p className="font-bold">Anomaly detected</p>
            <p className="mt-1 text-xs text-red-200/80">Detection service escalated · orchestrator engaged</p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
