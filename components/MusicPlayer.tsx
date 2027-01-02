"use client";
import { wedding } from "@/lib/config";

const Icon = ({ d }: { d: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

type Props = { playing: boolean; muted: boolean; onToggle: () => void; onMute: () => void; onFilm: () => void };

export default function MusicPlayer({ playing, muted, onToggle, onMute, onFilm }: Props) {
  const btn = "grid size-10 cursor-pointer place-items-center rounded-full hover:bg-gold-500/20";
  return (
    <div className="fixed right-2 top-2 z-[46] flex items-center gap-0.5 rounded-full border border-gold-500/70 bg-wine-950/90 p-1 shadow-lg md:bottom-5 md:right-4 md:top-auto"
      role="group" aria-label={`Music: ${wedding.music.title} by ${wedding.music.artist}`}>
      <span aria-hidden data-testid="eq" className="flex h-4 w-6 items-end justify-center gap-[3px] pl-1">
        {playing && !muted
          ? [0, 0.3, 0.6].map((d) => <i key={d} className="w-[3px] rounded bg-gold-300" style={{ animation: `eq .9s ${d}s ease-in-out infinite` }} />)
          : <span className="self-center text-base leading-none text-gold-500">♪</span>}
      </span>
      <button className={btn} onClick={onToggle} aria-label={playing ? "Pause music" : "Play music"}>
        <Icon d={playing ? "M9 5v14M15 5v14" : "M8 5l11 7-11 7z"} />
      </button>
      <button className={btn} onClick={onMute} aria-label={muted ? "Unmute music" : "Mute music"} aria-pressed={muted}>
        <Icon d={muted ? "M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6" : "M4 9h4l5-4v14l-5-4H4zM17 8.5a5 5 0 010 7M19.5 6a8.5 8.5 0 010 12"} />
      </button>
      <button className={btn} onClick={onFilm} aria-label="Watch as a film" title="Watch as a film">
        <Icon d="M4 5h16v14H4zM8 5v14M16 5v14M4 9.700h4M4 14.300h4M16 9.700h4M16 14.300h4" />
      </button>
    </div>
  );
}
