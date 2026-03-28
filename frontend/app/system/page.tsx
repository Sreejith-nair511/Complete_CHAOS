"use client";

import TopNav from "@/components/TopNav";
import FlowBar from "@/components/FlowBar";
import { Card } from "@/components/ui/card";
import { useStatusPolling } from "@/lib/use-status";

export default function SystemPage() {
  const { status, loading } = useStatusPolling();
  if (loading || !status) return <div className="p-8 text-slate-300">Loading system flow...</div>;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:px-8">
      <TopNav />
      <Card className="p-6">
        <h1 className="text-3xl font-black">System Flow</h1>
        <p className="mt-1 text-slate-300">Closed-loop autonomous pipeline visualization.</p>
        <div className="mt-6">
          <FlowBar status={status.status} events={status.events} />
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Card className="p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Current status</p>
            <p className={`mt-2 text-2xl font-bold ${status.status === "HEALTHY" ? "text-emerald-300" : "text-red-300"}`}>
              {status.status}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Anomaly score</p>
            <p className="mt-2 text-2xl font-bold">{status.anomaly_score.toFixed(2)}</p>
          </Card>
        </div>
      </Card>
    </main>
  );
}

