"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { Divider } from "./Ornaments";

export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.8, delay, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}

export function Section({ id, title, kicker, children }: { id: string; title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4 px-5 py-14 text-center md:scroll-mt-20 md:px-10">
      <Reveal>
        {kicker && <p className="font-caps text-[.65rem] tracking-[.3em] text-gold-500">{kicker}</p>}
        <h2 className="font-script gold-text text-5xl leading-[1.3] md:text-6xl">{title}</h2>
        <Divider className="mb-8 mt-1" />
      </Reveal>
      {children}
    </section>
  );
}

/** Uploaded JPG/PNG/WebP files are resized and compressed automatically; SVG placeholders are served as-is. */
export function Photo({ src, alt, className = "", sizes = "(max-width: 768px) 100vw, 640px", priority = false }:
  { src: string; alt: string; className?: string; sizes?: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={src.endsWith(".svg")} className="object-cover" />
    </div>
  );
}

export function Modal({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <motion.dialog aria-label={label}
      ref={(d: HTMLDialogElement | null) => { if (d && !d.open) d.showModal(); }}
      onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="m-auto max-h-[92dvh] w-[min(94vw,640px)] overflow-y-auto bg-transparent p-0 text-gold-200 backdrop:bg-black/85">
      <div className="card relative p-4 pt-14">
        <button onClick={onClose} aria-label="Close" className="btn-line absolute right-3 top-3">CLOSE ✕</button>
        {children}
      </div>
    </motion.dialog>
  );
}
