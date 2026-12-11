import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { Paperclip } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { signedUrl } from "@/lib/content";
import { AccessPanel, VideoBlock } from "@/components/dashboard/Access";
import { AccessBadge } from "@/components/dashboard/ui";
import type { TutorialRow } from "@/types/db";

export const dynamic = "force-dynamic";

export default async function TutorialDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile(`/dashboard/tutorials/${id}`);
  const supabase = await createClient();
  const { data } = await supabase.from("v_tutorials").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const t = data as TutorialRow;
  const hasVideo = !!(t.video_url || t.video_path);
  const attach = t.can_view ? await signedUrl(supabase, t.attachment_path, true) : null;
  return (
    <>
      <Link href="/dashboard/tutorials" className="text-sm font-semibold text-brand-dark hover:underline">← Semua tutorial</Link>
      <div className="mt-4"><AccessBadge item={t} /></div>
      <h1 className="mt-3 text-2xl sm:text-3xl">{t.title}</h1>
      {t.description && <p className="mt-2 max-w-3xl text-navy/65">{t.description}</p>}
      <div className="mt-6 max-w-4xl space-y-8">
        <AccessPanel item={t} type="tutorial" profile={profile}>
          {hasVideo && <VideoBlock item={t} type="tutorial" userId={profile.id} />}
          {t.steps && (
            <article className="card p-6 sm:p-8">
              <h2 className="text-lg">Panduan langkah demi langkah</h2>
              <div className="prose-cs mt-2"><ReactMarkdown>{t.steps}</ReactMarkdown></div>
            </article>
          )}
          {attach && (
            <a href={attach} className="card card-hover flex items-center gap-3 p-4 text-sm font-semibold"><Paperclip size={18} className="text-brand" /> Muat turun bahan sokongan</a>
          )}
        </AccessPanel>
      </div>
    </>
  );
}
