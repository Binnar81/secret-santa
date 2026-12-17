"use client";

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (localStorage.getItem("ss_sfx") === "off") return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx?.state === "suspended") audioCtx.resume().catch(() => {});
  return audioCtx;
}

function tone(freq: number, duration: number, type: OscillatorType = "sine", gainVal = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  click: () => tone(520, 0.06, "triangle", 0.05),
  shuffleTick: (step = 0) => tone(300 + (step % 5) * 45, 0.05, "square", 0.03),
  reveal: () => {
    tone(523.25, 0.18, "triangle", 0.09, 0);
    tone(659.25, 0.18, "triangle", 0.09, 0.08);
    tone(783.99, 0.22, "triangle", 0.09, 0.16);
    tone(1046.5, 0.45, "sine", 0.11, 0.24);
  },
};
