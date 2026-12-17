"use client";
import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { sfx } from "@/lib/sfx";

export function SfxToggle() {
  const [muted, setMuted] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("ss_sfx") === "off";
  });

  function toggle() {
    const next = !muted;
    setMuted(next);
    localStorage.setItem("ss_sfx", next ? "off" : "on");
    if (!next) sfx.click();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-muted transition hover:border-white/15 hover:text-zinc-100"
    >
      {muted ? <VolumeX className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5 text-emerald-400" />}
      {muted ? "Sound off" : "Sound on"}
    </button>
  );
}
