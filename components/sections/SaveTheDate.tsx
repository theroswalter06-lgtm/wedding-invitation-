"use client";
import { useEffect, useState } from "react";
import { wedding, fmtDate } from "@/lib/config";
import { Flip, Tilt } from "../motion3d";
import { Corners } from "../Ornaments";
import Rings from "../Rings";
import { Reveal, Section } from "../ui";

function useCountdown(target: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return null;
  const s = Math.max(0, Math.floor((new Date(target).getTime() - now) / 1000));
  return { total: s, parts: [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24], ["Minutes", Math.floor(s / 60) % 60], ["Seconds", s % 60]] as const };
}

function Calendar({ iso }: { iso: string }) {
  const [y, m, day] = iso.slice(0, 10).split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return (
    <div className="mx-auto mt-10 max-w-xs">
    <Tilt className="card p-5"><div className="solid" role="group" aria-label={`Calendar, ${fmtDate(iso)}`}>
      <p className="font-caps tracking-[.2em]">{fmtDate(iso, { month: "long", year: "numeric" }).toUpperCase()}</p>
      <div className="solid mt-3 grid grid-cols-7 gap-y-1 text-base">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="font-caps text-xs text-gold-500">{d}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={`e${i}`} />)}
        {Array.from({ length }, (_, i) => i + 1).map((d) => (
          <span key={d} data-wedding={d === day || undefined}
            className={d === day ? "coin lift-3 mx-auto grid size-8 place-items-center rounded-full font-semibold text-wine-900" : "grid h-7 place-items-center"}>{d}</span>
        ))}
      </div>
    </div></Tilt></div>
  );
}

export default function SaveTheDate() {
  const c = useCountdown(wedding.dateISO);
  return (
    <div className="relative">
      <Corners size="w-24" />
      <Section id="save-the-date" title="Save the Date" kicker="COUNTING THE MOMENTS">
        <Rings />
        <Reveal>
          <div className="flex justify-center gap-2.5" data-testid="countdown">
            {(c?.parts ?? [["Days", 0], ["Hours", 0], ["Minutes", 0], ["Seconds", 0]] as const).map(([label, v]) => (
              <div key={label} className="tile w-[4.7rem] p-1.5 pb-2.5 md:w-28">
                <Flip value={c ? String(v).padStart(2, "0") : "--"} />
                <p className="font-caps mt-2 text-[.52rem] tracking-widest text-gold-500">{label.toUpperCase()}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 italic">{c?.total === 0 ? "The day has arrived. We say “I do”!" : "until a lifetime begins as we say “I do”"}</p>
          <Calendar iso={wedding.dateISO} />
        </Reveal>
      </Section>
    </div>
  );
}
