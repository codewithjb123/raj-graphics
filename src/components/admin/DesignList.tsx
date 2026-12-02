"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { photoUrl } from "@/lib/supabase/env";
import { deleteDesign, friendlyError } from "@/lib/admin-data";
import { refreshCatalog } from "@/app/actions";
import { finalPrice, formatRupees, isOfferActive } from "@/lib/pricing";
import { RANGE_LABEL, type Category, type DesignWithPhotos } from "@/lib/types";
import { PendingLabel } from "./PendingLabel";

const PAGE_SIZE = 20;

type Row = DesignWithPhotos & { categories: { name_en: string; is_pdf: boolean } | null };

export function DesignList() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState(""); // search text after a short pause
  const [categoryId, setCategoryId] = useState<string>("all");
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Wait until the user stops typing before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search);
      setPage(0);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    createClient()
      .from("categories")
      .select("*")
      .order("sort_order")
      .then(({ data }) => setCategories((data as Category[]) ?? []));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    let req = supabase
      .from("designs")
      .select("*, categories(name_en, is_pdf), design_photos(id, design_id, path, position)", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

    const q = query.trim().replace(/[,()%]/g, "");
    if (q) req = req.or(`code.ilike.%${q}%,name.ilike.%${q}%`);
    if (categoryId === "none") req = req.is("category_id", null);
    else if (categoryId !== "all") req = req.eq("category_id", Number(categoryId));

    req.then(({ data, count, error }) => {
      if (cancelled) return;
      setLoading(false);
      if (error) {
        setError(friendlyError(error));
        return;
      }
      setError("");
      setRows((data as Row[]) ?? []);
      setTotal(count ?? 0);
    });
    return () => {
      cancelled = true;
    };
  }, [query, categoryId, page, reload]);

  async function onDelete(row: Row) {
    if (!window.confirm(`Delete design ${row.code} and all its photos? This cannot be undone.`)) return;
    try {
      await deleteDesign(row.id);
      await refreshCatalog().catch(() => {});
      setReload((n) => n + 1);
    } catch (err) {
      window.alert(friendlyError(err));
    }
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex flex-1 flex-col gap-1 text-xs text-muted">
          Search by code or name
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. RG-1045"
            className="h-11 rounded-lg border border-line bg-white px-3 text-base text-ink"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted sm:w-48">
          Category
          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(0);
            }}
            className="h-11 rounded-lg border border-line bg-white px-2 text-base text-ink"
          >
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name_en}
              </option>
            ))}
            <option value="none">Uncategorised</option>
          </select>
        </label>
      </div>

      <p className="text-sm text-muted">{loading ? "Loading…" : `${total} design${total === 1 ? "" : "s"}`}</p>
      {error && <p className="rounded-lg border border-offer/30 bg-white p-3 text-sm text-offer">{error}</p>}

      {!loading && !error && rows.length === 0 && (
        <div className="rounded-xl border border-line bg-white p-4 text-center">
          <p className="font-semibold">No designs found.</p>
          <Link href="/admin/designs/new" className="mt-2 inline-block font-semibold text-brand">
            + Add your first design
          </Link>
        </div>
      )}

      <ul className="flex flex-col gap-2">
        {rows.map((d) => {
          const main = [...d.design_photos].sort((a, b) => a.position - b.position)[0];
          const offer = isOfferActive(d);
          return (
            <li key={d.id} className="flex items-center gap-3 rounded-xl border border-line bg-white p-2.5">
              <div className="relative h-16 w-16 flex-none overflow-hidden rounded-lg bg-tile">
                {main ? (
                  <Image src={photoUrl(main.path)} alt="" fill sizes="64px" className="object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-[10px] text-muted">No photo</span>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="font-bold">
                  {d.code}
                  {!d.is_visible && <span className="ml-2 rounded bg-ink/10 px-1.5 text-xs font-semibold">Hidden</span>}
                  {d.is_popular && <span className="ml-1 rounded bg-tile px-1.5 text-xs font-semibold text-brand">Popular</span>}
                  {d.is_trending && <span className="ml-1 rounded bg-accent px-1.5 text-xs font-semibold text-ink">Trending</span>}
                </span>
                <span className="truncate text-xs text-muted">
                  {d.categories?.name_en ?? "Uncategorised"} · {RANGE_LABEL[d.range]}{d.categories?.is_pdf ? "" : ` · Min ${d.min_qty}`}{!d.categories?.is_pdf && d.impressions ? ` · ${d.impressions} imp.` : ""} · {d.design_photos.length} {d.categories?.is_pdf ? "page" : "photo"}
                  {d.design_photos.length === 1 ? "" : "s"}
                </span>
                <span className="text-sm font-bold text-brand">
                  {formatRupees(finalPrice(d))} / {d.categories?.is_pdf ? "PDF" : "card"}
                  {offer && (
                    <span className="ml-1 font-semibold text-offer">
                      ({d.offer_percent}% off, was {formatRupees(Math.round(Number(d.price)))})
                    </span>
                  )}
                </span>
              </div>
              <div className="flex flex-none flex-col gap-1.5">
                <Link
                  href={`/admin/designs/${d.id}`}
                  className="flex min-h-9 items-center justify-center rounded-lg border border-brand px-3 text-sm font-semibold text-brand"
                >
                  <PendingLabel>Edit</PendingLabel>
                </Link>
                <button
                  onClick={() => onDelete(d)}
                  className="min-h-9 rounded-lg border border-offer px-3 text-sm font-semibold text-offer"
                  aria-label={`Delete ${d.code}`}
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {pages > 1 && (
        <div className="flex items-center justify-between">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            className="min-h-11 rounded-lg border border-line bg-white px-4 font-semibold text-brand disabled:opacity-40"
          >
            ← Previous
          </button>
          <span className="text-sm text-muted">
            Page {page + 1} of {pages}
          </span>
          <button
            disabled={page + 1 >= pages}
            onClick={() => setPage((p) => p + 1)}
            className="min-h-11 rounded-lg border border-line bg-white px-4 font-semibold text-brand disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
