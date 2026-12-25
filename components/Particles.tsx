"use client";
import { useEffect, useRef } from "react";

/** Single canvas of drifting gold motes. Paused when the tab is hidden; off for reduced motion. */
export default function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0, h = 0, raf = 0;
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
    size(); addEventListener("resize", size);
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const s = sprite.getContext("2d")!, g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,244,205,1)"); g.addColorStop(0.25, "rgba(232,190,100,.8)"); g.addColorStop(1, "rgba(232,190,100,0)");
    s.fillStyle = g; s.fillRect(0, 0, 32, 32);
    const dots = Array.from({ length: innerWidth < 700 ? 34 : 70 }, () => ({
      x: Math.random(), y: Math.random(), r: 3 + Math.random() * 9, v: 0.00015 + Math.random() * 0.0005, p: Math.random() * 6.3,
    }));
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.y -= d.v; if (d.y < -0.02) d.y = 1.02;
        ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t / 1400 + d.p));
        ctx.drawImage(sprite, d.x * w + Math.sin(t / 2600 + d.p) * 14, d.y * h, d.r, d.r);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[45]" />;
}
