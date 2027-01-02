"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { wedding } from "@/lib/config";
import { Section } from "../ui";

export default function Entourage() {
  const [tab, setTab] = useState(0);
  return (
    <Section id="entourage" title="The Entourage" kicker="WITH LOVE AND GRATITUDE">
      <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Entourage groups">
        {wedding.entourage.map((t, i) => (
          <button key={t.tab} role="tab" aria-selected={tab === i} onClick={() => setTab(i)} className={tab === i ? "btn-gold !min-h-10 !px-4 !text-[.68rem]" : "btn-line"}>{t.tab}</button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, rotateY: 80 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: -80 }} transition={{ duration: 0.4 }} style={{ transformPerspective: 1300 }} className="card mt-5 space-y-6 p-7">
          {wedding.entourage[tab].groups.map((g) => (
            <div key={g.role}>
              <h3 className="font-caps text-[.7rem] tracking-[.28em] text-gold-500">{g.role.toUpperCase()}</h3>
              {g.names.map((n, i) => <p key={i}>{n}</p>)}
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </Section>
  );
}
