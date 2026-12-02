"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/admin-data";
import { refreshCatalog } from "@/app/actions";
import { slugify } from "@/lib/slug";
import type { Category } from "@/lib/types";

type Row = Category & { designs: { count: number }[] };

const inputCls = "h-11 min-w-0 rounded-lg border border-line bg-white px-3 text-base";

export function CategoryManager() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [nameEn, setNameEn] = useState("");
  const [nameGu, setNameGu] = useState("");
  const [isPdf, setIsPdf] = useState(false);
  const [busy, setBusy] = useState(false);

  const [editId, setEditId] = useState<number | null>(null);
  const [editEn, setEditEn] = useState("");
  const [editGu, setEditGu] = useState("");
  const [editPdf, setEditPdf] = useState(false);

  useEffect(() => {
    let cancelled = false;
    createClient()
      .from("categories")
      .select("*, designs(count)")
      .order("sort_order")
      .order("id")
      .then(({ data, error }) => {
        if (cancelled) return;
        setLoading(false);
        if (error) setError(friendlyError(error));
        else {
          setError("");
          setRows((data as Row[]) ?? []);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const refresh = () => {
    setReload((n) => n + 1);
    refreshCatalog().catch(() => {}); // update the customer pages too
  };

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    const en = nameEn.trim();
    if (!en) return;
    setBusy(true);
    const supabase = createClient();
    const taken = new Set(rows.map((r) => r.slug));
    let slug = slugify(en);
    for (let i = 2; taken.has(slug); i++) slug = `${slugify(en)}-${i}`;
    const nextOrder = rows.reduce((m, r) => Math.max(m, r.sort_order), 0) + 1;
    const { error } = await supabase
      .from("categories")
      .insert({ slug, name_en: en, name_gu: nameGu.trim(), sort_order: nextOrder, is_pdf: isPdf });
    setBusy(false);
    if (error) {
      window.alert(friendlyError(error));
      return;
    }
    setNameEn("");
    setNameGu("");
    setIsPdf(false);
    refresh();
  }

  async function saveEdit(id: number) {
    const en = editEn.trim();
    if (!en) return;
    const { error } = await createClient()
      .from("categories")
      .update({ name_en: en, name_gu: editGu.trim(), is_pdf: editPdf })
      .eq("id", id);
    if (error) {
      window.alert(friendlyError(error));
      return;
    }
    setEditId(null);
    refresh();
  }

  async function remove(row: Row) {
    const count = row.designs[0]?.count ?? 0;
    const msg =
      count > 0
        ? `Delete "${row.name_en}"? Its ${count} design(s) will NOT be deleted – they move to "Uncategorised".`
        : `Delete "${row.name_en}"?`;
    if (!window.confirm(msg)) return;
    const { error } = await createClient().from("categories").delete().eq("id", row.id);
    if (error) window.alert(friendlyError(error));
    refresh();
  }

  async function move(index: number, dir: -1 | 1) {
    if (!rows[index + dir]) return;
    // Renumber everything so the order is always clean, then swap the two
    const order = rows.map((r) => r.id);
    [order[index], order[index + dir]] = [order[index + dir], order[index]];
    const supabase = createClient();
    const results = await Promise.all(
      order.map((id, i) => supabase.from("categories").update({ sort_order: i + 1 }).eq("id", id)),
    );
    const failed = results.find((r) => r.error);
    if (failed?.error) window.alert(friendlyError(failed.error));
    refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={addCategory} className="flex flex-col gap-2 rounded-xl border border-line bg-white p-3">
        <span className="text-sm font-bold">Add a new category</span>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs text-muted">
            Name in English
            <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="e.g. Haldi Card" required className={inputCls} />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted">
            Name in Gujarati (optional)
            <input value={nameGu} onChange={(e) => setNameGu(e.target.value)} placeholder="દા.ત. હલદી કાર્ડ" className={inputCls} />
          </label>
        </div>
        <PdfCheckbox checked={isPdf} onChange={setIsPdf} />
        <button type="submit" disabled={busy} className="h-11 rounded-lg bg-brand font-bold text-white disabled:opacity-60">
          {busy ? "Adding…" : "+ Add category"}
        </button>
      </form>

      {loading && <p className="text-muted">Loading…</p>}
      {error && <p className="rounded-lg border border-offer/30 bg-white p-3 text-sm text-offer">{error}</p>}

      <ul className="flex flex-col gap-2">
        {rows.map((r, i) => (
          <li key={r.id} className="rounded-xl border border-line bg-white p-2.5">
            {editId === r.id ? (
              <div className="flex flex-col gap-2">
                <input value={editEn} onChange={(e) => setEditEn(e.target.value)} aria-label="Name in English" className={inputCls} />
                <input value={editGu} onChange={(e) => setEditGu(e.target.value)} aria-label="Name in Gujarati" className={inputCls} />
                <PdfCheckbox checked={editPdf} onChange={setEditPdf} />
                <div className="flex gap-2">
                  <button onClick={() => saveEdit(r.id)} className="h-10 flex-1 rounded-lg bg-brand font-bold text-white">
                    Save
                  </button>
                  <button onClick={() => setEditId(null)} className="h-10 flex-1 rounded-lg border border-line font-semibold">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex flex-col">
                  <button
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label={`Move ${r.name_en} up`}
                    className="h-8 w-8 rounded text-brand disabled:opacity-25"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => move(i, 1)}
                    disabled={i === rows.length - 1}
                    aria-label={`Move ${r.name_en} down`}
                    className="h-8 w-8 rounded text-brand disabled:opacity-25"
                  >
                    ▼
                  </button>
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold">
                    {r.name_en}
                    {r.is_pdf && <span className="ml-2 rounded bg-[#fdecea] px-1.5 text-xs font-bold text-offer">PDF</span>}
                  </span>
                  <span className="text-sm text-muted">{r.name_gu || "—"}</span>
                </div>
                <span className="text-xs text-muted">{r.designs[0]?.count ?? 0} designs</span>
                <button
                  onClick={() => {
                    setEditId(r.id);
                    setEditEn(r.name_en);
                    setEditGu(r.name_gu);
                    setEditPdf(r.is_pdf);
                  }}
                  className="min-h-10 rounded-lg border border-brand px-3 text-sm font-semibold text-brand"
                >
                  Edit
                </button>
                <button
                  onClick={() => remove(r)}
                  aria-label={`Delete category ${r.name_en}`}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#fdecea]"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b3261e" strokeWidth="2" aria-hidden="true">
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </svg>
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">Use ▲ ▼ to change the order categories appear on the home page.</p>
    </div>
  );
}

function PdfCheckbox({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-start gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-brand" />
      <span>
        <b>PDF category</b> (digital invitations) – designs are uploaded as PDF, every page gets your logo watermark, price is per PDF
      </span>
    </label>
  );
}
