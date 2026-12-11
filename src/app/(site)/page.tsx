import Link from "next/link";
import { ArrowRight, BookOpen, Bot, Clapperboard, FileText, GraduationCap, Sparkles, Users, Wrench } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import { safe, waLink } from "@/lib/utils";
import { LogoMark } from "@/components/site/Logo";
import { Avatar } from "@/components/site/Avatar";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import type { Coach } from "@/types/db";

export const dynamic = "force-dynamic";

const MODULES = [
  { icon: Clapperboard, title: "Rakaman Kelas", text: "Tonton semula kelas dan sambung dari mana anda berhenti.", href: "/dashboard/classes" },
  { icon: FileText, title: "eBook & Guide", text: "Panduan digital dengan preview, baca dan muat turun.", href: "/dashboard/ebooks" },
  { icon: Sparkles, title: "Bank Prompt", text: "Perpustakaan prompt mengikut kategori — copy dan guna terus.", href: "/dashboard/prompts" },
  { icon: GraduationCap, title: "Tutorial AI", text: "Claude, Claude Code, GitHub, video & website — langkah demi langkah.", href: "/dashboard/tutorials" },
  { icon: Users, title: "Servis & Coaching", text: "Belajar dengan coach atau serahkan projek kepada team kami.", href: "/services" },
];

