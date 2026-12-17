"use client";
import { motion } from "framer-motion";
import { Gift, Lock, Shuffle } from "lucide-react";
import { GiftCube3D } from "@/components/gift-cube-3d";

const HIGHLIGHTS = [
  { icon: Shuffle, title: "No Self-Draws", sub: "Never draw your own name" },
  { icon: Lock, title: "Totally Secret", sub: "Even the host can't peek" },
  { icon: Gift, title: "3 Wish List Picks", sub: "Share what you'd love" },
];

export function HeroStage3D() {
  return (
    <div className="relative flex flex-col items-center">
      {/* Interactive 3D Canvas Gift Box */}
      <div className="relative flex items-center justify-center py-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-52 w-52 rounded-full bg-gradient-to-tr from-rose-500/20 via-amber-500/10 to-emerald-500/15 blur-3xl"
        />
        <GiftCube3D size={142} interactive />
      </div>

      {/* Secret Santa Game Rules Highlights */}
      <div className="mt-2 grid w-full max-w-lg gap-2.5 sm:grid-cols-3">
        {HIGHLIGHTS.map((h, i) => (
          <motion.div
            key={h.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 + i * 0.06, duration: 0.4 }}
            className="rounded-2xl border border-white/[0.08] bg-zinc-900/50 p-3 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
          >
            <h.icon className="mb-2 h-4 w-4 text-rose-400" />
            <p className="text-xs font-semibold text-zinc-100">{h.title}</p>
            <p className="mt-0.5 text-[11px] text-muted">{h.sub}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
