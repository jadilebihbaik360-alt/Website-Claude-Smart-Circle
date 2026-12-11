import Link from "next/link";
import { BookOpen } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { categoriesOf, priceLabel } from "@/lib/content";
import { publicUrl } from "@/lib/utils";
import { AccessBadge, CategoryChips, Empty, PageTitle } from "@/components/dashboard/ui";
import type { EbookRow } from "@/types/db";

export const metadata = { title: "eBook & Digital Guide" };
export const dynamic = "force-dynamic";

export default async function EbooksPage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  await requireProfile("/dashboard/ebooks");
  const supabase = await createClient();
  const categories = await categoriesOf(supabase, "ebook");
  const active = categories.find((c) => c.slug === cat);
  let q = supabase.from("v_ebooks").select("id,title,synopsis,cover_url,category_id,access_level,price_mode,price,can_view,created_at").order("created_at", { ascending: false });
  if (active) q = q.eq("category_id", active.id);
  const rows = ((await q).data ?? []) as EbookRow[];
  return (
    <>
      <PageTitle title="eBook & Digital Guide">Koleksi panduan digital. Harga sumbangan bermula RM5 — bayaran mengikut kemampuan anda.</PageTitle>
      <CategoryChips base="/dashboard/ebooks" categories={categories} active={cat} />
      {rows.length === 0 ? <Empty>eBook sedang disiapkan.</Empty> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rows.map((e) => (
            <Link key={e.id} href={`/dashboard/ebooks/${e.id}`} className="card card-hover p-3">
              <div className="aspect-[3/4] overflow-hidden rounded-xl bg-gradient-to-br from-navy to-navy-700">
                {e.cover_url
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={publicUrl(e.cover_url)} alt={`Cover ${e.title}`} className="h-full w-full object-cover" loading="lazy" />
                  : <div className="flex h-full items-center justify-center text-brand"><BookOpen size={44} /></div>}
              </div>
              <div className="p-3"><AccessBadge item={e} /><h3 className="mt-2 text-base leading-snug">{e.title}</h3>
                {e.can_view ? <p className="mt-1 text-xs font-semibold text-emerald-700">✓ Anda mempunyai akses</p>
                  : <p className="mt-1 text-xs text-navy/60">{priceLabel(e)}</p>}
                <span className={`${e.can_view ? "btn-navy" : "btn-primary"} btn-sm mt-3 w-full justify-center`}>
                  {e.can_view ? "Baca eBook" : "Beli eBook"}
                </span></div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
