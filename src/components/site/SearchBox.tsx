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
      <label htmlFor="site-search" className="text-xs text-muted">
        {t(lang, "search")}
      </label>
      <div className="flex h-12 items-center gap-2 rounded-xl border border-line bg-white pl-3 pr-1 focus-within:border-brand">
        <span className="text-muted">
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
        <button type="submit" className="h-10 rounded-lg bg-brand px-4 text-sm font-bold text-white">
          {t(lang, "searchButton")}
        </button>
      </div>
    </form>
  );
}
