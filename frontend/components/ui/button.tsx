import * as React from "react";
import { cn } from "@/lib/utils";

export function Button({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "rounded-xl px-4 py-2 font-semibold transition active:scale-95 disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}
