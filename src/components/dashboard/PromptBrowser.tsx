"use client";
import { useMemo, useState } from "react";
import { Lock, Search, X } from "lucide-react";
import { CopyButton } from "./CopyButton";
import { PurchaseBox, type PendingInfo } from "./PurchaseBox";
import type { PayInfo } from "@/lib/settings";
import { cn, publicUrl } from "@/lib/utils";
import { priceLabel } from "@/lib/content";
import type { Category, PromptRow } from "@/types/db";

export function PromptBrowser({ prompts, categories, pay, userId, pendingMap, approved }: {
  prompts: PromptRow[]; categories: Category[]; pay: PayInfo; userId: string;
  pendingMap: Record<string, PendingInfo>; approved: boolean;
}) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState<PromptRow | null>(null);
  const catName = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return prompts.filter((p) =>
      (cat === "all" || p.category_id === cat) &&
      (!t || `${p.title} ${p.description ?? ""} ${p.example ?? ""} ${p.prompt_text ?? ""}`.toLowerCase().includes(t)));
  }, [prompts, q, cat]);

  const chip = (on: boolean) => cn("rounded-full px-4 py-2 text-sm font-semibold transition", on ? "bg-navy text-white" : "bg-white text-navy/70 ring-1 ring-navy/10 hover:ring-navy/30");

  if (prompts.length === 0) return (
    <div className="card border-dashed p-10 text-center">
      <p className="text-2xl">🚀</p>
      <p className="mt-2 font-bold text-navy">Akan datang, stay tuned!</p>
      <p className="mt-1 text-sm text-navy/55">Bank Prompt sedang disiapkan. Nantikan tidak lama lagi.</p>
    </div>
  );

  return (
    <>
      <div className="relative mb-4">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/40" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari prompt…" aria-label="Cari prompt" className="input pl-11" />
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        <button className={chip(cat === "all")} onClick={() => setCat("all")}>Semua</button>
        {categories.map((c) => <button key={c.id} className={chip(cat === c.id)} onClick={() => setCat(c.id)}>{c.name}</button>)}
      </div>

      {list.length === 0 ? (
        <div className="card border-dashed p-10 text-center text-sm text-navy/55">Tiada prompt sepadan dengan carian anda.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <div key={p.id} className="card card-hover flex flex-col p-5">
              <div className="flex flex-wrap items-center gap-1.5">
                {p.category_id && <span className="badge">{catName.get(p.category_id)}</span>}
                {p.access_level === "premium" && <span className="badge-orange">{priceLabel(p)}</span>}
              </div>
              {p.example_image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={publicUrl(p.example_image)} alt={`Contoh hasil: ${p.title}`} className="mt-3 aspect-video w-full rounded-xl object-cover" loading="lazy" />
              )}
              <h3 className="mt-3 text-base">{p.title}</h3>
              {p.description && <p className="mt-1.5 line-clamp-3 text-sm text-navy/60">{p.description}</p>}
              <div className="mt-auto flex items-center gap-2 pt-5">
                <button className="btn-outline btn-sm" onClick={() => setOpen(p)}>{p.can_view ? "Lihat prompt" : <><Lock size={13} /> Terkunci</>}</button>
                {p.can_view && p.prompt_text && <CopyButton text={p.prompt_text} />}
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/60 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={() => setOpen(null)} role="dialog" aria-modal="true" aria-label={open.title}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-soft sm:rounded-3xl sm:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                {open.category_id && <span className="badge">{catName.get(open.category_id)}</span>}
                <h2 className="mt-2 text-xl">{open.title}</h2>
              </div>
              <button onClick={() => setOpen(null)} className="rounded-lg p-2 hover:bg-mist" aria-label="Tutup"><X size={20} /></button>
            </div>
            {open.description && <p className="mt-3 text-sm text-navy/70">{open.description}</p>}
            {open.example_image && (
              <div className="mt-4"><p className="text-xs font-bold uppercase tracking-wider text-navy/50">Contoh hasil</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={publicUrl(open.example_image)} alt={`Contoh hasil: ${open.title}`} className="mt-1 w-full rounded-xl" /></div>
            )}
            {open.example && (
              <div className="mt-4"><p className="text-xs font-bold uppercase tracking-wider text-navy/50">Contoh penggunaan</p>
                <p className="mt-1 whitespace-pre-line rounded-xl bg-sky-50 p-4 text-sm">{open.example}</p></div>
            )}
            <div className="mt-5">
              {open.can_view && open.prompt_text ? (
                <>
                  <div className="mb-2 flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-wider text-navy/50">Arahan prompt</p><CopyButton text={open.prompt_text} /></div>
                  <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-navy p-4 text-[13px] leading-6 text-white">{open.prompt_text}</pre>
                </>
              ) : open.access_level === "free" || !approved ? (
                <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Prompt ini dibuka selepas keahlian anda diluluskan oleh admin.</p>
              ) : (
                <PurchaseBox type="prompt" id={open.id} title={open.title} priceMode={open.price_mode} price={open.price}
                  pending={pendingMap[open.id]} pay={pay} userId={userId} />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
