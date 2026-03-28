"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/device", label: "Device" },
  { href: "/system", label: "System Flow" },
  { href: "/observability", label: "Observability" },
  { href: "/orchestrator", label: "Orchestrator" },
  { href: "/control", label: "Control" }
];

export default function TopNav() {
  const pathname = usePathname();
  return (
    <nav className="glass mb-6 rounded-2xl p-3">
      <div className="flex flex-wrap gap-2">
        {LINKS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                active ? "bg-cyan-500/25 text-cyan-200" : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

