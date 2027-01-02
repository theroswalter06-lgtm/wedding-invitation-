"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/lib/config";
import { useCalm } from "../motion3d";
import { Modal, Photo, Section } from "../ui";

export default function Gallery() {
  const photos = wedding.gallery, n = photos.length;
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [auto, setAuto] = useState(true); // plays by itself until the guest takes over
  const calm = useCalm(), stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!auto || calm || open) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 });
    io.observe(stage.current!);
    const t = setInterval(() => { if (seen && !document.hidden) setI((v) => (v + 1) % n); }, 2800);
    return () => { io.disconnect(); clearInterval(t); };
  }, [auto, calm, open, n]);
  const go = (d: number) => setI((v) => (v + d + n) % n);
  const arrow = "absolute top-[42%] z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-gold-500 bg-wine-950/85 text-2xl";

  return (
    <Section id="gallery" title="Our Gallery" kicker="MOMENTS WE TREASURE">
      <div ref={stage} onPointerDown={() => setAuto(false)} onKeyDown={() => setAuto(false)}
        className="relative -mx-5 h-[430px] overflow-hidden [perspective:1000px] md:-mx-10 md:h-[510px]" aria-roledescription="carousel">
        {photos.map((p, k) => {
          let off = (k - i + n) % n; if (off > n / 2) off -= n;
          if (Math.abs(off) > 2) return null;
          const far = Math.abs(off), side = Math.sign(off);
          return (
            <motion.button key={p.src} aria-label={off === 0 ? `View ${p.alt}` : `Show ${p.alt}`} tabIndex={off === 0 ? 0 : -1}
              onClick={() => (off === 0 ? setOpen(true) : go(off))}
              initial={{ opacity: 0, x: `${side * 125}%`, z: -420, rotateY: side * -62 }}
              animate={{ x: `${side * (far === 2 ? 98 : 62)}%`, z: far * -190, rotateY: side * (far === 2 ? -56 : -44), opacity: 1, filter: `brightness(${1 - far * 0.32})` }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
              onPanEnd={(_, info) => { if (Math.abs(info.offset.x) > 45) go(info.offset.x < 0 ? 1 : -1); }}
              style={{ zIndex: 3 - far, touchAction: "pan-y" }}
              className="mirror absolute left-[19%] top-3 h-[340px] w-[62%] cursor-pointer rounded-2xl border-2 border-gold-300 bg-wine-900 p-1.5 shadow-[0_24px_50px_#000c,0_0_28px_#c49a5255] md:left-[29%] md:h-[410px] md:w-[42%]">
              <Photo src={p.src} alt={p.alt} className="size-full rounded-xl" sizes="(max-width: 768px) 66vw, 340px" />
            </motion.button>
          );
        })}
        <button className={`${arrow} left-2`} onClick={() => go(-1)} aria-label="Previous photo">‹</button>
        <button className={`${arrow} right-2`} onClick={() => go(1)} aria-label="Next photo">›</button>
      </div>
      <p className="font-caps -mt-3 text-sm tracking-widest" aria-live={auto ? "off" : "polite"} data-testid="gallery-count">{i + 1} / {n}</p>

      <AnimatePresence>
        {open && (
          <Modal label="Photo viewer" onClose={() => setOpen(false)}>
            <div onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
              <motion.div key={i} initial={{ opacity: 0, rotateY: 35 }} animate={{ opacity: 1, rotateY: 0 }} style={{ transformPerspective: 1200 }}>
                <div className="relative h-[68dvh]">
                  {/* contain, so no photo is cropped in the viewer */}
                  <img src={photos[i].src} alt={photos[i].alt} className="size-full object-contain" />
                </div>
              </motion.div>
              <div className="mt-3 flex items-center justify-between">
                <button className="btn-line" onClick={() => go(-1)}>‹ PREVIOUS</button>
                <span className="font-caps text-sm">{i + 1} / {n}</span>
                <button className="btn-line" onClick={() => go(1)}>NEXT ›</button>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </Section>
  );
}
