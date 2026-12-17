"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, EyeOff, Gift, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfettiCanvas } from "@/components/confetti-canvas";
import { GiftCube3D } from "@/components/gift-cube-3d";
import { TiltCard } from "@/components/tilt-card";
import { sfx } from "@/lib/sfx";

function linkHost(url: string, idx: number) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return `Wish list link ${idx + 1}`;
  }
}

export function GiftReveal({
  eventId,
  recipientName,
  wishlistUrls,
}: {
  eventId: string;
  recipientName: string;
  wishlistUrls: string[];
}) {
  const storageKey = `ss_unwrapped_${eventId}`;
  const [unwrapped, setUnwrapped] = useState(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem(storageKey) === "1";
  });
  const [burst, setBurst] = useState(false);

  function handleUnwrap() {
    sfx.reveal();
    setUnwrapped(true);
    setBurst(true);
    sessionStorage.setItem(storageKey, "1");
    setTimeout(() => setBurst(false), 3200);
  }

  function handleHide() {
    sfx.click();
    setUnwrapped(false);
    sessionStorage.removeItem(storageKey);
  }

  return (
    <>
      <ConfettiCanvas active={burst} />

      <AnimatePresence mode="wait">
        {!unwrapped ? (
          <motion.div
            key="wrapped"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, rotateY: 75 }}
            transition={{ duration: 0.25 }}
          >
            <TiltCard
              maxTilt={5}
              className="border-white/[0.12] bg-gradient-to-b from-zinc-900/75 to-zinc-950/90 py-10 text-center"
            >
              <div className="mx-auto flex justify-center">
                <GiftCube3D size={114} interactive />
              </div>

              <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Your Secret Santa match is wrapped!
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
                Unwrap your Secret Santa
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-muted">
                Make sure no one is peeking at your screen before you unwrap.
              </p>
              <Button onClick={handleUnwrap} className="mt-6 px-7 py-3 text-sm">
                <Gift className="h-4 w-4" /> Unwrap gift
              </Button>
            </TiltCard>
          </motion.div>
        ) : (
          <motion.div
            key="unwrapped"
            initial={{ opacity: 0, scale: 0.9, rotateY: -20 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 240, damping: 20 }}
          >
            <TiltCard
              maxTilt={4}
              className="border-rose-500/30 bg-gradient-to-br from-zinc-900/90 via-zinc-900/80 to-rose-950/35"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300">
                    <Sparkles className="h-3.5 w-3.5" /> Secret Santa Match
                  </span>
                  <p className="mt-4 text-xs font-medium text-muted">You are Secret Santa for</p>
                  <p className="mt-0.5 bg-gradient-to-r from-zinc-50 via-zinc-100 to-amber-200 bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl">
                    {recipientName}
                  </p>
                </div>
                <Button variant="outline" onClick={handleHide} className="text-xs">
                  <EyeOff className="h-3.5 w-3.5" /> Wrap back up
                </Button>
              </div>

              <div className="mt-6">
                <p className="mb-2.5 text-xs font-medium text-muted">Their 3 wish list picks</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {wishlistUrls.map((u, i) => (
                    <a
                      key={i}
                      href={u}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      onClick={() => sfx.click()}
                      className="group flex items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-zinc-950/75 p-3.5 text-sm transition hover:-translate-y-0.5 hover:border-emerald-500/40 hover:bg-emerald-500/[0.08]"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-emerald-300">Gift pick #{i + 1}</p>
                        <p className="truncate text-xs text-zinc-300">{linkHost(u, i)}</p>
                      </div>
                      <ExternalLink className="h-4 w-4 shrink-0 text-zinc-500 transition group-hover:text-emerald-300" />
                    </a>
                  ))}
                </div>
              </div>

              <p className="mt-5 flex items-center gap-1.5 text-xs text-muted">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Keep it secret — only you can see who you got.
              </p>
            </TiltCard>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
