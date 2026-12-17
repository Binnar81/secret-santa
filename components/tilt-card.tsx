"use client";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Refined 3D perspective card with subtle cursor-tracking tilt and specular highlight.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 4,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setStyle({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  }

  return (
    <div style={{ perspective: 1000 }}>
      <div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={() => setStyle({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })}
        style={{
          transform: `rotateX(${style.rx}deg) rotateY(${style.ry}deg)`,
          transition: style.active ? "transform 90ms ease-out" : "transform 400ms cubic-bezier(0.22,1,0.36,1)",
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "relative overflow-hidden rounded-3xl border border-white/[0.08] bg-zinc-900/55 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_60px_-15px_rgba(0,0,0,0.65)] backdrop-blur-2xl",
          className,
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: style.active ? 1 : 0,
            background: `radial-gradient(circle 280px at ${style.gx}% ${style.gy}%, rgba(255,255,255,0.08), transparent 70%)`,
          }}
        />
        {children}
      </div>
    </div>
  );
}
