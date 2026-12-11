import type { Metadata } from "next";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import { publicUrl, safe } from "@/lib/utils";
import { PageHero } from "@/components/site/Shell";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import type { Coach, Service } from "@/types/db";

export const metadata: Metadata = {
  title: "Servis & Coaching",
  description: "Personal Class one-to-one coaching dan Product Development — kami siapkan untuk anda.",
};
export const dynamic = "force-dynamic";

function ServiceCard({ svc, coach, priceNote, fallbackPhone }: { svc: Service; coach?: Coach; priceNote: string; fallbackPhone: string }) {
  const phone = coach?.whatsapp || fallbackPhone;
  return (
    <article className="card card-hover flex flex-col p-6">
      {svc.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={publicUrl(svc.image_url)} alt={svc.title} className="mb-4 aspect-video w-full rounded-xl object-cover" />
      )}
      <h3 className="text-lg">{svc.title}</h3>
      {svc.description && <p className="mt-2 text-sm leading-6 text-navy/65">{svc.description}</p>}
      {svc.sample_images?.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-navy/50">Contoh hasil kerja</p>
          <div className="grid grid-cols-3 gap-2">
            {svc.sample_images.slice(0, 3).map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={publicUrl(src)} alt={`Contoh ${svc.title}`} className="aspect-square rounded-lg object-cover" loading="lazy" />
            ))}
          </div>
        </div>
      )}
      {svc.sample_url && <a href={svc.sample_url} target="_blank" rel="noopener noreferrer" className="mt-3 text-sm font-semibold text-brand-dark hover:underline">Lihat contoh hasil kerja →</a>}
      <dl className="mt-5 space-y-1.5 border-t border-navy/10 pt-4 text-sm">
        <div className="flex justify-between gap-3"><dt className="text-navy/55">Coach</dt><dd className="font-semibold">{coach?.name ?? "Akan dimaklumkan"}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-navy/55">Harga</dt><dd className="text-right font-semibold">{svc.price_note || priceNote}</dd></div>
      </dl>
      <div className="mt-5 flex-1 content-end">
        <WhatsAppButton phone={phone} text={`Salam, saya berminat untuk bertanya tentang servis "${svc.title}".`} label="Tanya melalui WhatsApp" className="btn-primary w-full" />
      </div>
    </article>
  );
}

export default async function ServicesPage() {
  const s = await getSettings();
  const { services, coaches } = await safe(async () => {
    const supabase = await createClient();
    const [a, b] = await Promise.all([
      supabase.from("services").select("*").eq("is_active", true).order("sort_order"),
      supabase.from("coaches").select("*").eq("is_active", true),
    ]);
    return { services: (a.data ?? []) as Service[], coaches: (b.data ?? []) as Coach[] };
  }, { services: [] as Service[], coaches: [] as Coach[] });
  const byId = new Map(coaches.map((c) => [c.id, c]));
  const coaching = services.filter((x) => x.kind === "coaching");
  const product = services.filter((x) => x.kind === "product");
  const benefits = s.coaching_benefits.split("\n").map((b) => b.trim()).filter(Boolean);

  return (
    <>
      <PageHero eyebrow="Coaching & Professional Services" title="Belajar bersama coach, atau serahkan kepada team kami">
        Dua cara untuk merealisasikan idea anda dengan AI.
      </PageHero>

      <section id="coaching" className="section scroll-mt-16 bg-white">
        <div className="container-x">
          <span className="badge-orange">A · Personal Class</span>
          <h2 className="mt-3 text-3xl sm:text-4xl">One-to-One Coaching</h2>
          <p className="mt-3 max-w-2xl text-navy/65">Pelanggan membuat sendiri projek mereka dengan bimbingan coach.</p>
          {benefits.length > 0 && (
            <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {benefits.map((b) => (
                <li key={b} className="flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-3 text-sm font-medium"><Check size={16} className="shrink-0 text-brand" />{b}</li>
              ))}
            </ul>
          )}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {coaching.map((x) => <ServiceCard key={x.id} svc={x} coach={x.coach_id ? byId.get(x.coach_id) : undefined} priceNote={s.price_note} fallbackPhone={s.general_whatsapp} />)}
          </div>
          {coaching.length === 0 && <p className="mt-8 text-sm text-navy/50">Senarai coaching akan dipaparkan di sini.</p>}
        </div>
      </section>

      <section id="product" className="section scroll-mt-16 bg-mist">
        <div className="container-x">
          <span className="badge">B · Product Development</span>
          <h2 className="mt-3 text-3xl sm:text-4xl">Kami Siapkan</h2>
          <p className="mt-3 max-w-2xl text-navy/65">Pelanggan memberikan maklumat dan team kami membangunkan produk.</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {product.map((x) => <ServiceCard key={x.id} svc={x} coach={x.coach_id ? byId.get(x.coach_id) : undefined} priceNote={s.price_note} fallbackPhone={s.general_whatsapp} />)}
          </div>
          {product.length === 0 && <p className="mt-8 text-sm text-navy/50">Senarai servis akan dipaparkan di sini.</p>}
        </div>
      </section>
    </>
  );
}
