"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";

/** Same page, other language: "/design/RG-1" ⇄ "/gu/design/RG-1". */
function pathFor(pathname: string, target: Lang): string {
  const bare = pathname.replace(/^\/(gu|en)(?=\/|$)/, "") || "/";
  return target === "gu" ? (bare === "/" ? "/gu" : `/gu${bare}`) : bare;
}

export function LangToggle({ lang, pathname }: { lang: Lang; pathname?: string }) {
  const current = pathname ?? (lang === "gu" ? "/gu" : "/");
  const item = (target: Lang, label: string) => {
    const on = lang === target;
    return (
      <Link
        href={pathFor(current, target)}
        hrefLang={target}
        aria-current={on ? "true" : undefined}
        className={
          "flex min-h-10 items-center px-3 text-[13px] font-semibold " +
          (on ? "bg-navy text-white" : "bg-white text-navy")
        }
      >
        {label}
      </Link>
    );
  };
  return (
    <div className="flex overflow-hidden rounded-full border border-gold/60 bg-white shadow-sm" aria-label="Language">
      {item("en", "EN")}
      {item("gu", "ગુજરાતી")}
    </div>
  );
}

/** Reads the current address (needs a Suspense boundary). */
export function LangToggleWithPath({ lang }: { lang: Lang }) {
  return <LangToggle lang={lang} pathname={usePathname()} />;
}
