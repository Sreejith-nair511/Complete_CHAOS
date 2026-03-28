"use client";

import { ExternalLink, Radio, ServerCog } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import CoreServicesStrip from "@/components/CoreServicesStrip";
import TopNav from "@/components/TopNav";
import { Card } from "@/components/ui/card";
import { useStatusPolling } from "@/lib/use-status";
import { OBSERVABILITY } from "@/lib/observability-config";

export default function ObservabilityPage() {
  const { status, loading } = useStatusPolling();

  if (loading || !status) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <TopNav />
        <p className="text-slate-400">Loading observability…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <TopNav />

      <header className="mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Observability</p>
        <h1 className="mt-2 text-4xl font-black">Metrics & service health</h1>
        <p className="mt-2 max-w-2xl text-slate-300">
          The PS1 backend exports OpenMetrics on <code className="rounded bg-white/10 px-1">/metrics</code>. Prometheus
          scrapes these series; Grafana renders the PS1 dashboard. The UI below reflects the same live state as the API.
        </p>
      </header>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-2 text-slate-200">
            <Radio className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold">Prometheus</h2>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li>
              <span className="text-slate-500">URL:</span>{" "}
              <a href={OBSERVABILITY.prometheus} className="text-cyan-300 hover:underline" target="_blank" rel="noreferrer">
                {OBSERVABILITY.prometheus}
              </a>
            </li>
            <li>
              Scrape: <code className="rounded bg-white/10 px-1">ps1-backend:8000/metrics</code> (every 5s in Docker)
            </li>
            <li>
              Series:{" "}
              <code className="rounded bg-white/10 px-1">heartbeat_delay</code>,{" "}
              <code className="rounded bg-white/10 px-1">anomaly_score</code>,{" "}
              <code className="rounded bg-white/10 px-1">failure_count</code>,{" "}
              <code className="rounded bg-white/10 px-1">recovery_count</code>
            </li>
          </ul>
          <a
            href={`${OBSERVABILITY.prometheus}/graph`}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:underline"
          >
            Open Prometheus UI <ExternalLink className="h-4 w-4" />
          </a>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 text-slate-200">
            <ServerCog className="h-5 w-5 text-violet-400" />
            <h2 className="text-lg font-bold">Grafana</h2>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-slate-400">
            <li>
              <span className="text-slate-500">URL:</span>{" "}
              <a href={OBSERVABILITY.grafana} className="text-cyan-300 hover:underline" target="_blank" rel="noreferrer">
                {OBSERVABILITY.grafana}
              </a>
            </li>
            <li>Login: <code className="rounded bg-white/10 px-1">admin</code> / <code className="rounded bg-white/10 px-1">admin</code></li>
            <li>Dashboard: “PS1 Platform Metrics” (provisioned)</li>
            <li>Data source: Prometheus (auto-configured)</li>
          </ul>
          <a
            href={OBSERVABILITY.grafana}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:underline"
          >
            Open Grafana <ExternalLink className="h-4 w-4" />
          </a>
        </Card>
      </div>

      <Card className="mb-6 p-6">
        <h2 className="text-lg font-bold">Metrics summary</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: "Heartbeat delay", v: `${Number(status.heartbeat_delay ?? 0).toFixed(3)} s` },
            { k: "Anomaly score", v: Number(status.anomaly_score ?? 0).toFixed(2) },
            { k: "Failures", v: String(status.failures ?? 0) },
            { k: "Recoveries", v: String(status.recoveries ?? 0) },
          ].map((row) => (
            <motion.div
              key={row.k}
              initial={false}
              animate={{ opacity: [0.85, 1] }}
              transition={{ duration: 0.6 }}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
            >
              <p className="text-xs uppercase tracking-widest text-slate-500">{row.k}</p>
              <p className="mt-2 font-mono text-xl font-bold text-cyan-100">{row.v}</p>
            </motion.div>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500">Monitoring powered by Prometheus</p>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold">Core microservices (orchestrated pods)</h2>
        <p className="mt-1 text-sm text-slate-400">Orchestrator view — status propagates on detection / recovery cycles.</p>
        <div className="mt-6">
          <CoreServicesStrip services={status.service_health_map ?? []} />
        </div>
        <p className="mt-6 text-center text-xs text-slate-500">
          <Link href="/orchestrator" className="text-cyan-400 hover:underline">
            Full orchestrator & restart logs →
          </Link>
        </p>
      </Card>
    </main>
  );
}
