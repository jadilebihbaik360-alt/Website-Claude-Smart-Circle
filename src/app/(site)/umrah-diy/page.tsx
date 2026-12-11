import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { waLink } from "@/lib/utils";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";

export const metadata: Metadata = { title: "Umrah DIY Circle", description: "Belajar. Rancang. Berangkat. Komuniti perkongsian ilmu dan tips Umrah DIY." };
export const dynamic = "force-dynamic";

export default async function UmrahPage() {
  const s = await getSettings();
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div className="absolute -right-24 top-0 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-sky-600/30 blur-3xl" />
      <div className="container-x relative flex min-h-[70vh] flex-col justify-center py-24">
        <p className="eyebrow">Komuniti</p>
        <h1 className="mt-4 text-4xl text-white sm:text-7xl">{s.umrah_headline}</h1>
        <p className="mt-4 text-2xl font-semibold text-brand">{s.umrah_tagline}</p>
        <p className="mt-6 max-w-xl text-lg leading-8 text-white/75">{s.umrah_description}</p>
        <div className="mt-10">
          <WhatsAppButton href={s.umrah_group_link || waLink(s.umrah_whatsapp, "Salam, saya berminat untuk menyertai Umrah DIY Circle.")} label={s.umrah_button} />
          {s.umrah_whatsapp && <p className="mt-3 text-sm text-white/50">WhatsApp: {s.umrah_whatsapp}</p>}
        </div>
      </div>
    </section>
  );
}
