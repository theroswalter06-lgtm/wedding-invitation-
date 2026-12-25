"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { wedding } from "@/lib/config";
import { Modal, Photo, Section } from "../ui";

export default function Gallery() {
  const photos = wedding.gallery, n = photos.length;
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const go = (d: number) => setI((v) => (v + d + n) % n);
  const arrow = "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-gold-500 bg-wine-950/85 text-2xl";

  return (
    <Section id="gallery" title="Our Gallery" kicker="MOMENTS WE TREASURE">
      <div className="relative mx-auto h-[380px] max-w-lg overflow-hidden md:h-[440px]" aria-roledescription="carousel">
        {photos.map((p, k) => {
          let off = (k - i + n) % n; if (off > n / 2) off -= n;
          if (Math.abs(off) > 1) return null;
          return (
            <motion.button key={p.src} aria-label={off === 0 ? `View ${p.alt}` : `Show ${p.alt}`} tabIndex={off === 0 ? 0 : -1}
              onClick={() => (off === 0 ? setOpen(true) : go(off))}
              initial={{ opacity: 0, x: `${off * 90}%` }} animate={{ x: `${off * 86}%`, scale: off ? 0.82 : 1, opacity: off ? 0.5 : 1 }}
              transition={{ type: "spring", stiffness: 160, damping: 24 }}
              onPanEnd={(_, info) => { if (Math.abs(info.offset.x) > 45) go(info.offset.x < 0 ? 1 : -1); }}
              style={{ zIndex: off ? 1 : 2, touchAction: "pan-y" }}
              className="absolute inset-y-2 left-[17%] w-[66%] cursor-pointer rounded-2xl border-2 border-gold-300 bg-wine-900 p-1.5 shadow-[0_0_28px_#c49a5266]">
              <Photo src={p.src} alt={p.alt} className="size-full rounded-xl" sizes="(max-width: 768px) 66vw, 340px" />
            </motion.button>
          );
        })}
        <button className={`${arrow} left-1`} onClick={() => go(-1)} aria-label="Previous photo">‹</button>
        <button className={`${arrow} right-1`} onClick={() => go(1)} aria-label="Next photo">›</button>
      </div>
      <p className="font-caps mt-3 text-sm tracking-widest" aria-live="polite" data-testid="gallery-count">{i + 1} / {n}</p>

      <AnimatePresence>
        {open && (
          <Modal label="Photo viewer" onClose={() => setOpen(false)}>
            <div onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
              <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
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
