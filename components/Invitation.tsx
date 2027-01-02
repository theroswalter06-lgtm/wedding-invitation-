"use client";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { wedding } from "@/lib/config";
import Film from "./Film";
import MusicPlayer from "./MusicPlayer";
import Nav from "./Nav";
import Opening, { type Phase } from "./Opening";
import Particles from "./Particles";
import Home from "./sections/Home";
import SaveTheDate from "./sections/SaveTheDate";
import Celebration from "./sections/Celebration";
import Story from "./sections/Story";
import Entourage from "./sections/Entourage";
import Gallery from "./sections/Gallery";
import { Attire, Faqs, Footer, Gift } from "./sections/Extras";
import Rsvp from "./sections/Rsvp";

export default function Invitation() {
  const [phase, setPhase] = useState<Phase | "open">("closed");
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [film, setFilm] = useState(false);
  const wantsFilm = useRef(false);
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    history.scrollRestoration = "manual";
    document.body.style.overflow = phase === "open" ? "" : "hidden";
  }, [phase]);

  // play() must be called directly inside the click, or iPhones and Android will block it
  const play = () => { audio.current?.play().catch(() => setPlaying(false)); };

  const open = (asFilm: boolean) => {
    play();
    wantsFilm.current = asFilm;
    setPhase("loading");
  };

  const arrive = () => { setPhase("open"); setFilm(wantsFilm.current); };
  const replay = () => { if (!playing) play(); setFilm(true); };

  return (
    <MotionConfig reducedMotion="user">
      <audio ref={audio} src={wedding.music.src} loop preload="metadata" muted={muted}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <Particles />
      <AnimatePresence>
        {phase !== "open" && <Opening key="o" phase={phase} onOpen={open} onReady={() => setPhase("opening")} onDone={arrive} />}
      </AnimatePresence>

      <motion.main inert={phase !== "open"} initial={false} animate={{ opacity: phase === "open" ? 1 : 0 }} transition={{ duration: 0.3 }}
        className="relative mx-auto max-w-[500px] overflow-x-clip bg-[radial-gradient(ellipse_at_top,#5a0d24,#2b0511_45%,#24040e)] shadow-[0_0_60px_#000] md:max-w-[760px] md:border-x md:border-gold-500/40">
        {/* the key restarts the entrance once the doors have opened */}
        <Home key={phase === "open" ? "open" : "waiting"} />
        <SaveTheDate />
        <Celebration />
        <Story />
        <Entourage />
        <Gallery />
        <Attire />
        <Gift />
        <Faqs />
        <Rsvp />
        <Footer />
      </motion.main>

      <AnimatePresence>{film && <Film key="film" onEnd={() => setFilm(false)} />}</AnimatePresence>
      {phase === "open" && !film && (
        <>
          <Nav />
          <MusicPlayer playing={playing} muted={muted}
            onToggle={() => (playing ? audio.current?.pause() : play())} onMute={() => setMuted((m) => !m)} onFilm={replay} />
        </>
      )}
    </MotionConfig>
  );
}
