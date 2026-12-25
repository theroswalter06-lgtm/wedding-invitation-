/** Original gold scrollwork, drawn as SVG so it stays crisp and weighs almost nothing. */
const leaf = "M0 0C9-12 24-13 31-5C20-6 10-2 0 0Z";

function Scroll() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4 116C4 62 14 28 46 14C70 4 94 8 116 4" />
      <path d="M11 92C14 52 30 30 58 24C78 20 88 34 79 43C71 50 60 43 66 36" />
      <path d="M24 70C40 64 56 72 52 85C48 96 34 91 38 82" />
      {[[16,58,-70],[28,38,-45],[46,22,-20],[78,11,5],[14,82,20],[50,56,35],[70,24,55]].map(([x,y,r]) => (
        <path key={`${x}-${y}`} d={leaf} transform={`translate(${x} ${y}) rotate(${r})`} fill="currentColor" stroke="none" opacity=".85" />
      ))}
      <circle cx="66" cy="38" r="3" fill="currentColor" /><circle cx="39" cy="82" r="2.5" fill="currentColor" />
    </g>
  );
}

export function Corner({ className = "" }: { className?: string }) {
  return <svg aria-hidden viewBox="0 0 120 120" className={`pointer-events-none text-gold-500 ${className}`}><Scroll /></svg>;
}

export function Corners({ size = "w-20" }: { size?: string }) {
  return (
    <>
      <Corner className={`absolute left-1.5 top-1.5 ${size}`} />
      <Corner className={`absolute right-1.5 top-1.5 -scale-x-100 ${size}`} />
      <Corner className={`absolute bottom-1.5 left-1.5 -scale-y-100 ${size}`} />
      <Corner className={`absolute bottom-1.5 right-1.5 -scale-100 ${size}`} />
    </>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 240 28" className={`mx-auto w-56 text-gold-500 ${className}`}>
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path id="d" d="M108 14C92 14 88 3 76 5C66 7 68 19 77 17M108 14C92 14 88 25 70 22C52 19 40 14 6 14" />
        <use href="#d" transform="translate(240 0) scale(-1 1)" />
      </g>
      <path d="M120 3L127 14L120 25L113 14Z" fill="currentColor" />
    </svg>
  );
}

export function Monogram({ a, b, className = "" }: { a: string; b: string; className?: string }) {
  return (
    <div className={`mx-auto grid size-20 place-items-center rounded-full border border-gold-500 shadow-[inset_0_0_0_4px_#1c0208,inset_0_0_0_5px_#c49a5280,0_0_24px_#c49a5245] ${className}`}>
      <span className="font-script gold-text text-3xl leading-none">{a[0]}{b[0]}</span>
    </div>
  );
}
