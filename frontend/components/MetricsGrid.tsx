"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";

type Props = {
  heartbeatDelay: number;
  anomalyScore: number;
  failures: number;
  recoveries: number;
};

function AnimatedNumber({ value, decimals }: { value: number; decimals: number }) {
  return (
    <motion.span
      key={`${value.toFixed(decimals)}`}
      initial={{ opacity: 0.45, filter: "blur(2px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.28 }}
    >
      {value.toFixed(decimals)}
    </motion.span>
  );
}

function Metric({
  label,
  children,
  alert,
}: {
  label: string;
  children: ReactNode;
  alert?: boolean;
}) {
  return (
    <motion.div whileHover={{ y: -2 }}>
      <motion.div
        animate={
          alert
            ? { boxShadow: ["0 0 0 0 rgba(239,68,68,0)", "0 0 28px 1px rgba(239,68,68,0.5)"] }
            : { boxShadow: "0 0 0 0 transparent" }
        }
        transition={{ duration: 1.1, repeat: alert ? Infinity : 0, repeatType: "reverse" }}
      >
        <Card className={`p-4 ${alert ? "border-red-500/40" : ""}`}>
          <p className="text-xs uppercase tracking-widest text-slate-400">{label}</p>
          <div className="mt-2 text-2xl font-bold tabular-nums">{children}</div>
        </Card>
      </motion.div>
    </motion.div>
  );
}

export default function MetricsGrid({ heartbeatDelay, anomalyScore, failures, recoveries }: Props) {
  const anomalyHot = anomalyScore > 1;
  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Metric label="Heartbeat delay">
        <>
          <AnimatedNumber value={heartbeatDelay} decimals={2} /> s
        </>
      </Metric>
      <Metric label="Anomaly score" alert={anomalyHot}>
        <AnimatedNumber value={anomalyScore} decimals={2} />
      </Metric>
      <Metric label="Failures">
        <AnimatedNumber value={failures} decimals={0} />
      </Metric>
      <Metric label="Recoveries">
        <AnimatedNumber value={recoveries} decimals={0} />
      </Metric>
    </section>
  );
}
