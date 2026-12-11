import Link from "next/link";
import { getProfile, ADMIN_AREA_ROLES } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { NAV } from "./nav";
import { logout } from "@/app/(auth)/actions";

export async function Header() {
  const [profile, s] = await Promise.all([getProfile(), getSettings()]);
  const canAdmin = profile && ADMIN_AREA_ROLES.includes(profile.role);
  return (
    <header className="sticky top-0 z-40 border-b border-navy/5 bg-white/85 backdrop-blur-lg">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo name={s.site_name} logoUrl={s.logo_url} />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Utama">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-lg px-3.5 py-2 text-sm font-medium text-navy/70 transition hover:bg-mist hover:text-navy">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {profile ? (
            <>
              {canAdmin && <Link href="/admin" className="btn-ghost btn-sm">Admin</Link>}
              <Link href="/dashboard" className="btn-navy btn-sm">Dashboard</Link>
              <form action={logout}><button className="btn-outline btn-sm" type="submit">Log keluar</button></form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm">Log masuk</Link>
              <Link href="/register" className="btn-primary btn-sm">Daftar Ahli</Link>
            </>
          )}
        </div>
        <MobileNav loggedIn={!!profile} canAdmin={!!canAdmin} logoutAction={logout} />
      </div>
    </header>
  );
}
