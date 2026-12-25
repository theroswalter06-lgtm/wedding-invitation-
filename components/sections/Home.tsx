"use client";
import { wedding, fmtDate } from "@/lib/config";
import { Corner, Corners, Divider, Monogram } from "../Ornaments";
import { Photo, Reveal } from "../ui";

export default function Home() {
  const { groom, bride, dateISO, parents, venues } = wedding;
  return (
    <section id="home">
      <div className="relative">
        <Photo src={wedding.heroPhoto} alt={`${groom} and ${bride}`} priority className="h-[68svh] min-h-[420px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-wine-900 via-wine-900/10 to-transparent" />
        <Corner className="absolute left-1.5 top-1.5 w-24" />
        <Corner className="absolute right-1.5 top-1.5 w-24 -scale-x-100" />
      </div>
      <div className="relative -mt-24 px-6 pb-12 text-center">
        <Reveal>
          <p className="font-caps text-[.65rem] tracking-[.35em]">THE WEDDING OF</p>
          <h1 className="font-script gold-text text-6xl leading-[1.25] md:text-7xl">
            <span className="block md:inline">{groom}</span> <span className="block text-4xl md:inline md:text-7xl">&amp;</span> <span className="block md:inline">{bride}</span>
          </h1>
          <Divider />
          <p className="font-caps mt-3 text-xl tracking-[.18em]">{fmtDate(dateISO).toUpperCase()}</p>
          <p className="text-gold-300">{fmtDate(dateISO, { weekday: "long" })} · {wedding.ceremonyTime}</p>
          <blockquote className="mx-auto mt-6 max-w-sm italic">
            “{wedding.verse.text}”
            <footer className="font-caps mt-2 text-[.7rem] not-italic tracking-[.2em] text-gold-500">{wedding.verse.source.toUpperCase()}</footer>
          </blockquote>
        </Reveal>

        <Reveal className="paper relative mx-auto mt-10 max-w-md px-6 py-10">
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
        </Reveal>
      </div>
    </section>
  );
}
