"use client";
import { useEffect, useRef } from "react";

/** One light canvas of rose petals and gold dust at different depths. Near petals are bigger, faster and softer. */
export default function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let w = 0, h = 0, raf = 0, before = 0, lastScroll = scrollY, gust = 0;
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
    size(); addEventListener("resize", size);
    const make = (s: number, paint: (x: CanvasRenderingContext2D) => void) => { const k = document.createElement("canvas"); k.width = k.height = s; paint(k.getContext("2d")!); return k; };
    const dust = make(32, (x) => {
      const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, "rgba(255,244,205,1)"); g.addColorStop(0.25, "rgba(232,190,100,.8)"); g.addColorStop(1, "rgba(232,190,100,0)");
      x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    });
    const petal = (a: string, b: string, soft: number) => make(96, (x) => {
      const g = x.createLinearGradient(20, 12, 70, 84); g.addColorStop(0, a); g.addColorStop(1, b);
      // layered translucent passes instead of ctx.filter, which Safari lacks
      for (let i = 0; i <= soft; i++) {
        const s = 1 - i * 0.06; x.globalAlpha = soft ? 1.5 / (soft + 1) : 1;
        x.setTransform(s, 0, 0, s, 48 * (1 - s), 48 * (1 - s)); x.fillStyle = g;
        x.beginPath(); x.moveTo(48, 88); x.bezierCurveTo(4, 66, 10, 12, 40, 10); x.quadraticCurveTo(48, 20, 56, 10); x.bezierCurveTo(86, 12, 92, 66, 48, 88); x.fill();
      }
    });
    const tones: [string, string][] = [["#e0526c", "#7a0f26"], ["#c42443", "#5a0a1c"], ["#fbe6d6", "#d79f8e"]];
    const sharp = tones.map(([a, b]) => petal(a, b, 0)), blur = tones.map(([a, b]) => petal(a, b, 6));
    const small = innerWidth < 700;
    const dots = Array.from({ length: small ? 22 : 46 }, () => ({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 8, v: 0.012 + Math.random() * 0.03, p: Math.random() * 6.3 }));
    const petals = Array.from({ length: small ? 11 : 20 }, (_, i) => {
      const near = i % 6 === 0, z = near ? 1.5 + Math.random() * 0.5 : 0.35 + Math.random() * 0.5;
      return { x: Math.random(), y: Math.random(), z, img: (near ? blur : sharp)[i % 3], p: Math.random() * 6.3, s: 0.6 + Math.random() * 0.8 };
    }).sort((a, b) => a.z - b.z);
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000), t = now / 1000; before = now;
      // scrolling stirs the air, and near petals react more than far ones
      gust += (Math.max(-60, Math.min(60, scrollY - lastScroll)) - gust) * 0.12; lastScroll = scrollY;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.y -= d.v * dt + (gust / h) * 0.15; if (d.y < -0.02) d.y = 1.02; else if (d.y > 1.03) d.y = -0.01;
        ctx.globalAlpha = 0.2 + 0.5 * Math.abs(Math.sin(t / 1.4 + d.p));
        ctx.drawImage(dust, d.x * w + Math.sin(t / 2.6 + d.p) * 14, d.y * h, d.r, d.r);
      }
      for (const p of petals) {
        p.y += 0.05 * p.z * dt - (gust / h) * 0.35 * p.z; if (p.y > 1.12) { p.y = -0.1; p.x = Math.random(); } else if (p.y < -0.13) p.y = 1.1;
        const a = t * p.s + p.p, size = 24 * p.z, turn = Math.cos(a * 1.3); // turn: how much of its face we see
        const roll = Math.sin(a * 0.6) * 1.4, cos = Math.cos(roll), sin = Math.sin(roll), sy = (0.25 + Math.abs(turn) * 0.75) * (turn < 0 ? -1 : 1);
        ctx.setTransform(cos, sin, -sin * sy, cos * sy, p.x * w + Math.sin(a * 0.7) * 34 * p.z, p.y * h);
        ctx.globalAlpha = p.z > 1 ? 0.5 : 0.8;
        ctx.drawImage(p.img, -size / 2, -size / 2, size, size);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[43]" />;
}
