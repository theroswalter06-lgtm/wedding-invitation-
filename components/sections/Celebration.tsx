"use client";
import { wedding } from "@/lib/config";
import { Tilt } from "../motion3d";
import { Photo, Reveal, Section } from "../ui";

export default function Celebration() {
  return (
    <Section id="venue" title="The Celebration">
      <div className="grid gap-6 md:grid-cols-2">
        {wedding.venues.map((v, i) => (
          <Reveal key={v.label} delay={i * 0.12}>
            <Tilt className="card p-3"><article className="solid">
              <Photo src={v.photo} alt={v.name} className="lift-2 h-44 rounded-xl shadow-[0_16px_30px_#000a]" sizes="(max-width: 768px) 100vw, 340px" />
              <p className="font-caps mt-4 text-[.65rem] tracking-[.3em] text-gold-500">{v.label.toUpperCase()}</p>
              <h3 className="lift-1 mt-1 text-2xl font-semibold">{v.name}</h3>
              <p className="text-gold-300">{v.address}</p>
              <p className="font-caps mt-2 text-sm">{v.time}</p>
              <a className="btn-gold lift-3 my-4" target="_blank" rel="noopener noreferrer"
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${v.name}, ${v.address}`)}`}>
                GET DIRECTIONS
              </a>
            </article></Tilt>
          </Reveal>
        ))}
      </div>
      <Reveal className="mx-auto mt-8 max-w-md"><Tilt max={6} className="card p-6">
        <h3 className="font-caps tracking-[.25em]">ORDER OF THE DAY</h3>
        <ol className="mt-4 space-y-3 text-left">
          {wedding.schedule.map((s) => (
            <li key={s.time} className="flex gap-4 border-b border-gold-500/20 pb-2 last:border-0">
              <span className="font-caps w-20 shrink-0 text-sm text-gold-500">{s.time}</span><span>{s.title}</span>
            </li>
          ))}
        </ol>
      </Tilt></Reveal>
    </Section>
  );
}
