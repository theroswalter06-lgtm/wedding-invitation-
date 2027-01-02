"use client";
import { useEffect, useRef, useState } from "react";

/** Two gold rings in real-time 3D. They link together as the guest scrolls. Hidden if the device has no WebGL. */
export default function Rings() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stop = () => {}, gone = false;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("./three/rings").then(({ createRings }) => {
      if (gone) return;
      stop = createRings(canvas.current!, () => {
        if (calm) return 0.5;
        const r = box.current!.getBoundingClientRect();
        return Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      });
    }).catch(() => setFailed(true));
    return () => { gone = true; stop(); };
  }, []);
  if (failed) return null;
  return (
    <div ref={box} aria-hidden className="relative -mx-5 -mt-4 mb-2 h-60 md:-mx-10 md:h-80">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#c49a5238,transparent_62%)]" />
      <canvas ref={canvas} className="absolute inset-0 size-full" />
    </div>
  );
}