export default async function HomePage() {
  const s = await getSettings();
  const coaches = await safe(async () => {
    const supabase = await createClient();
    const { data } = await supabase.from("coaches").select("*").eq("is_active", true).order("sort_order");
    return (data ?? []) as Coach[];
  }, [] as Coach[]);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="grid-bg absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
        <div className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-brand/25 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 h-[26rem] w-[26rem] rounded-full bg-sky-600/30 blur-3xl" />
        <div className="container-x relative grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1.15fr_1fr]">
          <div className="animate-fade-up">
            <div className="mb-6 flex items-center gap-3">
              <LogoMark className="h-12 w-12" />
              <span className="text-sm font-bold tracking-wide text-white/90">{s.site_name.toUpperCase()}</span>
            </div>
            <p className="eyebrow">{s.tagline}</p>
            <h1 className="mt-4 text-4xl leading-[1.08] text-white sm:text-6xl">{s.hero_headline}</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/70">{s.hero_subheadline}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/dashboard" className="btn-primary">Explore Learning Hub <ArrowRight size={16} /></Link>
              <Link href="/services" className="btn bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20">Kenali Servis Kami</Link>
            </div>
          </div>

          <div className="relative hidden lg:block" aria-hidden>
            <div className="animate-float absolute -left-4 top-4 w-64 rounded-2xl bg-white p-5 text-navy shadow-soft">
              <Bot className="text-brand" />
              <p className="mt-3 text-sm font-bold">Bank Prompt</p>
              <div className="mt-3 space-y-2"><div className="h-2 rounded bg-sky-100" /><div className="h-2 w-4/5 rounded bg-sky-100" /><div className="h-2 w-3/5 rounded bg-sky-100" /></div>
              <div className="mt-4 inline-block rounded-lg bg-brand px-3 py-1.5 text-xs font-bold text-white">COPY PROMPT</div>
            </div>
            <div className="ml-auto mt-36 w-72 rounded-2xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur">
              <BookOpen className="text-brand" />
              <p className="mt-3 text-sm font-bold">Rakaman Kelas</p>
              <div className="mt-3 aspect-video rounded-xl bg-navy-700 ring-1 ring-white/10" />
              <div className="mt-3 h-1.5 rounded-full bg-white/15"><div className="h-full w-2/5 rounded-full bg-brand" /></div>
            </div>
            <div className="animate-float absolute bottom-0 left-10 w-56 rounded-2xl bg-sky-100 p-4 text-navy shadow-soft [animation-delay:1.5s]">
              <Wrench className="text-sky-600" />
              <p className="mt-2 text-sm font-bold">Coaching 1-to-1</p>
              <p className="text-xs text-navy/60">Projek sebenar anda</p>
            </div>
          </div>
        </div>
      </section>

      {/* RINGKASAN */}
      <section className="section bg-white">
        <div className="container-x">
          <p className="eyebrow">Semua dalam satu platform</p>
          <h2 className="mt-2 max-w-2xl text-3xl sm:text-4xl">Pusat sehenti komuniti pembelajaran AI anda</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => (
              <Link key={m.title} href={m.href} className="card card-hover group p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-light text-brand transition group-hover:bg-brand group-hover:text-white"><m.icon size={22} /></span>
                <h3 className="mt-5 text-lg">{m.title}</h3>
                <p className="mt-2 text-sm leading-6 text-navy/65">{m.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-dark">Buka <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
              </Link>
            ))}
            <div className="card flex flex-col justify-center bg-gradient-to-br from-navy to-navy-700 p-6 text-white">
              <h3 className="text-lg text-white">Belum menjadi ahli?</h3>
              <p className="mt-2 text-sm leading-6 text-white/70">Daftar untuk mendapat akses kepada bahan pembelajaran ahli.</p>
              <Link href="/register" className="btn-primary mt-5 self-start">Daftar Ahli</Link>
            </div>
          </div>
        </div>
      </section>

      {/* DUA LALUAN SERVIS */}
      <section className="section bg-mist">
        <div className="container-x">
          <p className="eyebrow">Coaching & Professional Services</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">Pilih cara yang sesuai dengan anda</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="card p-8">
              <span className="badge-orange">Personal Class</span>
              <h3 className="mt-4 text-2xl">One-to-One Coaching</h3>
              <p className="mt-3 text-sm leading-6 text-navy/65">Anda buat sendiri projek anda dengan bimbingan coach — belajar secara praktikal menggunakan projek sebenar.</p>
              <Link href="/services#coaching" className="btn-navy mt-6">Lihat Coaching</Link>
            </div>
            <div className="card p-8">
              <span className="badge">Product Development</span>
              <h3 className="mt-4 text-2xl">Kami Siapkan</h3>
              <p className="mt-3 text-sm leading-6 text-navy/65">Berikan maklumat anda dan team kami membangunkan produk — landing page, sistem, apps, video dan banyak lagi.</p>
              <Link href="/services#product" className="btn-navy mt-6">Lihat Servis</Link>
            </div>
          </div>
        </div>
      </section>

      {/* COACH */}
      {coaches.length > 0 && (
        <section className="section bg-white">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><p className="eyebrow">Team & Coach</p><h2 className="mt-2 text-3xl sm:text-4xl">Dibimbing oleh coach berpengalaman</h2></div>
              <Link href="/coaches" className="btn-outline">Semua coach</Link>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {coaches.map((c) => (
                <div key={c.id} className="card card-hover p-5 text-center">
                  <Avatar name={c.name} src={c.photo_url} className="mx-auto h-24 w-24" />
                  <h3 className="mt-4 text-base">{c.name}</h3>
                  <p className="mt-1 text-xs text-navy/60">{c.specialty}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* UMRAH */}
      <section className="section bg-white pt-0">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-navy-800 to-sky-600 p-8 text-white sm:p-14">
            <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-brand/30 blur-3xl" />
            <p className="eyebrow">Komuniti</p>
            <h2 className="mt-3 text-3xl text-white sm:text-5xl">{s.umrah_headline}</h2>
            <p className="mt-2 text-lg font-semibold text-brand">{s.umrah_tagline}</p>
            <p className="mt-4 max-w-xl leading-7 text-white/75">{s.umrah_description}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <WhatsAppButton href={s.umrah_group_link || waLink(s.umrah_whatsapp, "Salam, saya berminat untuk menyertai Umrah DIY Circle.")} label={s.umrah_button} />
              <Link href="/umrah-diy" className="btn bg-white/10 text-white ring-1 ring-white/25 hover:bg-white/20">Ketahui lanjut</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
