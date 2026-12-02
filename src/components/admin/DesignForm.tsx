"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { photoUrl } from "@/lib/supabase/env";
import { compressImage, loadWatermarkLogo } from "@/lib/image";
import { MAX_PDF_PAGES, pdfToWatermarkedPages } from "@/lib/pdf-pages";
import { deleteDesign, friendlyError } from "@/lib/admin-data";
import { refreshCatalog } from "@/app/actions";
import { normalizeCode } from "@/lib/slug";
import { finalPrice, formatRupees } from "@/lib/pricing";
import { RANGES, RANGE_LABEL, type Category, type DesignRange, type DesignWithPhotos } from "@/lib/types";

const MAX_PHOTOS = 6;
const MAX_PDF_SIZE_MB = 40;


type Photo =
  | { key: string; kind: "existing"; id: number; path: string; preview: string }
  | { key: string; kind: "new"; blob: Blob; preview: string };

interface Fields {
  code: string;
  name: string;
  categoryId: string; // "" = uncategorised
  range: DesignRange;
  price: string;
  offerPercent: string;
  offerEnds: string;
  minQty: string;
  impressions: string; // "" = not set
  size: string;
  paper: string;
  readyInDays: string;
  isPopular: boolean;
  isTrending: boolean;
  isVisible: boolean;
}

const EMPTY: Fields = {
  code: "",
  name: "",
  categoryId: "",
  range: "medium",
  price: "",
  offerPercent: "",
  offerEnds: "",
  minQty: "100",
  impressions: "",
  size: "",
  paper: "",
  readyInDays: "",
  isPopular: false,
  isTrending: false,
  isVisible: true,
};

const inputCls = "h-11 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-base font-normal text-ink";
const labelCls = "flex flex-col gap-1 text-sm font-semibold";

