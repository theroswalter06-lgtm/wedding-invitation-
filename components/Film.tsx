"use client";
import { motion } from "framer-motion";
import { useEffect, useRef } from "react";

/** Chapters of the film: section, how long to linger on it before panning (seconds). Ends on the RSVP form. */
const chapters: [string, number][] = [
  ["home", 3], ["save-the-date", 4.5], ["venue", 2], ["story", 1.5], ["entourage", 3.5],
  ["gallery", 9], ["attire", 2.5], ["gift", 4], ["faqs", 1], ["rsvp", 2],
];
const PAN = 120; // pixels per second while panning down a long section
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Plays the whole invitation by itself, like a short film. Any scroll, swipe or key hands control back. */
export default function Film({ onEnd }: { onEnd: () => void }) {
  const bar = useRef<HTMLDivElement>(null), end = useRef(onEnd), halt = useRef(() => {});
  end.current = onEnd;
  useEffect(() => {
    // Each step: [seconds, from y, to y, eased]
    const steps: [number, number, number, boolean][] = [];
    const limit = document.documentElement.scrollHeight - innerHeight;
    const strip = innerHeight * 0.07; // keep headings clear of the black bars
    let y = scrollY;
    const move = (to: number, secs: number, eased: boolean) => { const t = Math.min(limit, Math.max(0, to)); steps.push([secs, y, t, eased]); y = t; };
    for (const [id, hold] of chapters) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect(), top = r.top + scrollY - (id === "home" ? 0 : strip), last = r.bottom + scrollY - innerHeight + strip;
      if (Math.abs(top - y) > 4) move(top, Math.min(3.6, 1.6 + Math.abs(top - y) / 700), true);
      move(y, hold, true);
      if (last > y + 30) { move(last, Math.max(1.5, (last - y) / PAN), false); move(y, 1, true); }
    }
    const total = steps.reduce((a, s) => a + s[0], 0);
    let raf = 0, t = 0, before = performance.now(), lock: { release(): Promise<void> } | undefined, over = false;
    (navigator as Navigator & { wakeLock?: { request(t: "screen"): Promise<{ release(): Promise<void> }> } }).wakeLock?.request("screen")
      .then((l) => { if (over) l.release(); else lock = l; }).catch(() => {});
    // halts at once: this component stays mounted while the black bars slide away
    const stop = () => { if (over) return; over = true; cancelAnimationFrame(raf); end.current(); };
    halt.current = stop;
    const tick = (now: number) => {
      t += Math.min(0.1, (now - before) / 1000); before = now;
      let left = t, i = 0;
      while (i < steps.length - 1 && left > steps[i][0]) left -= steps[i++][0];
      const [secs, from, to, eased] = steps[i], k = Math.min(1, left / secs);
      scrollTo(0, from + (to - from) * (eased ? ease(k) : k));
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, t / total)})`;
      if (t >= total) return stop();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    addEventListener("wheel", stop, { passive: true }); addEventListener("touchmove", stop, { passive: true }); addEventListener("keydown", stop);
    return () => {
      over = true; cancelAnimationFrame(raf); lock?.release().catch(() => {});
      removeEventListener("wheel", stop); removeEventListener("touchmove", stop); removeEventListener("keydown", stop);
    };
  }, []);

  const strip = "fixed inset-x-0 z-[44] h-[7svh] bg-black";
  return (
    <>
      <motion.div aria-hidden className={`${strip} top-0`} initial={{ y: "-100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ duration: 0.8 }} />
      <motion.div className={`${strip} bottom-0 flex items-center justify-center`} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.8 }}>
        <div ref={bar} className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gold-300" />
        <button onClick={() => halt.current()} className="font-caps min-h-11 cursor-pointer px-6 text-[.65rem] tracking-[.25em] text-gold-300">STOP · BROWSE MYSELF</button>
      </motion.div>
    </>
  );
}
