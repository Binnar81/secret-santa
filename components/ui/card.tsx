import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-white/[0.08] bg-zinc-900/55 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_24px_60px_-15px_rgba(0,0,0,0.65)] backdrop-blur-2xl",
        className,
      )}
      {...props}
    />
  );
}
