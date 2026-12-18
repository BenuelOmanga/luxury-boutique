"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { saveProduct } from "@/app/actions/admin";
import { PRODUCT_IMAGES_BUCKET, publicImageUrl } from "@/lib/env";
import { resizeForUpload } from "@/lib/image-resize";
import { stockBadge } from "@/lib/stock";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import type { Product } from "@/lib/types";
import { CATEGORIES, DEPARTMENTS, type Department } from "@/lib/catalog";
import { LIMITS } from "@/lib/validation";

type SizeRow = { key: string; label: string; stock: string };
type Photo = { path: string; saved: boolean };

const QUICK_SIZES = [
  { name: "Letters", sizes: ["XS", "S", "M", "L", "XL"] },
  { name: "UK numbers", sizes: ["6", "8", "10", "12", "14", "16"] },
  { name: "One size", sizes: ["One Size"] },
];

const input =
  "mt-2 w-full rounded-lg border border-ink/20 bg-white px-4 py-4 text-lg outline-none focus:border-ink";

function newKey() {
  return crypto.randomUUID();
}

export function ProductForm({ product }: { product?: Product }) {
  const isNew = !product;
  // New products get their id now, so photos can be uploaded into their folder.
  const [id] = useState(() => product?.id ?? crypto.randomUUID());
  const [name, setName] = useState(product?.name ?? "");
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price_kes) : "");
  const [department, setDepartment] = useState<Department>(product?.department ?? "women");
  const [category, setCategory] = useState(product?.category ?? CATEGORIES.women[0]);
  const [visible, setVisible] = useState(product ? product.status === "active" : true);
  const [sizes, setSizes] = useState<SizeRow[]>(
    product?.product_sizes.map((s) => ({ key: newKey(), label: s.label, stock: String(s.stock) })) ?? [],
  );
  const [photos, setPhotos] = useState<Photo[]>(
    product?.product_images.map((i) => ({ path: i.path, saved: true })) ?? [],
  );
  const [uploading, setUploading] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, startSaving] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);

  async function addPhotos(files: FileList | null) {
    if (!files || files.length === 0) return;
    const room = LIMITS.maxImages - photos.length;
    const chosen = Array.from(files).slice(0, Math.max(0, room));
    if (chosen.length < files.length) {
      setErrors([`You can add up to ${LIMITS.maxImages} photos per product.`]);
    }
    const supabase = createBrowserSupabase();
    setUploading((n) => n + chosen.length);
    for (const file of chosen) {
      try {
        if (!file.type.startsWith("image/")) throw new Error("not an image");
        const blob = await resizeForUpload(file);
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        const path = `${id}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from(PRODUCT_IMAGES_BUCKET)
          .upload(path, blob, { contentType: blob.type, upsert: false });
        if (error) throw error;
        setPhotos((prev) => [...prev, { path, saved: false }]);
      } catch {
        setErrors((prev) => [...prev, `"${file.name}" couldn't be uploaded. Please try another photo.`]);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  }

  async function removePhoto(photo: Photo) {
    setPhotos((prev) => prev.filter((p) => p.path !== photo.path));
    // A photo that was never saved can be deleted straight away.
    // Saved photos are deleted only when the owner taps Save.
    if (!photo.saved) {
      await createBrowserSupabase().storage.from(PRODUCT_IMAGES_BUCKET).remove([photo.path]);
    }
  }

  function movePhoto(index: number, step: -1 | 1) {
    setPhotos((prev) => {
      const next = [...prev];
      const target = index + step;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function addSizes(labels: string[]) {
    setSizes((prev) => {
      const have = new Set(prev.map((s) => s.label.trim().toLowerCase()));
      const extra = labels
        .filter((l) => !have.has(l.toLowerCase()))
        .map((label) => ({ key: newKey(), label, stock: "0" }));
      return [...prev, ...extra];
    });
  }

  function save() {
    setErrors([]);
    startSaving(async () => {
      const result = await saveProduct({
        id,
        name,
        brand,
        description,
        priceKes: price.replace(/[,\s]/g, ""),
        status: visible ? "active" : "hidden",
        department,
        category,
        sizes: sizes.map((s) => ({ label: s.label, stock: s.stock })),
        images: photos.map((p) => p.path),
      });
      // On success the page moves to the product list, so we only get here on a problem.
      if (result && !result.ok) {
        setErrors(result.errors);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-10"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">{isNew ? "Add a product" : "Edit product"}</h1>
        <Link href="/admin" className="text-lg underline underline-offset-4">
          Cancel
        </Link>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="rounded-lg bg-wine/10 p-4 text-lg text-wine">
          <p className="font-medium">Please check these:</p>
          <ul className="mt-2 list-disc pl-6">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Photos */}
      <section>
        <h2 className="text-2xl font-medium">1. Photos</h2>
        <p className="mt-1 text-stone">The first photo is the cover shoppers see first.</p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo, i) => (
            <div key={photo.path} className="rounded-xl border border-ink/10 p-2">
              <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-sand">
                <Image src={publicImageUrl(photo.path)} alt="" fill sizes="200px" className="object-cover" />
                {i === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-ink px-2 py-1 text-xs text-ivory">
                    Cover
                  </span>
                )}
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1">
                <button type="button" onClick={() => movePhoto(i, -1)} disabled={i === 0}
                  aria-label="Move photo left" className="rounded-md border border-ink/15 py-2 disabled:opacity-30">
                  ←
                </button>
                <button type="button" onClick={() => removePhoto(photo)}
                  aria-label="Remove photo" className="rounded-md border border-wine/30 py-2 text-wine">
                  ✕
                </button>
                <button type="button" onClick={() => movePhoto(i, 1)} disabled={i === photos.length - 1}
                  aria-label="Move photo right" className="rounded-md border border-ink/15 py-2 disabled:opacity-30">
                  →
                </button>
              </div>
            </div>
          ))}
          {Array.from({ length: uploading }, (_, i) => (
            <div key={`up-${i}`} className="flex aspect-[3/4] items-center justify-center rounded-xl bg-sand text-stone">
              Uploading…
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => cameraInput.current?.click()}
            className="rounded-lg border border-ink/20 px-5 py-4 text-lg">
            📷 Take a photo
          </button>
          <button type="button" onClick={() => fileInput.current?.click()}
            className="rounded-lg border border-ink/20 px-5 py-4 text-lg">
            🖼️ Choose from gallery
          </button>
        </div>
        <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden
          onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
        <input ref={fileInput} type="file" accept="image/*" multiple hidden
          onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
      </section>

      {/* Details */}
      <section className="space-y-5">
        <h2 className="text-2xl font-medium">2. Details</h2>
        <div>
          <span className="text-lg">Who is it for?</span>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {DEPARTMENTS.map((d) => (
              <button key={d.id} type="button" aria-pressed={department === d.id}
                onClick={() => {
                  setDepartment(d.id);
                  if (!CATEGORIES[d.id].includes(category)) setCategory(CATEGORIES[d.id][0]);
                }}
                className={`rounded-xl border-2 py-4 text-lg ${department === d.id ? "border-ink" : "border-ink/10"}`}>
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <label className="block">
          <span className="text-lg">Category</span>
          <select className={input} value={category} onChange={(e) => setCategory(e.target.value)}>
            {[...new Set([...CATEGORIES[department], category])].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-lg">Brand</span>
          <input className={input} value={brand} onChange={(e) => setBrand(e.target.value)}
            maxLength={LIMITS.brand} placeholder="e.g. Valentino" required />
        </label>
        <label className="block">
          <span className="text-lg">Product name</span>
          <input className={input} value={name} onChange={(e) => setName(e.target.value)}
            maxLength={LIMITS.name} placeholder="e.g. Silk evening gown" required />
        </label>
        <label className="block">
          <span className="text-lg">Price in shillings (KSh)</span>
          <input className={input} value={price} onChange={(e) => setPrice(e.target.value)}
            inputMode="numeric" placeholder="e.g. 18500" required />
        </label>
        <label className="block">
          <span className="text-lg">Description</span>
          <textarea className={`${input} min-h-36`} value={description}
            onChange={(e) => setDescription(e.target.value)} maxLength={LIMITS.description}
            placeholder="Fabric, fit, how it feels to wear…" />
        </label>
      </section>

      {/* Sizes & stock */}
      <section>
        <h2 className="text-2xl font-medium">3. Sizes and how many you have</h2>
        <p className="mt-1 text-stone">Tap a set to add it, then type how many pieces of each size you have.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_SIZES.map((q) => (
            <button key={q.name} type="button" onClick={() => addSizes(q.sizes)}
              className="rounded-full border border-ink/20 px-4 py-2">
              + {q.name}
            </button>
          ))}
          <button type="button" onClick={() => setSizes((p) => [...p, { key: newKey(), label: "", stock: "0" }])}
            className="rounded-full border border-ink/20 px-4 py-2">
            + Other size
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {sizes.map((s, i) => {
            const n = Number(s.stock);
            const badge = Number.isInteger(n) && n >= 0 ? stockBadge(n) : null;
            return (
              <div key={s.key} className="flex items-end gap-3 rounded-xl border border-ink/10 p-3">
                <label className="flex-1">
                  <span className="text-sm text-stone">Size</span>
                  <input className={input} value={s.label} maxLength={LIMITS.sizeLabel}
                    onChange={(e) => setSizes((p) => p.map((r, j) => (j === i ? { ...r, label: e.target.value } : r)))} />
                </label>
                <label className="w-28">
                  <span className="text-sm text-stone">How many</span>
                  <input className={input} value={s.stock} inputMode="numeric"
                    onChange={(e) => setSizes((p) => p.map((r, j) => (j === i ? { ...r, stock: e.target.value } : r)))} />
                </label>
                <button type="button" aria-label={`Remove size ${s.label}`}
                  onClick={() => setSizes((p) => p.filter((_, j) => j !== i))}
                  className="mb-1 rounded-lg border border-wine/30 px-4 py-4 text-wine">
                  ✕
                </button>
                {badge && <span className="sr-only">{badge.label}</span>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Visibility */}
      <section>
        <h2 className="text-2xl font-medium">4. Show in the shop?</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => setVisible(true)} aria-pressed={visible}
            className={`rounded-xl border-2 p-4 text-left text-lg ${visible ? "border-ink" : "border-ink/10"}`}>
            <strong>Yes, show it</strong>
            <span className="block text-base text-stone">Shoppers can see and buy it.</span>
          </button>
          <button type="button" onClick={() => setVisible(false)} aria-pressed={!visible}
            className={`rounded-xl border-2 p-4 text-left text-lg ${!visible ? "border-ink" : "border-ink/10"}`}>
            <strong>Not yet, keep it hidden</strong>
            <span className="block text-base text-stone">Only you can see it.</span>
          </button>
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 border-t border-ink/10 bg-white/95 px-4 py-4 backdrop-blur">
        <button type="submit" disabled={saving || uploading > 0}
          className="w-full rounded-lg bg-ink py-5 text-xl text-ivory disabled:opacity-60">
          {uploading > 0 ? "Waiting for photos…" : saving ? "Saving…" : "Save product"}
        </button>
      </div>
    </form>
  );
}
