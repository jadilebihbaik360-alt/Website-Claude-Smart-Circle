import Link from "next/link";
import { Clapperboard, FileText, GraduationCap, LayoutGrid, MessagesSquare, Sparkles, User, Shield } from "lucide-react";
import { requireProfile, ADMIN_AREA_ROLES, ROLE_LABEL } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { Logo } from "@/components/site/Logo";
import { SideNav } from "@/components/dashboard/SideNav";
import { logout } from "@/app/(auth)/actions";

const ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutGrid, exact: true },
  { href: "/dashboard/classes", label: "Kelas & Rakaman", icon: Clapperboard },
  { href: "/dashboard/ebooks", label: "eBook & Guide", icon: FileText },
  { href: "/dashboard/prompts", label: "Bank Prompt", icon: Sparkles },
  { href: "/dashboard/tutorials", label: "Tutorial & Learning", icon: GraduationCap },
  { href: "/dashboard/community", label: "Komuniti & Q&A", icon: MessagesSquare },
  { href: "/dashboard/profile", label: "Profil Saya", icon: User },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [profile, s] = await Promise.all([requireProfile("/dashboard"), getSettings()]);
  const nav = ITEMS.map(({ icon: Icon, ...i }) => ({ ...i, icon: <Icon size={18} /> }));
  return (
    <div className="min-h-screen bg-mist">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-4 lg:flex-row lg:px-6 lg:py-6">
        <aside className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:w-64 lg:shrink-0">
          <div className="card flex h-full flex-col p-4">
            <div className="px-2 pb-4"><Logo name={s.site_name} logoUrl={s.logo_url} href="/dashboard" /></div>
            <SideNav items={nav} />
            <div className="mt-auto space-y-2 border-t border-navy/10 pt-4">
              {ADMIN_AREA_ROLES.includes(profile.role) && (
                <Link href="/admin" className="btn-outline btn-sm w-full"><Shield size={14} /> Panel Admin</Link>
              )}
              <div className="hidden px-1 text-xs lg:block">
                <p className="truncate font-semibold">{profile.full_name || profile.email}</p>
                <p className="text-navy/50">{ROLE_LABEL[profile.role]}</p>
              </div>
              <div className="flex gap-2">
                <Link href="/" className="btn-ghost btn-sm flex-1">Laman utama</Link>
                <form action={logout} className="flex-1"><button className="btn-ghost btn-sm w-full">Log keluar</button></form>
              </div>
            </div>
          </div>
        </aside>
        <main className="min-w-0 flex-1 pb-10">
          {profile.status === "pending" && (
            <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
              <b>Akaun menunggu kelulusan.</b> Anda boleh melayari katalog, tetapi kandungan ahli hanya dibuka selepas keahlian diluluskan oleh admin.
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
