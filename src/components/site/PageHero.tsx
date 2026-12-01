import { Mandala, Toran } from "./Ornaments";

/**
 * The coloured banner at the top of each inner page. Each variant has its own
 * colours and gold pattern, so category, offers, popular, search and the
 * Basic / Regular / Premium pages all look different.
 */
export type HeroVariant = "category" | "budget" | "medium" | "heavy" | "offers" | "popular" | "search";

const STYLES: Record<HeroVariant, { box: string; pattern: string; title: string; sub: string; eyebrow: string; mandala: string }> = {
  category: {
    box: "bg-[linear-gradient(135deg,#071c40,#0e4c9f)]",
    pattern: "pattern-jaal opacity-40",
    title: "text-white",
    sub: "text-[#c9d6ec]",
    eyebrow: "text-gold-light",
    mandala: "#e9c46a",
  },
  budget: {
    box: "bg-[linear-gradient(135deg,#0e4c9f,#1a7fc1)]",
    pattern: "pattern-arches opacity-40",
    title: "text-white",
    sub: "text-[#d6e6f5]",
    eyebrow: "text-gold-light",
    mandala: "#e9c46a",
  },
  medium: {
    box: "bg-[linear-gradient(135deg,#0a2a5e,#2a4fa0)]",
    pattern: "pattern-arches opacity-40",
    title: "text-white",
    sub: "text-[#cdd8ee]",
    eyebrow: "text-gold-light",
    mandala: "#e9c46a",
  },
  heavy: {
    box: "bg-[linear-gradient(135deg,#050f26,#0a2a5e_55%,#5c4710)]",
    pattern: "pattern-arches opacity-50",
    title: "text-gold-shine",
    sub: "text-[#e6dcc0]",
    eyebrow: "text-gold-light",
    mandala: "#e9c46a",
  },
  offers: {
    box: "bg-[linear-gradient(135deg,#f6dc8c,#c9a227)]",
    pattern: "pattern-stars opacity-70",
    title: "text-navy-deep",
    sub: "text-[#3d2f05]",
    eyebrow: "text-navy",
    mandala: "#0a2a5e",
  },
  popular: {
    box: "bg-[linear-gradient(135deg,#1b1f5e,#3a3f9e)]",
    pattern: "pattern-rangoli opacity-45",
    title: "text-white",
    sub: "text-[#d3d5f2]",
    eyebrow: "text-gold-light",
    mandala: "#e9c46a",
  },
  search: {
    box: "bg-[linear-gradient(135deg,#fffaf0,#f1e6cc)] ring-1 ring-gold/30",
    pattern: "pattern-lotus opacity-80",
    title: "text-navy",
    sub: "text-muted",
    eyebrow: "text-gold-dark",
    mandala: "#c9a227",
  },
};

export function PageHero({
  variant,
  eyebrow,
  title,
  subtitle,
  right,
  children,
}: {
  variant: HeroVariant;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode; // e.g. design count
  children?: React.ReactNode; // e.g. a search box
}) {
  const s = STYLES[variant];
  return (
    <section className={`relative overflow-hidden rounded-b-[28px] sm:mx-6 sm:mt-5 sm:rounded-[28px] ${s.box}`}>
      <div className={`${s.pattern} absolute inset-0`} aria-hidden="true" />
      <Toran className="absolute inset-x-0 top-0" />
      <Mandala
        stroke={s.mandala}
        className="absolute -right-16 -top-16 h-64 w-64 animate-spin-slow opacity-40 sm:-right-10 sm:h-80 sm:w-80"
      />
      <div className="relative flex flex-col gap-2 px-5 pb-7 pt-10 sm:px-10 sm:pb-10 sm:pt-12">
        {eyebrow && (
          <span className={`text-xs font-bold uppercase tracking-[0.18em] ${s.eyebrow}`}>{eyebrow}</span>
        )}
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <h1 className={`animate-fade-up font-heading text-3xl font-bold leading-tight sm:text-5xl ${s.title}`}>{title}</h1>
          {right && <span className={`text-sm font-semibold ${s.sub}`}>{right}</span>}
        </div>
        {subtitle && <p className={`max-w-xl text-[15px] sm:text-lg ${s.sub}`}>{subtitle}</p>}
        {children && <div className="mt-3 max-w-2xl">{children}</div>}
      </div>
    </section>
  );
}
