import Link from "next/link";
import { ArrowRight, Clapperboard, FileText, GraduationCap, MessagesSquare, PlayCircle, Sparkles } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { PageTitle } from "@/components/dashboard/ui";
import type { Announcement } from "@/types/db";
import { getSettings } from "@/lib/settings";
import { MembershipInfo } from "@/components/site/MembershipInfo";

export const metadata = { title: "Dashboard Ahli" };
export const dynamic = "force-dynamic";

const CARDS = [
  { href: "/dashboard/classes", title: "Kelas & Rakaman", icon: Clapperboard, text: "Tonton rakaman kelas." },
  { href: "/dashboard/ebooks", title: "eBook & Guide", icon: FileText, text: "Baca dan muat turun." },
  { href: "/dashboard/prompts", title: "Bank Prompt", icon: Sparkles, text: "Copy prompt siap guna." },
  { href: "/dashboard/tutorials", title: "Tutorial & Learning", icon: GraduationCap, text: "Belajar langkah demi langkah." },
  { href: "/dashboard/community", title: "Komuniti & Q&A", icon: MessagesSquare, text: "Sertai komuniti & bertanya." },
];

export default async function DashboardHome({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const profile = await requireProfile();
  const supabase = await createClient();
  const [{ data: progress }, { data: ann }] = await Promise.all([
    supabase.from("class_progress").select("item_type,item_id,position_seconds,updated_at").eq("user_id", profile.id)
      .eq("completed", false).order("updated_at", { ascending: false }).limit(3),
    supabase.from("announcements").select("*").eq("status", "published")
      .or(`event_date.gte.${new Date().toISOString()},is_pinned.eq.true`).order("event_date", { ascending: true }).limit(3),
  ]);

  const ids = (progress ?? []).map((p) => p.item_id);
  const [{ data: cls }, { data: tuts }] = ids.length
    ? await Promise.all([supabase.from("v_classes").select("id,title").in("id", ids), supabase.from("v_tutorials").select("id,title").in("id", ids)])
    : [{ data: [] }, { data: [] }];
  const titles = new Map([...(cls ?? []), ...(tuts ?? [])].map((x) => [x.id, x.title]));
  const resume = (progress ?? []).filter((p) => titles.has(p.item_id));
  const settings = await getSettings();

  return (
    <>
      {error === "forbidden" && <p className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Anda tidak mempunyai akses ke halaman tersebut.</p>}
      <PageTitle title={`Selamat datang, ${profile.full_name?.split(" ")[0] || "Ahli"} 👋`}>
        Teruskan pembelajaran anda — semua bahan Claude Smart Circle di satu tempat.
      </PageTitle>

      <div className="mb-8 max-w-3xl"><MembershipInfo s={settings} /></div>

      {resume.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg">Sambung tontonan</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {resume.map((p) => (
              <Link key={p.item_id} href={`/dashboard/${p.item_type === "class" ? "classes" : "tutorials"}/${p.item_id}`} className="card card-hover flex items-center gap-3 p-4">
                <PlayCircle className="shrink-0 text-brand" />
                <div className="min-w-0"><p className="truncate text-sm font-semibold">{titles.get(p.item_id)}</p>
                  <p className="text-xs text-navy/50">dari {Math.floor(Number(p.position_seconds) / 60)} min</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {CARDS.map((c) => (
          <Link key={c.href} href={c.href} className="card card-hover group p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-light text-brand"><c.icon size={20} /></span>
            <h3 className="mt-4 text-base">{c.title}</h3>
            <p className="mt-1 text-sm text-navy/60">{c.text}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-dark">Buka <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
          </Link>
        ))}
      </section>

      {(ann as Announcement[] | null)?.length ? (
        <section className="mt-10">
          <h2 className="mb-3 text-lg">Pengumuman</h2>
          <div className="space-y-3">
            {(ann as Announcement[]).map((a) => (
              <div key={a.id} className="card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base">{a.title}</h3>
                  {a.event_date && <span className="badge-orange">{formatDate(a.event_date, true)}</span>}
                </div>
                {a.body && <p className="mt-2 whitespace-pre-line text-sm text-navy/70">{a.body}</p>}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
