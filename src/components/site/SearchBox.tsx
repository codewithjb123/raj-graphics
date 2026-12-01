"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { href, t, type Lang } from "@/lib/i18n";
import { SearchIcon } from "./Icons";

export function SearchBox({ lang, initial = "" }: { lang: Lang; initial?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const text = q.trim();
        if (text) router.push(href(lang, `/search?q=${encodeURIComponent(text)}`));
      }}
      className="flex flex-col gap-1.5"
    >
      <label htmlFor="site-search" className="sr-only">
        {t(lang, "search")}
      </label>
      <div className="flex h-14 items-center gap-2 rounded-full bg-white pl-5 pr-1.5 shadow-lg shadow-navy/10 ring-1 ring-gold/40 focus-within:ring-2 focus-within:ring-gold">
        <span className="text-gold-dark">
          <SearchIcon />
        </span>
        <input
          id="site-search"
          type="search"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t(lang, "searchPlaceholder")}
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none"
        />
        <button type="submit" className="h-11 rounded-full bg-navy px-5 text-sm font-bold text-white">
          {t(lang, "searchButton")}
        </button>
      </div>
    </form>
  );
}
