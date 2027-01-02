"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { wedding, fmtDate } from "@/lib/config";
import { Ink, useCalm } from "../motion3d";
import { Corner, Corners, Divider, Monogram } from "../Ornaments";
import { Photo, Reveal } from "../ui";

export default function Home() {
  const { groom, bride, dateISO, parents, venues } = wedding;
  const hero = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), calm = useCalm();
  const { scrollYProgress: out } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const { scrollYProgress: unfold } = useScroll({ target: card, offset: ["start 85%", "start 22%"] });
  // the photo, its frame and the names move at different speeds, which reads as depth
  const photoY = useTransform(out, [0, 1], ["0%", calm ? "0%" : "22%"]);
  const frameY = useTransform(out, [0, 1], ["0%", calm ? "0%" : "-14%"]);
  const left = useTransform(unfold, [0.1, 1], [0, -118]), right = useTransform(unfold, [0.1, 1], [0, 118]);
  const fade = useTransform(unfold, [0.8, 1], [1, 0]), seal = useTransform(unfold, [0, 0.16], [1, 0]), sealSize = useTransform(unfold, [0, 0.16], [1, 1.7]);
  const rise = useTransform(unfold, [0.1, 0.9], [0.93, 1]);
  return (
    <section id="home">
      <div ref={hero} className="relative overflow-hidden [mask-image:linear-gradient(#000_72%,transparent)]">
        <motion.div style={{ y: photoY }}>
          <motion.div initial={{ scale: 1.45 }} animate={{ scale: 1.06 }} transition={{ duration: 4.5, ease: [0.15, 0.7, 0.2, 1] }}>
            <Photo src={wedding.heroPhoto} alt={`${groom} and ${bride}`} priority className="h-[68svh] min-h-[420px]" />
          </motion.div>
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-wine-900 via-wine-900/10 to-transparent" />
        <motion.div style={{ y: frameY }} className="gold-3d absolute inset-0">
          <Corner className="absolute left-1.5 top-1.5 w-24" />
          <Corner className="absolute right-1.5 top-1.5 w-24 -scale-x-100" />
        </motion.div>
      </div>
      <div className="relative -mt-24 px-6 pb-12 text-center">
        <Reveal>
          <p className="font-caps text-[.65rem] tracking-[.35em]">THE WEDDING OF</p>
          <h1 className="font-script gold-3d text-6xl leading-[1.25] md:text-7xl">
            <Ink delay={0.3}><span className="gold-text">{groom}</span></Ink> <Ink delay={1} className="text-4xl md:text-5xl"><span className="gold-text">&amp;</span></Ink> <Ink delay={1.3}><span className="gold-text">{bride}</span></Ink>
          </h1>
          <Divider />
          <p className="font-caps mt-3 text-xl tracking-[.18em]">{fmtDate(dateISO).toUpperCase()}</p>
          <p className="text-gold-300">{fmtDate(dateISO, { weekday: "long" })} · {wedding.ceremonyTime}</p>
          <blockquote className="mx-auto mt-6 max-w-sm italic">
            “{wedding.verse.text}”
            <footer className="font-caps mt-2 text-[.7rem] not-italic tracking-[.2em] text-gold-500">{wedding.verse.source.toUpperCase()}</footer>
          </blockquote>
        </Reveal>

        {/* a folded card: the seal breaks and both flaps swing open as the guest scrolls */}
        <div ref={card} className="relative mx-auto mt-10 max-w-md [perspective:1300px]">
        <motion.div style={{ scale: calm ? 1 : rise }} className="paper relative px-6 py-10">
          <Corners size="w-16 !text-gold-700" />
          <Monogram a={groom} b={bride} className="!border-gold-700 !shadow-none [&_span]:![-webkit-text-fill-color:#6d1229]" />
          <p className="font-caps mt-4 text-[.65rem] tracking-[.25em]">TOGETHER WITH THEIR PARENTS</p>
          <div className="mt-3 grid grid-cols-2 gap-3 text-base leading-snug">
            {(["groom", "bride"] as const).map((k) => (
              <div key={k}>
                <p className="font-caps text-[.55rem] tracking-widest text-gold-700">{k.toUpperCase()}&apos;S PARENTS</p>
                {parents[k].map((n) => <p key={n}>{n}</p>)}
              </div>
            ))}
          </div>
          <p className="mx-auto mt-5 max-w-64 italic">{wedding.invitationMessage}</p>
          <p className="font-script mt-4 text-4xl text-wine-700">{groom} &amp; {bride}</p>
          <p className="font-caps mt-3 text-sm tracking-widest">{fmtDate(dateISO)}</p>
          <p className="mt-1">{venues[0].name}</p>
        </motion.div>
        {!calm && (
          <motion.div aria-hidden style={{ opacity: fade }} className="pointer-events-none absolute inset-0 [perspective:1300px]">
            <motion.div className="flap left-0 origin-left" style={{ rotateY: left }}><Corner className="absolute left-2 top-2 w-20" /><Corner className="absolute bottom-2 left-2 w-20 -scale-y-100" /></motion.div>
            <motion.div className="flap right-0 origin-right" style={{ rotateY: right }}><Corner className="absolute right-2 top-2 w-20 -scale-x-100" /><Corner className="absolute bottom-2 right-2 w-20 -scale-100" /></motion.div>
            <motion.div className="seal font-script absolute left-1/2 top-1/2 -ml-12 -mt-12 grid size-24 place-items-center text-4xl" style={{ opacity: seal, scale: sealSize }}>{groom[0]}{bride[0]}</motion.div>
          </motion.div>
        )}
        </div>
      </div>
    </section>
  );
}