export function DesignForm({ id }: { id?: number }) {
  const router = useRouter();
  const isEdit = id !== undefined;
  const fileInput = useRef<HTMLInputElement>(null);
  const pdfInput = useRef<HTMLInputElement>(null);
  // If saving a new design fails half-way, the retry updates it instead of inserting twice
  const createdId = useRef<number | undefined>(undefined);

  const [fields, setFields] = useState<Fields>(EMPTY);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [removed, setRemoved] = useState<{ id: number; path: string }[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [preparing, setPreparing] = useState(false);
  const [progress, setProgress] = useState("");
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  // PDF Kankotri: pages are pictures with the watermark, price is per PDF
  const isPdfCategory = categories.find((c) => String(c.id) === fields.categoryId)?.is_pdf ?? false;
  const maxPictures = isPdfCategory ? MAX_PDF_PAGES : MAX_PHOTOS;

  const set = <K extends keyof Fields>(key: K, value: Fields[K]) => setFields((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    createClient()
      .from("categories")
      .select("*")
      .order("sort_order")
      .then(({ data }) => setCategories((data as Category[]) ?? []));
  }, []);

  // Edit mode: load the design and its photos
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    createClient()
      .from("designs")
      .select("*, design_photos(id, design_id, path, position)")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return;
        setLoading(false);
        if (error || !data) {
          setError(error ? friendlyError(error) : "Design not found.");
          return;
        }
        const d = data as DesignWithPhotos;
        setFields({
          code: d.code,
          name: d.name,
          categoryId: d.category_id ? String(d.category_id) : "",
          range: d.range,
          price: String(Number(d.price)),
          offerPercent: d.offer_percent ? String(d.offer_percent) : "",
          offerEnds: d.offer_ends ?? "",
          minQty: String(d.min_qty),
          impressions: d.impressions ? String(d.impressions) : "",
          size: d.size,
          paper: d.paper,
          readyInDays: d.ready_in_days ? String(d.ready_in_days) : "",
          isPopular: d.is_popular,
          isTrending: d.is_trending,
          isVisible: d.is_visible,
        });
        setPhotos(
          [...d.design_photos]
            .sort((a, b) => a.position - b.position)
            .map((p) => ({ key: `e${p.id}`, kind: "existing", id: p.id, path: p.path, preview: photoUrl(p.path) })),
        );
        setRemoved([]);
      });
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = maxPictures - photos.length;
    const list = Array.from(files).slice(0, room);
    if (files.length > room) window.alert(`Only ${maxPictures} pictures per design. Extra pictures were skipped.`);
    setPreparing(true);
    setError("");
    try {
      const watermark = isPdfCategory ? await loadWatermarkLogo() : null;
      const added: Photo[] = [];
      for (const file of list) {
        const blob = await compressImage(file, { watermark });
        added.push({ key: crypto.randomUUID(), kind: "new", blob, preview: URL.createObjectURL(blob) });
      }
      setPhotos((p) => [...p, ...added]);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setPreparing(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  /** PDF Kankotri: every page becomes a watermarked picture. The PDF itself is not uploaded. */
  async function addPdf(files: FileList | null) {
    const file = files?.[0];
    if (pdfInput.current) pdfInput.current.value = "";
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file.");
      return;
    }
    if (file.size > MAX_PDF_SIZE_MB * 1024 * 1024) {
      setError(`This PDF is too big (over ${MAX_PDF_SIZE_MB} MB) for the browser to open quickly. Please save a smaller copy.`);
      return;
    }
    const room = maxPictures - photos.length;
    if (room <= 0) {
      setError(`This design already has ${maxPictures} pages. Remove some first.`);
      return;
    }
    setPreparing(true);
    setError("");
    try {
      const logo = await loadWatermarkLogo();
      const { pages, totalPages } = await pdfToWatermarkedPages(
        file,
        logo,
        (done, total) => setProgress(`Adding watermark… page ${Math.min(done + 1, total)} of ${total}`),
        room,
      );
      const added: Photo[] = pages.map((blob) => ({
        key: crypto.randomUUID(),
        kind: "new",
        blob,
        preview: URL.createObjectURL(blob),
      }));
      setPhotos((p) => [...p, ...added]);
      if (totalPages > pages.length) {
        window.alert(`This PDF has ${totalPages} pages. Only the first ${pages.length} were added (max ${maxPictures} per design).`);
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setPreparing(false);
      setProgress("");
    }
  }

  function removePhoto(index: number) {
    const p = photos[index];
    if (p.kind === "existing") setRemoved((r) => [...r, { id: p.id, path: p.path }]);
    else URL.revokeObjectURL(p.preview);
    setPhotos((list) => list.filter((_, i) => i !== index));
  }

  function movePhoto(index: number, to: number) {
    setPhotos((list) => {
      const next = [...list];
      const [item] = next.splice(index, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  function reset() {
    photos.forEach((p) => p.kind === "new" && URL.revokeObjectURL(p.preview));
    setFields(EMPTY);
    setPhotos([]);
    setRemoved([]);
    setError("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const code = normalizeCode(fields.code);
    const price = Number(fields.price);
    const offer = fields.offerPercent ? Number(fields.offerPercent) : null;
    const minQty = isPdfCategory ? 1 : Number(fields.minQty);
    if (!code) return setError("Please enter a design code.");
    if (!fields.price || !(price >= 0)) return setError(isPdfCategory ? "Please enter the price per PDF." : "Please enter the price per card.");
    if (offer !== null && !(offer >= 1 && offer <= 90)) return setError("Offer % must be between 1 and 90.");
    if (!(minQty >= 1)) return setError("Minimum quantity must be at least 1.");
    const impressions = !isPdfCategory && fields.impressions.trim() ? Number(fields.impressions) : null;
    if (impressions !== null && !(Number.isInteger(impressions) && impressions >= 1 && impressions <= 20))
      return setError("Impression must be a whole number from 1 to 20 (e.g. 2, 3, 4).");
    if (photos.length === 0 && !window.confirm(isPdfCategory ? "This PDF design has no pages yet. Save anyway?" : "This design has no photos. Save anyway?")) return;

    const row = {
      code,
      name: fields.name.trim(),
      category_id: fields.categoryId ? Number(fields.categoryId) : null,
      range: fields.range,
      price,
      offer_percent: offer,
      offer_ends: offer && fields.offerEnds ? fields.offerEnds : null,
      min_qty: Math.round(minQty),
      impressions,
      size: fields.size.trim(),
      paper: fields.paper.trim(),
      ready_in_days: fields.readyInDays ? Math.round(Number(fields.readyInDays)) : null,
      is_popular: fields.isPopular,
      is_trending: fields.isTrending,
      is_visible: fields.isVisible,
    };

    const supabase = createClient();
    try {
      // 1. Save the design details
      setSaving("Saving details…");
      let designId = id ?? createdId.current;
      if (designId !== undefined) {
        const { error } = await supabase.from("designs").update(row).eq("id", designId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("designs").insert(row).select("id").single();
        if (error) throw error;
        designId = data.id as number;
        createdId.current = designId;
      }

      // 2. Remove photos that were deleted
      if (removed.length) {
        setSaving("Removing old photos…");
        const { error } = await supabase.from("design_photos").delete().in("id", removed.map((r) => r.id));
        if (error) throw error;
        await supabase.storage.from("designs").remove(removed.map((r) => r.path));
        setRemoved([]);
      }

      // 3. Upload new photos and save the photo order (first = main photo)
      let done = 0;
      const newCount = photos.filter((p) => p.kind === "new").length;
      for (const [position, p] of photos.entries()) {
        if (p.kind === "existing") {
          const { error } = await supabase.from("design_photos").update({ position }).eq("id", p.id);
          if (error) throw error;
        } else {
          setSaving(`Uploading photo ${++done} of ${newCount}…`);
          const path = `${designId}/${crypto.randomUUID()}.webp`;
          const up = await supabase.storage.from("designs").upload(path, p.blob, { contentType: "image/webp" });
          if (up.error) throw up.error;
          const { data: photoRow, error } = await supabase
            .from("design_photos")
            .insert({ design_id: designId, path, position })
            .select("id")
            .single();
          if (error) throw error;
          // Remember it as uploaded, so a retry doesn't upload it again
          const saved: Photo = { key: p.key, kind: "existing", id: photoRow.id as number, path, preview: p.preview };
          setPhotos((list) => list.map((x) => (x.key === p.key ? saved : x)));
        }
      }

      setSaving("");
      await refreshCatalog().catch(() => {});
      if (!isEdit) {
        createdId.current = undefined;
        reset();
      }
      router.push("/admin");
    } catch (err) {
      setSaving("");
      setError(friendlyError(err));
    }
  }

  async function onDelete() {
    if (!isEdit) return;
    if (!window.confirm(`Delete design ${fields.code} and all its photos? This cannot be undone.`)) return;
    try {
      await deleteDesign(id);
      await refreshCatalog().catch(() => {});
      router.push("/admin");
    } catch (err) {
      setError(friendlyError(err));
    }
  }

  if (loading) return <p className="text-muted">Loading design…</p>;

  const previewPrice =
    fields.price && Number(fields.price) >= 0
      ? finalPrice({
          price: Number(fields.price),
          offer_percent: fields.offerPercent ? Number(fields.offerPercent) : null,
          offer_ends: fields.offerEnds || null,
        })
      : null;

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{isEdit ? `Edit ${fields.code}` : "New design"}</h1>

      <label className={labelCls}>
        Category (choose first)
        <select value={fields.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={inputCls}>
          <option value="">Uncategorised</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_en}
              {c.is_pdf ? " (PDF)" : ""}
            </option>
          ))}
        </select>
      </label>

      {/* Photos / PDF pages */}
      <section className="flex flex-col gap-2">
        {isPdfCategory && (
          <div className="flex flex-col gap-2 rounded-xl border border-accent bg-[#e8f6fc] p-3 text-sm">
            <b>PDF Kankotri</b>
            <span>
              Upload the PDF: every page becomes a picture with your logo watermark across the whole page. Your original
              PDF is <b>not</b> uploaded – keep it on your computer to send to the customer.
            </span>
            <button
              type="button"
              onClick={() => pdfInput.current?.click()}
              disabled={preparing || photos.length >= maxPictures}
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand font-bold text-white disabled:opacity-60"
            >
              {preparing && progress ? (
                <>
                  <span className="rg-spinner" aria-hidden="true" /> {progress}
                </>
              ) : (
                "Upload PDF"
              )}
            </button>
            <input ref={pdfInput} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => addPdf(e.target.files)} />
          </div>
        )}
        <span className="text-sm font-semibold">
          {isPdfCategory ? "Pages" : "Photos"} ({photos.length}/{maxPictures}) – the first one is the main picture
        </span>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {photos.map((p, i) => (
            <div
              key={p.key}
              className={"relative aspect-square overflow-hidden rounded-lg bg-tile " + (i === 0 ? "ring-2 ring-brand" : "")}
            >
              <Image src={p.preview} alt={`Photo ${i + 1}`} fill sizes="200px" className="object-cover" />
              {i === 0 && (
                <span className="absolute left-1 top-1 rounded bg-brand px-1.5 text-[11px] font-bold text-white">Main</span>
              )}
              <button
                type="button"
                onClick={() => removePhoto(i)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-ink/75 text-white"
              >
                ✕
              </button>
              <div className="absolute inset-x-1 bottom-1 flex justify-between">
                <button
                  type="button"
                  disabled={i === 0}
                  onClick={() => movePhoto(i, i - 1)}
                  aria-label={`Move photo ${i + 1} left`}
                  className="h-8 w-8 rounded-full bg-white/90 text-brand disabled:opacity-0"
                >
                  ←
                </button>
                {i !== 0 && (
                  <button
                    type="button"
                    onClick={() => movePhoto(i, 0)}
                    className="h-8 rounded-full bg-white/90 px-2 text-[11px] font-bold text-brand"
                  >
                    Make main
                  </button>
                )}
                <button
                  type="button"
                  disabled={i === photos.length - 1}
                  onClick={() => movePhoto(i, i + 1)}
                  aria-label={`Move photo ${i + 1} right`}
                  className="h-8 w-8 rounded-full bg-white/90 text-brand disabled:opacity-0"
                >
                  →
                </button>
              </div>
            </div>
          ))}
          {photos.length < maxPictures && (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={preparing}
              className="flex aspect-square flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#8fa6c0] bg-white text-brand disabled:opacity-60"
            >
              <span className="text-3xl leading-none">+</span>
              <span className="mt-1 text-xs font-semibold">
                {preparing ? "Preparing…" : isPdfCategory ? "Add pictures" : "Add photos"}
              </span>
            </button>
          )}
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => addFiles(e.target.files)}
        />
        <span className="text-xs text-muted">
          {isPdfCategory
            ? "Pictures added here also get the watermark. They are made smaller automatically before upload."
            : "Photos are made smaller automatically before upload."}
        </span>
      </section>

      {/* Details */}
      <section className="grid grid-cols-2 gap-3">
        <label className={labelCls}>
          Design code *
          <input value={fields.code} onChange={(e) => set("code", e.target.value)} placeholder="RG-1045" required className={inputCls} />
        </label>
        <label className={labelCls}>
          Name (optional)
          <input value={fields.name} onChange={(e) => set("name", e.target.value)} placeholder="Royal Box Kankotri" className={inputCls} />
        </label>
        <fieldset className="col-span-2 flex flex-col gap-1 sm:col-span-1">
          <legend className="mb-1 text-sm font-semibold">Range</legend>
          <div className="grid grid-cols-3 gap-1.5">
            {RANGES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => set("range", r)}
                aria-pressed={fields.range === r}
                className={
                  "h-11 rounded-lg border text-sm font-bold " +
                  (fields.range === r ? "border-brand bg-brand text-white" : "border-line bg-white text-brand")
                }
              >
                {RANGE_LABEL[r]}
              </button>
            ))}
          </div>
        </fieldset>
        <label className={labelCls}>
          {isPdfCategory ? "Price per PDF (₹) *" : "Price per card (₹) *"}
          <input value={fields.price} onChange={(e) => set("price", e.target.value)} inputMode="decimal" placeholder="45" required className={inputCls} />
        </label>
        {!isPdfCategory && (
          <label className={labelCls}>
            Min quantity *
            <input value={fields.minQty} onChange={(e) => set("minQty", e.target.value)} inputMode="numeric" required className={inputCls} />
          </label>
        )}
        {!isPdfCategory && (
          <label className={labelCls}>
            Impression (optional)
            <input
              value={fields.impressions}
              onChange={(e) => set("impressions", e.target.value)}
              inputMode="numeric"
              placeholder="e.g. 3"
              className={inputCls}
            />
          </label>
        )}
        <label className={labelCls}>
          Offer % (optional)
          <input value={fields.offerPercent} onChange={(e) => set("offerPercent", e.target.value)} inputMode="numeric" placeholder="15" className={inputCls} />
        </label>
        <label className={labelCls}>
          Offer ends (optional)
          <input type="date" value={fields.offerEnds} onChange={(e) => set("offerEnds", e.target.value)} className={inputCls} />
        </label>
        {previewPrice !== null && (
          <p className="col-span-2 rounded-lg bg-[#e8f6fc] px-3 py-2 text-sm">
            Customers will see: <b className="text-brand">{formatRupees(previewPrice)} {isPdfCategory ? "per PDF" : "per card"}</b>
            {fields.offerPercent && previewPrice !== Math.round(Number(fields.price)) && (
              <span className="text-muted"> (was {formatRupees(Math.round(Number(fields.price)))})</span>
            )}
          </p>
        )}
        {!isPdfCategory && (
          <>
            <label className={labelCls}>
              Size (optional)
              <input value={fields.size} onChange={(e) => set("size", e.target.value)} placeholder='7" × 10"' className={inputCls} />
            </label>
            <label className={labelCls}>
              Paper (optional)
              <input value={fields.paper} onChange={(e) => set("paper", e.target.value)} placeholder="Art paper 300 GSM" className={inputCls} />
            </label>
          </>
        )}
        <label className={labelCls}>
          Ready in (days)
          <input value={fields.readyInDays} onChange={(e) => set("readyInDays", e.target.value)} inputMode="numeric" placeholder="5" className={inputCls} />
        </label>
      </section>

      <section className="flex flex-wrap gap-x-5 gap-y-1">
        {(
          [
            ["isPopular", "Most popular"],
            ["isTrending", "Trending"],
            ["isVisible", "Show on website"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex min-h-11 items-center gap-2 text-base">
            <input type="checkbox" checked={fields[key]} onChange={(e) => set(key, e.target.checked)} className="h-5 w-5 accent-brand" />
            {label}
          </label>
        ))}
      </section>

      {error && <p className="rounded-lg border border-offer/30 bg-white p-3 text-sm text-offer">{error}</p>}

      <button type="submit" disabled={!!saving || preparing} className="h-12 rounded-xl bg-brand text-lg font-bold text-white disabled:opacity-60">
        {saving || "Save design"}
      </button>
      {isEdit && (
        <button type="button" onClick={onDelete} className="h-11 rounded-xl border border-offer font-semibold text-offer">
          Delete this design
        </button>
      )}
    </form>
  );
}

