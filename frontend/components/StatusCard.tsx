"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";

type Props = {
  status: "HEALTHY" | "FAILURE";
};

export default function StatusCard({ status }: Props) {
  const healthy = status === "HEALTHY";
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">System Status</h2>
        <span
          className={`h-3.5 w-3.5 rounded-full ${healthy ? "bg-emerald-400" : "bg-red-400"} ${
            healthy ? "" : "animate-pulse"
          }`}
        />
      </div>
      <motion.p
        key={status}
        initial={{ opacity: 0.4, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`mt-5 text-5xl font-black md:text-6xl ${healthy ? "text-emerald-400" : "text-red-400"}`}
      >
        {status}
      </motion.p>
    </Card>
  );
}
