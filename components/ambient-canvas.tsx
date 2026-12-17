"use client";
import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number;
  r: number;
  hue: number;
}

/**
 * 60fps 3D perspective particle field with gentle mouse parallax.
 */
export function AmbientCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const COUNT = 85;
    const stars: Star[] = Array.from({ length: COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 1600,
      y: (Math.random() - 0.5) * 1100,
      z: Math.random() * 900 + 100,
      r: Math.random() * 1.6 + 0.6,
      hue: i % 9 === 0 ? 348 : i % 11 === 0 ? 38 : 220,
    }));

    const onMove = (e: MouseEvent) => {
      tx = (e.clientX / Math.max(width, 1) - 0.5) * 90;
      ty = (e.clientY / Math.max(height, 1) - 0.5) * 60;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;

      const cx = width / 2;
      const cy = height / 2;
      const fov = 420;

      for (const s of stars) {
        s.z -= 0.45;
        s.y += 0.12;
        if (s.z <= 20) {
          s.z = 1000;
          s.x = (Math.random() - 0.5) * 1600;
          s.y = (Math.random() - 0.5) * 1100;
        }
        const scale = fov / s.z;
        const px = cx + (s.x - mx) * scale;
        const py = cy + (s.y - my) * scale;
        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) continue;

        const alpha = Math.min(0.75, (1 - s.z / 1000) * 0.9);
        const radius = Math.max(0.5, s.r * scale * 1.4);

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        if (s.hue === 220) {
          ctx.fillStyle = `rgba(226, 232, 240, ${alpha * 0.55})`;
        } else if (s.hue === 348) {
          ctx.fillStyle = `rgba(251, 113, 133, ${alpha * 0.7})`;
        } else {
          ctx.fillStyle = `rgba(251, 191, 36, ${alpha * 0.7})`;
        }
        ctx.fill();
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
