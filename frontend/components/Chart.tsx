"use client";

import { Line } from "react-chartjs-2";
import { Card } from "@/components/ui/card";
import { ensureChartJsRegistered } from "@/lib/chartjs-register";

ensureChartJsRegistered();

type Props = {
  labels: string[];
  values: number[];
};

export default function TelemetryChart({ labels, values }: Props) {
  return (
    <Card className="p-5">
      <h2 className="mb-3 text-lg font-semibold">Heartbeat Delay Trend</h2>
      <Line
        data={{
          labels,
          datasets: [
            {
              label: "Heartbeat delay (s)",
              data: values,
              borderColor: "#22d3ee",
              backgroundColor: "rgba(34,211,238,0.18)",
              fill: true,
              pointRadius: 0,
              borderWidth: 2,
              tension: 0.25
            }
          ]
        }}
        options={{
          responsive: true,
          animation: { duration: 350 },
          plugins: { legend: { labels: { color: "#e2e8f0" } } },
          scales: {
            x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(148,163,184,.1)" } },
            y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(148,163,184,.1)" } }
          }
        }}
      />
    </Card>
  );
}
