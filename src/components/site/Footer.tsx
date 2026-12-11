import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { Logo } from "./Logo";

export async function Footer() {
  const s = await getSettings();
  return (
    <footer className="bg-navy text-white/70">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo name={s.site_name} logoUrl={s.logo_url} light />
          <p className="mt-4 max-w-sm text-sm leading-6">{s.tagline}</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/dashboard">Learning Hub</Link></li>
            <li><Link className="hover:text-white" href="/services">Servis</Link></li>
            <li><Link className="hover:text-white" href="/coaches">Coach</Link></li>
            <li><Link className="hover:text-white" href="/umrah-diy">Umrah DIY Circle</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Akaun</h4>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/login">Log masuk</Link></li>
            <li><Link className="hover:text-white" href="/register">Daftar ahli</Link></li>
            <li><Link className="hover:text-white" href="/forgot-password">Lupa kata laluan</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs">
        © {new Date().getFullYear()} {s.site_name}. Hak cipta terpelihara. · <Link className="hover:text-white" href="/privacy">Polisi Privasi</Link> · <Link className="hover:text-white" href="/terms">Terma</Link>
      </div>
    </footer>
  );
}
