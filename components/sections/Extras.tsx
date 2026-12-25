"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { wedding } from "@/lib/config";
import { Corners, Divider } from "../Ornaments";
import { Modal, Reveal, Section } from "../ui";

const Figure = ({ gown }: { gown: boolean }) => (
  <svg aria-hidden viewBox="0 0 90 150" className="mx-auto h-32">
    <circle cx="45" cy="18" r="11" fill="#d9c29a" />
    {gown ? (
      <path d="M35 33h20l-3 30c12 22 22 52 26 80H12c4-28 14-58 26-80z" fill="#6d1229" stroke="#e8cf95" />
    ) : (
      <g stroke="#e8cf95"><path d="M27 34h36l5 56H55l-2-20v74H46l-1-55-1 55h-7V70l-2 20H22z" fill="#141012" /><path d="M39 34l6 26 6-26" fill="#f3e7cf" /></g>
    )}
  </svg>
);

export function Attire() {
  const a = wedding.attire;
  return (
    <Section id="attire" title="Wedding Attire" kicker="DRESS CODE">
      <Reveal>
        <p className="mx-auto max-w-sm">{a.note}</p>
        <ul className="my-6 flex justify-center gap-3">
          {a.palette.map((c) => (
            <li key={c.name} className="w-14">
              <span className="mx-auto block size-11 rounded-full border-2 border-gold-300 shadow-[0_0_14px_#c49a5255]" style={{ background: c.hex }} />
              <span className="mt-1 block text-sm leading-tight">{c.name}</span>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-3">
          {([["Ladies", a.ladies, true], ["Gentlemen", a.gentlemen, false]] as const).map(([t, text, gown]) => (
            <div key={t} className="card p-4">
              <h3 className="font-script gold-text text-3xl">{t}</h3>
              <Figure gown={gown} />
              <p className="mt-2 text-base">{text}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}

export function Gift() {
  const [open, setOpen] = useState(false);
  const g = wedding.gift;
  return (
    <Section id="gift" title="Gift Guide">
      <Reveal className="card mx-auto max-w-md px-6 py-9">
        <p>{g.message}</p>
        <button className="btn-gold mt-6" onClick={() => setOpen(true)}>VIEW QR CODES</button>
        <p className="font-caps mt-4 text-xs tracking-widest text-gold-500">{g.accounts.map((x) => x.bank).join(" · ")}</p>
      </Reveal>
      <AnimatePresence>
        {open && (
          <Modal label="Gift QR codes" onClose={() => setOpen(false)}>
            <div className="grid gap-4 sm:grid-cols-2">
              {g.accounts.map((x) => (
                <figure key={x.bank} className="paper p-4 text-center">
                  <h3 className="font-caps tracking-widest">{x.bank}</h3>
                  <img src={x.qr} alt={`${x.bank} QR code`} className="mx-auto my-2 w-44" />
                  <figcaption className="leading-snug">{x.accountName}<br />{x.number}</figcaption>
                </figure>
              ))}
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </Section>
  );
}

export function Faqs() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="faqs" title="FAQs">
      <div className="paper relative px-5 py-8 text-left">
        <Corners size="w-12 !text-gold-700" />
        {wedding.faqs.map((f, i) => (
          <div key={f.q} className="border-b border-gold-700/30 last:border-0">
            <h3>
              <button className="flex w-full cursor-pointer items-center justify-between gap-3 py-4 text-left font-semibold"
                aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? null : i)}>
                {f.q}<span aria-hidden className="text-2xl text-gold-700">{open === i ? "−" : "+"}</span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <p className="pb-4">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function Footer() {
  return (
    <footer className="relative px-6 pb-44 pt-16 text-center">
      <Corners size="w-24" />
      <p className="font-script gold-text text-5xl leading-[1.3]">Thank you</p>
      <p>for being part of our story</p>
      <Divider className="my-4" />
      <p className="font-caps text-xs tracking-[.3em]">WITH LOVE</p>
      <p className="font-script gold-text text-4xl leading-[1.5]">{wedding.groom} &amp; {wedding.bride}</p>
      <p className="mt-4 text-base text-gold-500">
        Questions? {wedding.contact.map((c) => `${c.name} · ${c.phone}`).join("  |  ")}
      </p>
    </footer>
  );
}
