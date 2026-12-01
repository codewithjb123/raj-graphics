"use client";

import { useMemo, useState } from "react";
import type { CardItem } from "@/lib/catalog";
import { t, type Lang } from "@/lib/i18n";
import { RANGES, type DesignRange } from "@/lib/types";
import { CardGrid, DesignCard } from "./DesignCard";

const PAGE = 24;

/**
 * A list of designs with Budget / Medium / Heavy filter buttons and a
 * "Show more" button, so long categories open quickly on a phone.
 */
export function CatalogGrid({
  items,
  lang,
  rangeFilter = true,
  showEnds = false,
}: {
  items: CardItem[];
  lang: Lang;
  rangeFilter?: boolean;
  showEnds?: boolean;
}) {
  const [range, setRange] = useState<DesignRange | "all">("all");
  const [shown, setShown] = useState(PAGE);

  const filtered = useMemo(() => (range === "all" ? items : items.filter((i) => i.range === range)), [items, range]);
  const visible = filtered.slice(0, shown);

  if (items.length === 0) {
    return <p className="rounded-2xl border border-line bg-white p-6 text-center text-muted">{t(lang, "noDesigns")}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {rangeFilter && (
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={t(lang, "shopByRange")}>
          {(["all", ...RANGES] as const).map((r) => {
            const on = range === r;
            const count = r === "all" ? items.length : items.filter((i) => i.range === r).length;
            return (
              <button
                key={r}
                onClick={() => {
                  setRange(r);
                  setShown(PAGE);
                }}
                aria-pressed={on}
                className={
                  "min-h-11 flex-none rounded-full border px-4 text-[15px] font-semibold " +
                  (on ? "border-brand bg-brand text-white" : "border-brand bg-white text-brand")
                }
              >
                {t(lang, r)} <span className="opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-6 text-center text-muted">{t(lang, "noDesigns")}</p>
      ) : (
        <CardGrid>
          {visible.map((item) => (
            <DesignCard key={item.code} item={item} lang={lang} showEnds={showEnds} />
          ))}
        </CardGrid>
      )}

      {filtered.length > shown && (
        <div className="flex flex-col items-center gap-1">
          <span className="text-sm text-muted">
            {t(lang, "showing")} {visible.length} {t(lang, "of")} {filtered.length}
          </span>
          <button
            onClick={() => setShown((n) => n + PAGE)}
            className="min-h-12 rounded-full border border-brand bg-white px-6 font-bold text-brand"
          >
            {t(lang, "loadMore")}
          </button>
        </div>
      )}
    </div>
  );
}
