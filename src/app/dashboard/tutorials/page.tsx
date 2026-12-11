import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { categoriesOf } from "@/lib/content";
import { AccessBadge, CategoryChips, Empty, PageTitle, Thumb } from "@/components/dashboard/ui";
import type { TutorialRow } from "@/types/db";

export const metadata = { title: "Tutorial & Learning Center" };
export const dynamic = "force-dynamic";

export default async function TutorialsPage({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  await requireProfile("/dashboard/tutorials");
  const supabase = await createClient();
  const categories = await categoriesOf(supabase, "tutorial");
  const active = categories.find((c) => c.slug === cat);
  let q = supabase.from("v_tutorials").select("id,title,description,category_id,thumbnail_url,access_level,price_mode,price,can_view,sort_order,created_at")
    .order("sort_order").order("created_at", { ascending: false });
  if (active) q = q.eq("category_id", active.id);
  const rows = ((await q).data ?? []) as TutorialRow[];
  const catName = new Map(categories.map((c) => [c.id, c.name]));
  return (
    <>
      <PageTitle title="Tutorial & Learning Center">Panduan langkah demi langkah — Claude, Claude Code, GitHub, AI Video Editing dan Website Development.</PageTitle>
      <CategoryChips base="/dashboard/tutorials" categories={categories} active={cat} />
      {rows.length === 0 ? <Empty>Belum ada tutorial dalam kategori ini.</Empty> : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((t) => (
            <Link key={t.id} href={`/dashboard/tutorials/${t.id}`} className="card card-hover p-3">
              <Thumb src={t.thumbnail_url} locked={!t.can_view} icon={<GraduationCap size={18} />} />
              <div className="p-3">
                <div className="flex flex-wrap gap-1.5"><AccessBadge item={t} />{t.category_id && <span className="badge">{catName.get(t.category_id)}</span>}</div>
                <h3 className="mt-3 text-base leading-snug">{t.title}</h3>
                {t.description && <p className="mt-2 line-clamp-2 text-sm text-navy/60">{t.description}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
