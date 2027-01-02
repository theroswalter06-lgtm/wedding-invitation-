"use client";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { wedding, fmtDate } from "@/lib/config";
import { Divider } from "./Ornaments";
import type { Chapel } from "./three/chapel";

export type Phase = "closed" | "loading" | "opening";

function DoorLeaf({ side, open }: { side: "left" | "right"; open: boolean }) {
  const left = side === "left";
  return (
    <motion.div
      className="absolute top-0 h-full w-1/2"
      style={{ [side]: 0, transformOrigin: `${side} center` }}
      animate={{ rotateY: open ? (left ? -105 : 105) : 0 }}
      transition={{ duration: 2.2, ease: [0.6, 0, 0.2, 1] }}
    >
      {/* wood and mouldings are CSS and the carving keeps its own proportions, so nothing stretches on wide screens */}
      <div className="relative size-full" style={{ background: "repeating-linear-gradient(90deg,#0000 0 11px,#0000001f 11px 13px),linear-gradient(90deg,#220509,#4a1418 50%,#2a070c)", [left ? "borderRight" : "borderLeft"]: "2px solid #c49a52" }}>
        {["top-[3%] h-[58%]", "bottom-[3%] h-[31%]"].map((pos) => (
          <div key={pos} className={`absolute inset-x-[8%] ${pos} border-[3px] border-[#a87c42] shadow-[inset_0_0_0_7px_#1c0208,inset_0_0_0_8px_#c49a5299,inset_0_0_40px_#000a,0_0_10px_#000]`}>
            <svg aria-hidden viewBox="40 80 220 400" preserveAspectRatio="xMidYMid meet" className="absolute inset-[7%] h-[86%] w-[86%]">
              <g fill="none" stroke="#c49a52" strokeWidth="2.2" strokeLinecap="round">
                {[0, 1].map((m) => (
                  <g key={m} transform={m ? "translate(300 0) scale(-1 1)" : undefined}>
                    <path d="M150 96C150 170 92 150 96 206C100 244 146 232 138 208C132 192 112 200 120 212M150 140C132 200 66 230 70 310C73 372 140 378 138 330C136 300 98 304 102 330M150 290C150 360 90 396 96 446C102 476 148 466 138 444M96 206C70 196 58 168 76 152C92 142 104 158 94 166M70 310C48 296 46 262 66 254M102 420C76 424 56 402 66 386C78 374 92 390 80 396" />
                    {[[120,150,-140],[92,238,-100],[116,268,-40],[84,352,-150],[112,394,-60],[126,180,-60]].map(([x, y, r]) => (
                      <path key={y} d="M0 0C9-12 24-13 31-5C20-6 10-2 0 0Z" transform={`translate(${x} ${y}) rotate(${r})`} fill="#c49a52" stroke="none" />
                    ))}
                  </g>
                ))}
              </g>
              <path d="M150 84l9 22-9 22-9-22zM150 248c15 20 15 38 0 62-15-24-15-42 0-62zM150 436l10 18-10 24-10-24z" fill="#d9b36a" />
              <circle cx="150" cy="362" r="7" fill="#d9b36a" />
            </svg>
          </div>
        ))}
        <span className="absolute top-[64%] size-4 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff3cd,#a87c42)] shadow-lg" style={{ [left ? "right" : "left"]: 10 }} />
      </div>
    </motion.div>
  );
}

const Curtain = ({ side }: { side: "left" | "right" }) => (
  <svg aria-hidden viewBox="0 0 120 900" preserveAspectRatio="none"
    className={`sway pointer-events-none absolute top-0 h-full w-[17%] max-w-56 drop-shadow-2xl ${side === "left" ? "left-0" : "right-0 -scale-x-100"}`}>
    <path d="M0 0H118C104 210 62 380 26 500C54 620 70 760 84 900H0Z" fill="#4d0716" />
    <g fill="none" stroke="#1c0208" strokeWidth="7" opacity=".55">
      <path d="M28 0C30 200 22 390 18 498C24 640 26 780 30 900M66 0C60 220 40 380 22 500C38 640 46 780 56 900M98 0C86 200 52 390 24 500" />
    </g>
    <path d="M2 484C14 492 28 500 40 494L36 522C24 528 12 520 2 512Z" fill="#c49a52" />
  </svg>
);

type Props = { phase: Phase; onOpen: (film: boolean) => void; onReady: () => void; onDone: () => void };

