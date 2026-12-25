"use client";
import { useEffect, useState } from "react";

const items = [
  ["home", "Home", "M3 11l9-7 9 7M6 10v10h12V10"],
  ["venue", "Venue", "M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"],
  ["story", "Story", "M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1zM12 6v14"],
  ["entourage", "Entourage", "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-4 3-6 7-6s7 2 7 6M16 5a3 3 0 010 6M17 14c3 .4 5 2.6 5 6"],
  ["gallery", "Gallery", "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01"],
  ["gift", "Gift", "M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7 4.5S9.5 2.500 12 7c2.5-4.500 5-4 5-2.500S15 7 12 7z"],
  ["rsvp", "RSVP", "M3 6h18v12H3zM3 7l9 7 9-7"],
] as const;

export default function Nav() {
  const [active, setActive] = useState("home");
  useEffect(() => {
    const onScroll = () => {
      const line = innerHeight * 0.4;
      let current = "home";
      for (const [id] of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav aria-label="Sections"
      className="fixed inset-x-2 z-[46] mx-auto max-w-[500px] rounded-2xl border border-gold-500/60 bg-wine-900/95 px-1 py-1.5 shadow-[0_8px_30px_#000a] md:!bottom-auto md:top-3 md:max-w-[640px] md:rounded-full"
      style={{ bottom: "max(.5rem, env(safe-area-inset-bottom))" }}>
      <ul className="flex justify-between">
        {items.map(([id, label, d]) => (
          <li key={id} className="min-w-0 flex-1">
            <a href={`#${id}`} aria-current={active === id ? "true" : undefined}
              onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); history.replaceState(null, "", `#${id}`); }}
              className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl transition md:rounded-full ${active === id ? "bg-gold-500/20 text-gold-200" : "text-gold-500 hover:text-gold-200"}`}>
              <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
              <span className="font-caps max-w-full truncate text-[.5rem] tracking-wide md:text-[.6rem]">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
