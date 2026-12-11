import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Download, Eye } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { signedUrl } from "@/lib/content";
import { publicUrl } from "@/lib/utils";
import { AccessPanel } from "@/components/dashboard/Access";
import { AccessBadge } from "@/components/dashboard/ui";
import type { EbookRow } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function EbookDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ read?: string }> }) {
  const { id } = await params;
  const { read } = await searchParams;
  const profile = await requireProfile(`/dashboard/ebooks/${id}`);
  const supabase = await createClient();
  const { data } = await supabase.from("v_ebooks").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const e = data as EbookRow;
  const [readUrl, dlUrl] = e.can_view && e.file_path
    ? await Promise.all([signedUrl(supabase, e.file_path), signedUrl(supabase, e.file_path, `${e.title}.pdf`)])
    : [null, null];
  const toc = (e.contents ?? "").split("\n").map((l) => l.trim()).filter(Boolean);

  return (
    <>
      <Link href="/dashboard/ebooks" className="text-sm font-semibold text-brand-dark hover:underline">← Semua eBook</Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-[280px_1fr]">
        <div>
          <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-gradient-to-br from-navy to-navy-700 shadow-soft">
            {e.cover_url
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={publicUrl(e.cover_url)} alt={`Cover ${e.title}`} className="h-full w-full object-cover" />
              : <div className="flex h-full items-center justify-center text-brand"><BookOpen size={56} /></div>}
          </div>
        </div>
        <div className="min-w-0">
          <AccessBadge item={e} />
          <h1 className="mt-3 text-2xl sm:text-3xl">{e.title}</h1>
          {e.synopsis && <p className="prose-cs mt-3 whitespace-pre-line">{e.synopsis}</p>}
          {toc.length > 0 && (
            <div className="mt-5">
              <h2 className="text-base">Kandungan</h2>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">{toc.map((t) => <li key={t} className="rounded-lg bg-sky-50 px-3 py-2 text-sm">✓ {t}</li>)}</ul>
            </div>
          )}
          <div className="mt-6">
            <AccessPanel item={e} type="ebook" profile={profile}>
              {readUrl ? (
                <div className="flex flex-wrap gap-3">
                  <Link href={`?read=1`} className="btn-primary"><Eye size={16} /> Baca di sini</Link>
                  <a href={readUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">Buka tab baharu</a>
                  <a href={dlUrl ?? readUrl} className="btn-navy"><Download size={16} /> Muat turun</a>
                </div>
              ) : <p className="card p-5 text-sm text-navy/60">Fail eBook belum dimuat naik oleh admin.</p>}
            </AccessPanel>
          </div>
        </div>
      </div>

      {e.preview_images?.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg">Preview halaman</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {e.preview_images.map((src, i) => (
              <a key={src} href={publicUrl(src)} target="_blank" rel="noopener noreferrer" className="card card-hover overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={publicUrl(src)} alt={`Preview halaman ${i + 1}`} className="aspect-[3/4] w-full object-cover" loading="lazy" />
              </a>
            ))}
          </div>
        </section>
      )}

      {read && readUrl && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg">Pembaca</h2>
          <iframe src={readUrl} title={e.title} className="h-[80vh] w-full rounded-2xl border border-navy/10 bg-white" />
        </section>
      )}
    </>
  );
}
