"use client";
import { wedding } from "@/lib/config";
import { Photo, Reveal, Section } from "../ui";

export default function Story() {
  return (
    <Section id="story" title="Our Love Story" kicker="CHAPTER BY CHAPTER">
      <ol className="relative ml-2 space-y-8 border-l border-gold-500/60 pl-6 text-left">
        {wedding.story.map((s, i) => (
          <li key={s.year} className="relative">
            <span aria-hidden className="absolute -left-[31px] top-6 size-3.5 rounded-full bg-gold-200 shadow-[0_0_14px_4px_#e8cf9588]" />
            <Reveal>
              <article className="paper p-4 md:flex md:gap-5">
                <Photo src={s.photo} alt={s.title} className="aspect-[4/3] border-4 border-white shadow-md md:w-56 md:shrink-0 md:self-start" sizes="(max-width: 768px) 90vw, 224px" />
                <div>
                  <p className="font-script mt-3 text-4xl text-wine-700 md:mt-0">{s.year}</p>
                  <p className="font-caps text-[.62rem] tracking-[.2em] text-gold-700">CHAPTER {i + 1} · {s.title.toUpperCase()}</p>
                  <p className="mt-2">{s.text}</p>
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
      <p className="font-script gold-text mt-8 text-3xl">and so the adventure begins…</p>
    </Section>
  );
}
