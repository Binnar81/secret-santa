"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Gift, Lock, Shuffle, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { GiftCube3D } from "@/components/gift-cube-3d";

/**
 * Refined 3D gift loader + skeleton preview.
 */
export function GameLoader({
  label = "Entering Santa's Workshop…",
  skeleton = false,
}: {
  label?: string;
  skeleton?: boolean;
}) {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-12">
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <GiftCube3D size={84} />
        <p className="mt-1 text-sm font-medium tracking-tight text-zinc-200">{label}</p>
        <div className="mt-2.5 flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1.1, 0.85] }}
              transition={{ repeat: Infinity, duration: 1, delay: i * 0.18 }}
              className="h-1.5 w-1.5 rounded-full bg-rose-400"
            />
          ))}
        </div>
      </div>

      {skeleton && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-3xl border border-white/[0.06] bg-zinc-900/40 p-5"
            >
              <div className="h-3 w-20 rounded-full bg-white/[0.08]" />
              <div className="mt-3.5 h-4 w-44 rounded-lg bg-white/[0.08]" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const DRAW_STAGES = [
  { icon: Lock, text: "Collecting everyone's wish lists…" },
  { icon: Shuffle, text: "Drawing names from Santa's hat…" },
  { icon: Sparkles, text: "Wrapping secret gift boxes…" },
];

/**
 * 3D perspective shuffling card deck during the Secret Santa draw.
 */
export function DrawSequence({ names }: { names: string[] }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 160);
    return () => clearInterval(id);
  }, []);

  const pool = names.length >= 3 ? names : ["Elf 1", "Elf 2", "Elf 3"];
  const stage = DRAW_STAGES[Math.min(DRAW_STAGES.length - 1, Math.floor(tick / 4))];
  const StageIcon = stage.icon;

  return (
    <Card className="border-white/[0.12] bg-gradient-to-b from-zinc-900/80 to-zinc-950/90 py-10 text-center">
      <div
        style={{ perspective: 900 }}
        className="relative mx-auto mb-6 flex h-32 max-w-md items-center justify-center gap-3 px-4"
      >
        {[-1, 0, 1].map((offset) => {
          const idx = (tick + offset + pool.length) % pool.length;
          const isCenter = offset === 0;
          return (
            <motion.div
              key={offset}
              animate={{
                y: isCenter ? [0, -8, 0] : [0, 3, 0],
                rotateY: offset * -18,
                rotateZ: offset * 4,
                scale: isCenter ? 1.08 : 0.9,
              }}
              transition={{ duration: 0.32 }}
              style={{ transformStyle: "preserve-3d" }}
              className={`flex h-28 w-32 flex-col items-center justify-center rounded-2xl border px-3 shadow-2xl ${
                isCenter
                  ? "z-10 border-rose-400/50 bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-[0_12px_40px_-8px_rgba(225,29,72,0.65)]"
                  : "border-white/10 bg-zinc-900/85 text-muted"
              }`}
            >
              <Gift className={`mb-2 h-5 w-5 ${isCenter ? "text-amber-300" : "text-zinc-500"}`} />
              <span className="w-full truncate text-xs font-semibold">{pool[idx]}</span>
            </motion.div>
          );
        })}
      </div>

      <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-zinc-200">
        <StageIcon className="h-3.5 w-3.5 animate-pulse text-amber-400" />
        {stage.text}
      </div>

      <div className="mx-auto mt-5 h-1.5 w-56 overflow-hidden rounded-full bg-zinc-900 ring-1 ring-white/10">
        <motion.div
          initial={{ width: "8%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400"
        />
      </div>
    </Card>
  );
}
