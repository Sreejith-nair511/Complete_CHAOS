"use client";

import { useState } from "react";
import TopNav from "@/components/TopNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useStatusPolling } from "@/lib/use-status";

export default function ControlPage() {
  const { status, loading, triggerInject, triggerRecover } = useStatusPolling();
  const [feedback, setFeedback] = useState<string>("");
  const [busy, setBusy] = useState<"inject" | "recover" | null>(null);

  async function onInject() {
    try {
      setBusy("inject");
      await triggerInject();
      setFeedback("Failure injection accepted. Monitor detects and recovers automatically.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Injection failed");
    } finally {
      setBusy(null);
    }
  }

  async function onRecover() {
    try {
      setBusy("recover");
      await triggerRecover();
      setFeedback("Manual recovery triggered successfully.");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Recovery failed");
    } finally {
      setBusy(null);
    }
  }

  if (loading || !status) return <div className="p-8 text-slate-300">Loading control panel...</div>;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:px-8">
      <TopNav />
      <Card className="p-6">
        <h1 className="text-3xl font-black">Control Panel</h1>
        <p className="mt-1 text-slate-300">Run chaos commands against live system runtime.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Card className="p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Current status</p>
            <p className={`mt-2 text-2xl font-bold ${status.status === "HEALTHY" ? "text-emerald-300" : "text-red-300"}`}>
              {status.status}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">Device</p>
            <p className="mt-2 text-2xl font-bold text-cyan-300">{status.device_name}</p>
          </Card>
        </div>
        <div className="mt-6">
          <Button
            onClick={onInject}
            disabled={busy !== null}
            className="bg-amber-500 px-6 py-3 text-slate-950 shadow-[0_0_20px_rgba(251,146,60,0.35)] hover:bg-amber-400"
          >
            {busy === "inject" ? "Injecting..." : "Inject Failure"}
          </Button>
          <Button
            onClick={onRecover}
            disabled={busy !== null}
            className="ml-3 bg-cyan-500 px-6 py-3 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:bg-cyan-400"
          >
            {busy === "recover" ? "Recovering..." : "Trigger Recovery"}
          </Button>
          <p className="mt-3 min-h-5 text-sm text-slate-300">{feedback}</p>
        </div>
      </Card>
    </main>
  );
}

