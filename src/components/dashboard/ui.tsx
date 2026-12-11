import Link from "next/link";
import { Lock, Play } from "lucide-react";
import { cn, publicUrl } from "@/lib/utils";
import { priceLabel } from "@/lib/content";
import type { Category } from "@/types/db";

export function AccessBadge({ item }: { item: { access_level: string; price_mode: string; price: number | null } }) {
  return item.access_level === "free"
    ? <span className="badge-green">Free for Members</span>
    : <span className="badge-orange">{priceLabel(item)}</span>;
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl sm:text-3xl">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-sm leading-6 text-navy/60">{children}</p>}
    </div>
  );
}

export function CategoryChips({ base, categories, active }: { base: string; categories: Category[]; active?: string }) {
  if (categories.length === 0) return null;
  const chip = (on: boolean) => cn("rounded-full px-4 py-2 text-sm font-semibold transition", on ? "bg-navy text-white" : "bg-white text-navy/70 ring-1 ring-navy/10 hover:ring-navy/30");
  return (
    <div className="mb-6 flex flex-wrap gap-2" role="navigation" aria-label="Kategori">
      <Link href={base} className={chip(!active)}>Semua</Link>
      {categories.map((c) => <Link key={c.id} href={`${base}?cat=${c.slug}`} className={chip(active === c.slug)}>{c.name}</Link>)}
    </div>
  );
}

export function Thumb({ src, locked, icon }: { src?: string | null; locked?: boolean; icon?: React.ReactNode }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-gradient-to-br from-navy to-navy-700">
      {src && /* eslint-disable-next-line @next/next/no-img-element */ <img src={publicUrl(src)} alt="" className="h-full w-full object-cover" loading="lazy" />}
      <div className="absolute inset-0 flex items-center justify-center bg-navy/20">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-navy shadow-soft">
          {locked ? <Lock size={18} /> : icon ?? <Play size={18} className="ml-0.5" />}
        </span>
      </div>
    </div>
  );
}

export function Empty({ children }: { children?: React.ReactNode }) {
  return (
    <div className="card border-dashed p-10 text-center">
      <p className="text-2xl">🚀</p>
      <p className="mt-2 font-bold text-navy">Akan datang, stay tuned!</p>
      <p className="mt-1 text-sm text-navy/55">{children ?? "Kandungan sedang disiapkan. Nantikan tidak lama lagi."}</p>
    </div>
  );
}

export function NotApproved() {
  return (
    <div className="card border-amber-300 bg-amber-50 p-6 text-sm text-amber-900">
      <b>Akaun anda sedang menunggu kelulusan.</b> Kandungan percuma untuk ahli akan dibuka selepas admin meluluskan keahlian anda.
    </div>
  );
}
