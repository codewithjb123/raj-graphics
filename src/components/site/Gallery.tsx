"use client";

import { useRef, useState } from "react";
import Image from "next/image";

/**
 * Swipe left/right through a design's photos. Dots and a "2 / 4" counter show
 * where you are; arrows appear on computers.
 */
export function Gallery({
  photos,
  alt,
  labels,
  children,
}: {
  photos: string[];
  alt: string;
  labels: { photo: string; swipe: string };
  children?: React.ReactNode; // badges drawn on top
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function go(i: number) {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  }

  if (photos.length === 0) {
    return <div className="relative aspect-square w-full bg-cream">{children}</div>;
  }

  return (
    <div>
      <div className="relative">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex aspect-square w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-[radial-gradient(circle_at_50%_40%,#ffffff,#f4ecdc)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:aspect-[4/3] lg:aspect-square"
          aria-roledescription="carousel"
          aria-label={labels.swipe}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(Math.min(index + 1, photos.length - 1));
            if (e.key === "ArrowLeft") go(Math.max(index - 1, 0));
          }}
        >
          {photos.map((src, i) => (
            <div
              key={src}
              className="relative h-full w-full flex-none snap-start"
              aria-roledescription="slide"
              aria-label={`${labels.photo} ${i + 1} / ${photos.length}`}
            >
              <Image
                src={src}
                alt={`${alt} – ${labels.photo} ${i + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                priority={i === 0}
                className="object-contain"
              />
            </div>
          ))}
        </div>

        {children}

        {photos.length > 1 && (
          <>
            <span className="absolute bottom-3 right-3 rounded-full bg-navy/85 px-2.5 py-0.5 text-xs font-semibold text-white ring-1 ring-gold/50">
              {index + 1} / {photos.length}
            </span>
            <button
              onClick={() => go(Math.max(index - 1, 0))}
              disabled={index === 0}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-2xl text-navy shadow-md ring-1 ring-gold/40 disabled:opacity-0 sm:flex"
            >
              ‹
            </button>
            <button
              onClick={() => go(Math.min(index + 1, photos.length - 1))}
              disabled={index === photos.length - 1}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-2xl text-navy shadow-md ring-1 ring-gold/40 disabled:opacity-0 sm:flex"
            >
              ›
            </button>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="flex flex-col items-center gap-1 pt-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            {photos.map((src, i) => (
              <span
                key={src}
                className={"h-2 rounded-full transition-all " + (i === index ? "w-6 bg-gold" : "w-2 bg-[#d9cba5]")}
              />
            ))}
          </div>
          {index === 0 && <span className="text-xs text-muted sm:hidden">{labels.swipe}</span>}
        </div>
      )}
    </div>
  );
}