export default function Opening({ phase, onOpen, onReady, onDone }: Props) {
  const open = phase === "opening";
  const canvas = useRef<HTMLCanvasElement>(null), chapel = useRef<Chapel | null>(null);
  // "css" = the simpler doors, for old devices, slow connections and guests who prefer less motion
  const [stage, setStage] = useState<"pending" | "3d" | "css">("pending");
  const [white, setWhite] = useState(false);
  const done = useRef(onDone), ready = useRef(onReady);
  done.current = onDone; ready.current = onReady;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setStage("css"); return; }
    let gone = false;
    const slow = setTimeout(() => { gone = true; setStage("css"); }, 8000);
    import("./three/chapel").then(({ createChapel }) => {
      if (gone) return;
      chapel.current = createChapel(canvas.current!); setStage("3d");
    }).catch(() => { if (!gone) setStage("css"); }).finally(() => clearTimeout(slow));
    return () => { gone = true; clearTimeout(slow); chapel.current?.dispose(); chapel.current = null; };
  }, []);

  // the doors wait until the scene has loaded
  useEffect(() => {
    if (phase !== "loading" || stage === "pending") return;
    const t = setTimeout(() => ready.current(), 1100);
    return () => clearTimeout(t);
  }, [phase, stage]);

  useEffect(() => {
    if (open && stage === "3d") chapel.current?.open(() => setWhite(true), () => done.current());
  }, [open, stage]);

  return (
    <motion.div className="fixed inset-0 z-40 overflow-hidden" exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#4a0b1f,#14020a_75%)]" />
      <canvas ref={canvas} aria-hidden className={`absolute inset-0 size-full transition-opacity duration-1000 ${stage === "3d" ? "opacity-100" : "opacity-0"}`} />
      {stage === "css" && <>
      {/* light behind the doors */}
      <motion.div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 55%, #fffaf0 0%, #f4d99c 35%, #8c5a2b 75%, #2b0511 100%)" }}
        initial={{ opacity: 0 }} animate={{ opacity: open ? 1 : 0 }} transition={{ duration: 1.1 }} />
      <motion.div className="absolute inset-0" style={{ perspective: 1400 }}
        animate={{ scale: open ? 1.18 : 1 }} transition={{ duration: 2.6, ease: "easeIn" }}>
        <DoorLeaf side="left" open={open} />
        <DoorLeaf side="right" open={open} />
      </motion.div>
      <motion.div className="absolute inset-0" animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 1.6, delay: open ? 0.5 : 0 }}>
        <Curtain side="left" /><Curtain side="right" />
      </motion.div>
      </>}
      {open && stage === "3d" && (
        <>
          <motion.div className="pointer-events-none absolute inset-0 bg-[#fdf6ea]" initial={{ opacity: 0 }} animate={{ opacity: white ? 1 : 0 }} transition={{ duration: 1.4, ease: "easeIn" }} />
          <motion.button initial={{ opacity: 0 }} animate={{ opacity: white ? 0 : 1 }} transition={{ delay: white ? 0 : 1.2 }} onClick={onDone}
            className="font-caps absolute bottom-6 right-4 z-10 min-h-11 cursor-pointer rounded-full bg-wine-950/50 px-5 text-[.65rem] tracking-[.25em] text-gold-200">SKIP</motion.button>
        </>
      )}
      {open && stage === "css" && (
        <motion.div className="absolute inset-0 bg-[#fdf6ea]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 1.7, duration: 0.8 }} onAnimationComplete={onDone} />
      )}

      <motion.div className="absolute inset-0 grid place-items-center px-6" animate={{ opacity: open ? 0 : 1, scale: open ? 1.5 : 1, rotateX: open ? -28 : 0, y: open ? -60 : 0 }}
        transition={{ duration: 0.9, ease: [0.5, 0, 0.8, 0.5] }} style={{ pointerEvents: open ? "none" : "auto", transformPerspective: 1100 }}>
        <motion.div initial={{ opacity: 0, y: 60, rotateX: 32 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 1.5, ease: [0.2, 0.8, 0.2, 1] }} style={{ transformPerspective: 1100 }}
          className="w-full max-w-[21rem] rounded-t-[999px] rounded-b-3xl border border-gold-500 bg-wine-950/80 px-6 pb-6 pt-16 text-center shadow-[0_40px_80px_#000d,0_0_60px_#000c,inset_0_2px_0_#ffe9b855,inset_0_0_0_6px_#1c0208,inset_0_0_0_7px_#c49a5266]">
          <p className="font-caps text-[.68rem] tracking-[.3em] text-gold-300">YOU ARE CORDIALLY<br />INVITED TO</p>
          <p className="mt-1 italic text-gold-300">the wedding of</p>
          <h1 className="font-script mt-3 gold-3d text-6xl leading-[1.15]">
            <span className="gold-text block">{wedding.groom}</span>
            <span className="block text-3xl text-gold-500">&amp;</span>
            <span className="gold-text block">{wedding.bride}</span>
          </h1>
          <Divider className="my-4 !w-44" />
          <p className="font-caps text-sm tracking-[.2em]">{fmtDate(wedding.dateISO).toUpperCase()}</p>
          <div className="mt-6 h-24">
            {phase === "closed" ? (
              <>
              <motion.button className="btn-gold" onClick={() => onOpen(false)}
                animate={{ boxShadow: ["0 0 14px #e8cf9566", "0 0 36px #f6e7c1cc", "0 0 14px #e8cf9566"] }}
                transition={{ repeat: Infinity, duration: 2.4 }}>
                OPEN INVITATION
              </motion.button>
              <button onClick={() => onOpen(true)} className="font-caps mx-auto mt-1 flex min-h-11 cursor-pointer items-center gap-2 px-4 text-[.66rem] tracking-[.2em] text-gold-300 hover:text-gold-200">
                <svg aria-hidden viewBox="0 0 24 24" className="size-3" fill="currentColor"><path d="M6 3l15 9-15 9z" /></svg>WATCH AS A FILM
              </button>
              </>
            ) : (
              <div role="status">
                <p className="font-caps text-[.65rem] tracking-[.25em]">PREPARING YOUR INVITATION</p>
                <div className="mx-auto mt-3 h-0.5 w-44 overflow-hidden rounded bg-gold-700/40">
                  <motion.div className="h-full bg-gold-200" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 1 }} />
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
