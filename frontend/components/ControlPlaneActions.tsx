"use client";

import { motion } from "framer-motion";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Props = {
  onInject: () => void | Promise<void>;
  onRecover: () => void | Promise<void>;
  injecting: boolean;
  recovering: boolean;
};

export default function ControlPlaneActions({ onInject, onRecover, injecting, recovering }: Props) {
  return (
    <Card className="border-amber-500/15 bg-gradient-to-br from-amber-500/5 to-transparent p-5">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-200/80">Control plane</p>
      <p className="mt-1 text-sm text-slate-400">Chaos injection and manual recovery (API-backed).</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <motion.div className="flex-1" whileTap={{ scale: 0.98 }}>
          <Button
            onClick={onInject}
            disabled={injecting}
            className="w-full gap-2 bg-gradient-to-r from-amber-500 to-orange-500 py-6 text-base font-bold text-slate-950 shadow-[0_0_28px_rgba(251,146,60,0.4)] hover:from-amber-400 hover:to-orange-400"
          >
            <AlertTriangle className="h-5 w-5" />
            {injecting ? "Injecting…" : "Inject failure"}
          </Button>
        </motion.div>
        <motion.div className="flex-1" whileTap={{ scale: 0.98 }}>
          <Button
            onClick={onRecover}
            disabled={recovering}
            className="w-full gap-2 border border-cyan-500/40 bg-cyan-500/10 py-6 text-base font-bold text-cyan-100 hover:bg-cyan-500/20"
          >
            <RotateCcw className="h-5 w-5" />
            {recovering ? "Recovering…" : "Trigger recovery"}
          </Button>
        </motion.div>
      </div>
    </Card>
  );
}
