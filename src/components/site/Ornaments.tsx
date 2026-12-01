/** Decorative drawings for the Royal Indian look. All are hidden from screen readers. */

/** A gold mandala, drawn with rings of petals. */
export function Mandala({ className = "", stroke = "#c9a227" }: { className?: string; stroke?: string }) {
  const ring = (count: number, r: number, rx: number, ry: number, key: string) =>
    Array.from({ length: count }, (_, i) => (
      <ellipse
        key={`${key}${i}`}
        rx={rx}
        ry={ry}
        transform={`rotate(${(360 / count) * i}) translate(0 ${-r})`}
      />
    ));
  return (
    <svg viewBox="-100 -100 200 200" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke={stroke} strokeWidth="0.8">
        <circle r="96" />
        <circle r="90" strokeDasharray="1 3" />
        {ring(24, 78, 5, 12, "a")}
        <circle r="64" />
        {ring(16, 52, 6, 13, "b")}
        <circle r="38" strokeDasharray="2 2" />
        {ring(12, 26, 4.5, 10, "c")}
        <circle r="13" />
        {ring(8, 6, 2.5, 5, "d")}
        <circle r="2" fill={stroke} />
      </g>
    </svg>
  );
}

/** Gold divider: line – diamond – line. */
export function OrnamentDivider({ className = "" }: { className?: string }) {
  return (
    <span className={"flex items-center gap-2 " + className} aria-hidden="true">
      <span className="gold-rule h-px w-10" />
      <svg width="12" height="12" viewBox="0 0 12 12">
        <path d="M6 0 L12 6 L6 12 L0 6 Z" fill="#c9a227" />
        <path d="M6 3 L9 6 L6 9 L3 6 Z" fill="#fbf7ef" />
      </svg>
      <span className="gold-rule h-px w-10" />
    </span>
  );
}

/** A small lotus used before section titles. */
export function Lotus({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-20 -16 40 30" className={className} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M0 -14 C6 -6 6 2 0 8 C-6 2 -6 -6 0 -14 Z" />
        <path d="M0 8 C-4 0 -12 -4 -18 -2 C-14 4 -8 8 0 8 Z" />
        <path d="M0 8 C4 0 12 -4 18 -2 C14 4 8 8 0 8 Z" />
        <path d="M-16 12 L16 12" />
      </g>
    </svg>
  );
}

/** Marigold garland (toran) hanging along the top edge of a banner. */
export function Toran({ className = "" }: { className?: string }) {
  return <div className={"toran pointer-events-none h-[30px] w-full " + className} aria-hidden="true" />;
}
