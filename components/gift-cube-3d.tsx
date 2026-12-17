"use client";
import { useEffect, useRef } from "react";

type Vec3 = [number, number, number];

function rotX(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
}

function rotY(v: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function norm(v: Vec3): Vec3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

interface Quad {
  verts: [Vec3, Vec3, Vec3, Vec3];
  color: [number, number, number];
  spec: number;
  ribbonU?: boolean;
  ribbonV?: boolean;
}

/**
 * Build a solid box with outward-facing CCW winding (in screen space where +Z points toward camera).
 */
function buildBoxQuads(
  sx: number,
  sy: number,
  sz: number,
  oy: number,
  color: [number, number, number],
  spec: number,
  withRibbons: { top: boolean; sides: boolean },
): Quad[] {
  // Vertices in local space: y goes down on screen (+y down, -y up), +z toward camera
  const v: Vec3[] = [
    [-sx, -sy + oy, sz],  // 0: front-top-left
    [sx, -sy + oy, sz],   // 1: front-top-right
    [sx, sy + oy, sz],    // 2: front-bottom-right
    [-sx, sy + oy, sz],   // 3: front-bottom-left
    [-sx, -sy + oy, -sz], // 4: back-top-left
    [sx, -sy + oy, -sz],  // 5: back-top-right
    [sx, sy + oy, -sz],   // 6: back-bottom-right
    [-sx, sy + oy, -sz],  // 7: back-bottom-left
  ];

  // Outward normals verified against cross(v1-v0, v2-v0) pointing AWAY from center
  // Wait: in canvas coords (+x right, +y down, +z toward viewer):
  // On front face (z = +sz): v0->v1 is (+x), v0->v3 is (+y). cross((+1,0,0), (0,+1,0)) = (0,0,+1) toward viewer!
  // So [0, 3, 2, 1] -> v1-v0 = (0,+2sy,0), v2-v0 = (+2sx,+2sy,0) => cross = (0,0,-z).
  // Thus [0, 1, 2, 3] has normal (0, 0, +1) pointing toward the viewer!
  const specs: { idx: [number, number, number, number]; u: boolean; v: boolean }[] = [
    { idx: [0, 1, 2, 3], u: withRibbons.sides, v: false }, // Front (+Z)
    { idx: [5, 4, 7, 6], u: withRibbons.sides, v: false }, // Back (-Z)
    { idx: [1, 5, 6, 2], u: withRibbons.sides, v: false }, // Right (+X)
    { idx: [4, 0, 3, 7], u: withRibbons.sides, v: false }, // Left (-X)
    { idx: [4, 5, 1, 0], u: withRibbons.top, v: withRibbons.top }, // Top (-Y)
    { idx: [3, 2, 6, 7], u: false, v: false },             // Bottom (+Y)
  ];

  return specs.map((s) => ({
    verts: [v[s.idx[0]], v[s.idx[1]], v[s.idx[2]], v[s.idx[3]]],
    color,
    spec,
    ribbonU: s.u,
    ribbonV: s.v,
  }));
}

function ribbonBand(
  verts: [Vec3, Vec3, Vec3, Vec3],
  axis: "u" | "v",
  halfWidth = 0.1,
): [Vec3, Vec3, Vec3, Vec3] {
  const [a, b, c, d] = verts;
  const t0 = 0.5 - halfWidth;
  const t1 = 0.5 + halfWidth;
  if (axis === "u") {
    return [lerp3(a, b, t0), lerp3(a, b, t1), lerp3(d, c, t1), lerp3(d, c, t0)];
  }
  return [lerp3(a, d, t0), lerp3(b, c, t0), lerp3(b, c, t1), lerp3(a, d, t1)];
}

/**
 * Solid 3D lit canvas gift box with crimson wrap, coplanar gold ribbons,
 * floating beveled lid, sculpted 3D bow loops, and orbiting gold halo.
 */
export function GiftCube3D({ size = 140, interactive = false }: { size?: number; interactive?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ rx: 0, ry: 0, hover: false });

  const boxSize = Math.round(size * 1.65);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = boxSize * dpr;
    canvas.height = boxSize * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light = norm([0.4, -0.65, 0.82]);
    let angle = 0.65;
    let curRx = -0.34;
    let curRy = 0;
    let raf = 0;

    const draw = () => {
      ctx.clearRect(0, 0, boxSize, boxSize);
      const t = performance.now() * 0.001;
      if (!reduced) angle += pointerRef.current.hover ? 0.015 : 0.008;

      const targetRx = -0.34 + pointerRef.current.rx;
      const targetRy = pointerRef.current.ry;
      curRx += (targetRx - curRx) * 0.08;
      curRy += (targetRy - curRy) * 0.08;

      const bob = reduced ? 0 : Math.sin(t * 2.1) * 3.5;
      const lidGap = pointerRef.current.hover ? 8 : 3 + (reduced ? 0 : Math.sin(t * 2.1 + 0.6) * 1.5);
      const unit = size * 0.34;

      const quads: Quad[] = [
        // Crimson Gift Body
        ...buildBoxQuads(unit, unit * 0.72, unit, unit * 0.22 + bob, [220, 32, 74], 0.35, {
          top: false,
          sides: true,
        }),
        // Slightly wider Floating Lid
        ...buildBoxQuads(unit * 1.07, unit * 0.21, unit * 1.07, -unit * 0.72 - lidGap + bob, [244, 63, 94], 0.48, {
          top: true,
          sides: true,
        }),
      ];

      const cx = boxSize / 2;
      const cy = boxSize / 2 + 6;
      const fov = size * 3.9;
      const camZ = size * 3.5;

      const xform = (v: Vec3): Vec3 => rotX(rotY(v, angle + curRy), curRx);
      const project = (v: Vec3): [number, number] => {
        const s = fov / (camZ - v[2]);
        return [cx + v[0] * s, cy + v[1] * s];
      };

      const renderList: {
        pts: [number, number][];
        subPts?: [number, number][][];
        z: number;
        fill: string;
        ribbonFill?: string;
        stroke: string;
      }[] = [];

      for (const q of quads) {
        const tv = q.verts.map(xform) as [Vec3, Vec3, Vec3, Vec3];
        const n = norm(cross(sub(tv[1], tv[0]), sub(tv[2], tv[0])));
        if (n[2] <= 0) continue; // outward normal facing away from camera

        const diff = Math.max(0.28, dot(n, light));
        const spec = Math.pow(Math.max(0, n[2]), 12) * q.spec;
        const r = Math.min(255, Math.round(q.color[0] * diff + 255 * spec));
        const g = Math.min(255, Math.round(q.color[1] * diff + 235 * spec));
        const b = Math.min(255, Math.round(q.color[2] * diff + 240 * spec));

        const subPts: [number, number][][] = [];
        if (q.ribbonU) subPts.push(ribbonBand(tv, "u", 0.11).map(project));
        if (q.ribbonV) subPts.push(ribbonBand(tv, "v", 0.11).map(project));

        const gr = Math.min(255, Math.round(248 * diff + 255 * spec * 0.8));
        const gg = Math.min(255, Math.round(176 * diff + 245 * spec * 0.8));
        const gb = Math.min(255, Math.round(32 * diff + 200 * spec * 0.8));

        const avgZ = (tv[0][2] + tv[1][2] + tv[2][2] + tv[3][2]) / 4;
        renderList.push({
          pts: tv.map(project),
          subPts,
          z: avgZ,
          fill: `rgb(${r},${g},${b})`,
          ribbonFill: `rgb(${gr},${gg},${gb})`,
          stroke: `rgba(255,255,255,${0.14 + spec * 0.25})`,
        });
      }

      // Soft glow beneath box
      const shadowGrad = ctx.createRadialGradient(cx, cy + unit * 1.4, 2, cx, cy + unit * 1.4, unit * 1.55);
      shadowGrad.addColorStop(0, "rgba(225, 29, 72, 0.38)");
      shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + unit * 1.4, unit * 1.5, unit * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      const drawRing = (front: boolean) => {
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const rv = rotX(rotY([Math.cos(a) * unit * 1.65, 0, Math.sin(a) * unit * 1.65], angle * 0.5), curRx + 0.2);
          if ((front && rv[2] >= 0) || (!front && rv[2] < 0)) {
            const [px, py] = project(rv);
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = front ? "rgba(251, 191, 36, 0.5)" : "rgba(251, 191, 36, 0.14)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      };

      drawRing(false);

      // Painter's sort far-to-near
      renderList.sort((a, b) => a.z - b.z);
      for (const poly of renderList) {
        ctx.beginPath();
        ctx.moveTo(poly.pts[0][0], poly.pts[0][1]);
        ctx.lineTo(poly.pts[1][0], poly.pts[1][1]);
        ctx.lineTo(poly.pts[2][0], poly.pts[2][1]);
        ctx.lineTo(poly.pts[3][0], poly.pts[3][1]);
        ctx.closePath();
        ctx.fillStyle = poly.fill;
        ctx.fill();
        ctx.strokeStyle = poly.stroke;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        if (poly.subPts && poly.ribbonFill) {
          ctx.fillStyle = poly.ribbonFill;
          for (const sp of poly.subPts) {
            ctx.beginPath();
            ctx.moveTo(sp[0][0], sp[0][1]);
            ctx.lineTo(sp[1][0], sp[1][1]);
            ctx.lineTo(sp[2][0], sp[2][1]);
            ctx.lineTo(sp[3][0], sp[3][1]);
            ctx.closePath();
            ctx.fill();
          }
        }
      }

      // Sculpted 3D Bow Loops on top of the floating lid
      const bowY = -unit * 0.96 - lidGap + bob;
      const bowCenter = project(xform([0, bowY, 0]));
      const leftLoop = project(xform([-unit * 0.28, bowY - unit * 0.14, 0]));
      const rightLoop = project(xform([unit * 0.28, bowY - unit * 0.14, 0]));

      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = Math.max(2.5, size * 0.032);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bowCenter[0], bowCenter[1]);
      ctx.quadraticCurveTo(leftLoop[0] - 8, leftLoop[1] - 10, leftLoop[0], leftLoop[1] + 2);
      ctx.quadraticCurveTo(bowCenter[0] - 4, bowCenter[1] + 2, bowCenter[0], bowCenter[1]);
      ctx.moveTo(bowCenter[0], bowCenter[1]);
      ctx.quadraticCurveTo(rightLoop[0] + 8, rightLoop[1] - 10, rightLoop[0], rightLoop[1] + 2);
      ctx.quadraticCurveTo(bowCenter[0] + 4, bowCenter[1] + 2, bowCenter[0], bowCenter[1]);
      ctx.stroke();

      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(bowCenter[0], bowCenter[1], Math.max(3, size * 0.032), 0, Math.PI * 2);
      ctx.fill();

      drawRing(true);

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [boxSize, size]);

  return (
    <div
      onMouseMove={
        interactive
          ? (e) => {
              const r = e.currentTarget.getBoundingClientRect();
              pointerRef.current.ry = ((e.clientX - r.left) / r.width - 0.5) * 0.9;
              pointerRef.current.rx = ((e.clientY - r.top) / r.height - 0.5) * 0.5;
              pointerRef.current.hover = true;
            }
          : undefined
      }
      onMouseLeave={
        interactive
          ? () => {
              pointerRef.current.rx = 0;
              pointerRef.current.ry = 0;
              pointerRef.current.hover = false;
            }
          : undefined
      }
      className="relative inline-flex items-center justify-center select-none"
      style={{ width: boxSize, height: boxSize }}
    >
      <canvas ref={canvasRef} style={{ width: boxSize, height: boxSize }} />
    </div>
  );
}
