"use client";
import { motion, useScroll } from "framer-motion";
import { useRef } from "react";
import { wedding } from "@/lib/config";
import { Photo, Section } from "../ui";

export default function Story() {
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 70%", "end 60%"] });
  return (
    <Section id="story" title="Our Love Story" kicker="CHAPTER BY CHAPTER">
      <ol ref={list} className="relative ml-2 space-y-8 pl-6 text-left">
        {/* the gold thread is drawn as the story is read */}
        <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-gold-500/25" />
        <motion.span aria-hidden className="absolute inset-y-0 -left-px w-[3px] origin-top rounded bg-gold-300 shadow-[0_0_12px_#e8cf95]" style={{ scaleY: scrollYProgress }} />
        {wedding.story.map((s, i) => (
          <motion.li key={s.year} className="relative [perspective:1400px]" initial="shut" whileInView="open" viewport={{ once: true, amount: 0.3 }}>
            <motion.span aria-hidden className="coin absolute -left-[32px] top-6 size-4 rounded-full"
              variants={{ shut: { scale: 0 }, open: { scale: 1 } }} transition={{ type: "spring", stiffness: 260, damping: 12 }} />
            {/* each chapter turns open like a page bound to the thread */}
            <motion.article className="paper page solid relative p-4 md:flex md:gap-5" style={{ transformOrigin: "0% 50%" }}
              variants={{ shut: { rotateY: -82, opacity: 0 }, open: { rotateY: 0, opacity: 1 } }} transition={{ duration: 1.3, ease: [0.25, 0.8, 0.3, 1] }}>
              <motion.div className="md:w-56 md:shrink-0 md:self-start" variants={{ shut: { z: 120, rotateZ: -7 }, open: { z: 26, rotateZ: i % 2 ? 1.4 : -1.4 } }} transition={{ duration: 1.5, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] }}>
                <Photo src={s.photo} alt={s.title} className="aspect-[4/3] border-4 border-white shadow-[0_16px_26px_#4a0b1f80]" sizes="(max-width: 768px) 90vw, 224px" />
              </motion.div>
              <div>
                <p className="font-script mt-5 text-4xl text-wine-700 md:mt-0">{s.year}</p>
                <p className="font-caps text-[.62rem] tracking-[.2em] text-gold-700">CHAPTER {i + 1} · {s.title.toUpperCase()}</p>
                <p className="mt-2">{s.text}</p>
              </div>
            </motion.article>
          </motion.li>
        ))}
      </ol>
      <p className="font-script gold-text mt-8 text-3xl">and so the adventure begins…</p>
    </Section>
  );
}
