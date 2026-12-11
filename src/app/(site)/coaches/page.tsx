import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { safe } from "@/lib/utils";
import { PageHero } from "@/components/site/Shell";
import { Avatar } from "@/components/site/Avatar";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import type { Coach, Service } from "@/types/db";

export const metadata: Metadata = { title: "Team & Coach", description: "Kenali coach Claude Smart Circle." };
export const dynamic = "force-dynamic";

export default async function CoachesPage() {
  const { coaches, services } = await safe(async () => {
    const supabase = await createClient();
    const [a, b] = await Promise.all([
      supabase.from("coaches").select("*").eq("is_active", true).order("sort_order"),
      supabase.from("services").select("id,title,coach_id").eq("is_active", true),
    ]);
    return { coaches: (a.data ?? []) as Coach[], services: (b.data ?? []) as Pick<Service, "id" | "title" | "coach_id">[] };
  }, { coaches: [] as Coach[], services: [] as Pick<Service, "id" | "title" | "coach_id">[] });

  return (
    <>
      <PageHero eyebrow="Team & Coach Directory" title="Kenali coach kami">
        Hubungi terus coach yang sesuai dengan bidang yang anda minati.
      </PageHero>
      <section className="section bg-white">
        <div className="container-x grid gap-6 sm:grid-cols-2">
          {coaches.map((c) => {
            const mine = services.filter((x) => x.coach_id === c.id);
            return (
              <article key={c.id} className="card card-hover flex flex-col gap-5 p-6 sm:flex-row">
                <Avatar name={c.name} src={c.photo_url} className="h-32 w-32 shrink-0 self-center sm:self-start" />
                <div className="flex flex-1 flex-col">
                  <h2 className="text-xl">{c.name}</h2>
                  <p className="mt-1 text-sm font-semibold text-brand-dark">{c.specialty}</p>
                  {c.bio && <p className="mt-3 text-sm leading-6 text-navy/65">{c.bio}</p>}
                  {mine.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">{mine.map((m) => <span key={m.id} className="badge">{m.title}</span>)}</div>
                  )}
                  <div className="mt-auto pt-5 flex flex-wrap items-center gap-3">
                    <WhatsAppButton phone={c.whatsapp} text={`Salam ${c.name}, saya ingin bertanya.`} label="WhatsApp" className="btn-primary btn-sm" />
                    {c.whatsapp && <span className="text-sm text-navy/60">{c.whatsapp}</span>}
                  </div>
                </div>
              </article>
            );
          })}
          {coaches.length === 0 && <p className="text-sm text-navy/50">Maklumat coach akan dipaparkan di sini.</p>}
        </div>
      </section>
    </>
  );
}
