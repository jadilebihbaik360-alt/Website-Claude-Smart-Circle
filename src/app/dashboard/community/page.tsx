import { CalendarDays, MessageCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import { formatDate } from "@/lib/utils";
import { Empty, PageTitle } from "@/components/dashboard/ui";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import type { Announcement } from "@/types/db";

export const metadata = { title: "Komuniti & Q&A" };
export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  await requireProfile("/dashboard/community");
  const supabase = await createClient();
  const [s, { data }] = await Promise.all([
    getSettings(),
    supabase.from("announcements").select("*").eq("status", "published").order("is_pinned", { ascending: false }).order("event_date", { ascending: false, nullsFirst: false }).limit(20),
  ]);
  const list = (data ?? []) as Announcement[];
  const now = Date.now();
  const upcoming = list.filter((a) => a.event_date && new Date(a.event_date).getTime() >= now).sort((a, b) => +new Date(a.event_date!) - +new Date(b.event_date!));
  const others = list.filter((a) => !upcoming.includes(a));

  return (
    <>
      <PageTitle title="Komuniti & Q&A">Sertai komuniti, bertanya soalan dan ikuti pengumuman terkini.</PageTitle>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg">Tentang komuniti</h2>
            <p className="prose-cs mt-2 whitespace-pre-line">{s.community_info}</p>
          </section>
          <section className="card p-6">
            <h2 className="text-lg">Panduan bertanya soalan</h2>
            <div className="prose-cs mt-2"><ReactMarkdown>{s.qa_guide}</ReactMarkdown></div>
          </section>
          <section>
            <h2 className="mb-3 text-lg">Pengumuman & kelas akan datang</h2>
            {list.length === 0 ? <Empty>Pengumuman akan dipaparkan di sini.</Empty> : (
              <div className="space-y-3">
                {[...upcoming, ...others].map((a) => (
                  <div key={a.id} className="card p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      {a.is_pinned && <span className="badge-navy">Disematkan</span>}
                      <h3 className="text-base">{a.title}</h3>
                    </div>
                    {a.event_date && <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-brand-dark"><CalendarDays size={14} /> {formatDate(a.event_date, true)}</p>}
                    {a.body && <p className="mt-2 whitespace-pre-line text-sm text-navy/70">{a.body}</p>}
                    {a.link_url && <a href={a.link_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-brand-dark hover:underline">Buka pautan →</a>}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
        <aside className="card h-fit bg-gradient-to-br from-navy to-navy-700 p-6 text-white">
          <MessageCircle className="text-brand" />
          <h2 className="mt-3 text-lg text-white">WhatsApp Group</h2>
          <p className="mt-2 text-sm text-white/70">Sertai group komuniti untuk berkongsi dan bertanya.</p>
          <div className="mt-5"><WhatsAppButton href={s.community_whatsapp_link} label="Sertai WhatsApp Group" className="btn-primary w-full" /></div>
          {!s.community_whatsapp_link && <p className="mt-3 text-xs text-white/50">Pautan group akan ditetapkan oleh admin.</p>}
        </aside>
      </div>
    </>
  );
}
