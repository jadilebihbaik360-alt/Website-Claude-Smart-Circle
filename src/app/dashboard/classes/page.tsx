import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { categoriesOf } from "@/lib/content";
import { formatDate } from "@/lib/utils";
import { AccessBadge, CategoryChips, Empty, PageTitle, Thumb } from "@/components/dashboard/ui";
import type { ClassRow } from "@/types/db";

export const metadata = { title: "Kelas & Rakaman" };
export const dynamic = "force-dynamic";

export default async function ClassesPage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const profile = await requireProfile("/dashboard/classes");
  const supabase = await createClient();
  const categories = await categoriesOf(supabase, "class");
  const active = categories.find((c) => c.slug === cat);
  let q = supabase.from("v_classes").select("id,title,description,class_date,category_id,thumbnail_url,access_level,price_mode,price,can_view,created_at")
    .order("class_date", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false });
  if (active) q = q.eq("category_id", active.id);
  const [{ data }, { data: prog }] = await Promise.all([
    q, supabase.from("class_progress").select("item_id,completed,position_seconds").eq("user_id", profile.id).eq("item_type", "class"),
  ]);
  const rows = (data ?? []) as ClassRow[];
  const progress = new Map((prog ?? []).map((p) => [p.item_id, p]));
  const catName = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <>
      <PageTitle title="Kelas & Rakaman">Tonton semula kelas yang pernah dijalankan. Tontonan anda disimpan supaya boleh disambung.</PageTitle>
      <CategoryChips base="/dashboard/classes" categories={categories} active={cat} />
      {rows.length === 0 ? <Empty>Belum ada rakaman kelas dalam kategori ini.</Empty> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => {
            const p = progress.get(c.id);
            return (
              <Link key={c.id} href={`/dashboard/classes/${c.id}`} className="card card-hover p-3">
                <Thumb src={c.thumbnail_url} locked={!c.can_view} />
                <div className="p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <AccessBadge item={c} />
                    {c.category_id && <span className="badge">{catName.get(c.category_id)}</span>}
                    {p?.completed && <span className="badge-green">Selesai</span>}
                  </div>
                  <h3 className="mt-3 text-base leading-snug">{c.title}</h3>
                  {c.class_date && <p className="mt-1 text-xs text-navy/50">{formatDate(c.class_date)}</p>}
                  {c.description && <p className="mt-2 line-clamp-2 text-sm text-navy/60">{c.description}</p>}
                  {p && !p.completed && Number(p.position_seconds) > 5 && <p className="mt-2 text-xs font-semibold text-brand-dark">▶ Sambung tontonan</p>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
