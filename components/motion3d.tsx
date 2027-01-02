"use client";
import { motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/** True for guests who asked their phone or computer for less motion. */
export function useCalm() {
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)"), on = () => setCalm(q.matches);
    on(); q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return calm;
}

/**
 * A card that behaves like a real object: it follows the mouse, and on phones it rocks gently as the page scrolls.
 * Children with the `lift-1/2/3` classes float above its surface.
 */
export function Tilt({ children, className = "", max = 9 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null), calm = useCalm();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const px = useMotionValue(0), py = useMotionValue(0);
  const spring = { stiffness: 130, damping: 16, mass: 0.6 };
  const sx = useSpring(px, spring), sy = useSpring(py, spring);
  const rotateX = useTransform(() => (calm ? 0 : (0.5 - scrollYProgress.get()) * max * 1.5 - sy.get() * max));
  const rotateY = useTransform(() => (calm ? 0 : sx.get() * max + Math.sin(scrollYProgress.get() * 6.28) * max * 0.3));
  const shine = useTransform(() => 50 + (calm ? 0 : sx.get() * 45 + (scrollYProgress.get() - 0.5) * 120));
  const glare = useMotionTemplate`linear-gradient(115deg, transparent ${useTransform(shine, (v) => v - 22)}%, #fff3cf2b ${shine}%, transparent ${useTransform(shine, (v) => v + 22)}%)`;
  return (
    <div ref={ref} className="relative h-full" style={{ perspective: 1000 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5); py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => { px.set(0); py.set(0); }}>
      <motion.div className={`solid relative h-full ${className}`} style={{ rotateX, rotateY }}>
        {children}
        {!calm && <motion.span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glare }} />}
      </motion.div>
    </div>
  );
}

/** Script lettering that is "written" from left to right. */
export function Ink({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.span className={`block ${className}`} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.3 }}>
      <motion.span className="block" transition={{ duration: 1.5, delay, ease: [0.4, 0, 0.2, 1] }}
        variants={{ hidden: { clipPath: "inset(-25% 100% -25% 0%)" }, shown: { clipPath: "inset(-25% -5% -25% 0%)" } }}>{children}</motion.span>
    </motion.span>
  );
}

/** One split-flap tile. The top half folds down over the old number whenever the value changes. */
export function Flip({ value }: { value: string }) {
  const [[prev, cur], setPair] = useState([value, value]);
  if (cur !== value) setPair([cur, value]);
  const half = "absolute inset-x-0 h-1/2 overflow-hidden bg-[linear-gradient(180deg,#7a1630,#4a0b1f)]";
  const digits = (v: string, low: boolean) => <span className={`absolute inset-x-0 grid h-[200%] place-items-center ${low ? "bottom-0" : "top-0"}`}>{v}</span>;
  return (
    <div className="font-caps relative mx-auto h-16 w-full text-[1.7rem] text-gold-200 [perspective:420px] md:h-20 md:text-4xl">
      <span className="sr-only">{value}</span>
      <div aria-hidden>
        <div className={`${half} top-0 rounded-t-lg`}>{digits(cur, false)}</div>
        <div className={`${half} bottom-0 rounded-b-lg brightness-75`}>{digits(prev, true)}</div>
        {prev !== cur && (
          <div key={cur}>
            <div className={`${half} flap-top top-0 rounded-t-lg`}>{digits(prev, false)}</div>
            <div className={`${half} flap-bottom bottom-0 rounded-b-lg`}>{digits(cur, true)}</div>
          </div>
        )}
        <span className="absolute inset-x-0 top-1/2 h-px bg-wine-950" />
      </div>
    </div>
  );
}
