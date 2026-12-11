import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { AccessPanel, VideoBlock } from "@/components/dashboard/Access";
import { AccessBadge } from "@/components/dashboard/ui";
import type { ClassRow } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function ClassDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile(`/dashboard/classes/${id}`);
  const supabase = await createClient();
  const { data } = await supabase.from("v_classes").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const c = data as ClassRow;
  return (
    <>
      <Link href="/dashboard/classes" className="text-sm font-semibold text-brand-dark hover:underline">← Semua kelas</Link>
      <div className="mt-4 flex flex-wrap items-center gap-2"><AccessBadge item={c} />{c.class_date && <span className="badge">{formatDate(c.class_date)}</span>}</div>
      <h1 className="mt-3 text-2xl sm:text-3xl">{c.title}</h1>
      <div className="mt-6 max-w-4xl">
        <AccessPanel item={c} type="class" profile={profile}>
          <VideoBlock item={c} type="class" userId={profile.id} />
        </AccessPanel>
      </div>
      {c.description && <p className="prose-cs mt-6 max-w-3xl whitespace-pre-line">{c.description}</p>}
    </>
  );
}
