import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { Logo } from "@/components/site/Logo";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-mist px-5 py-10">
      <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-sky-200/60 blur-3xl" />
      <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-brand/20 blur-3xl" />
      <div className="relative w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo name={s.site_name} logoUrl={s.logo_url} /></div>
        <div className="card p-7 sm:p-9">{children}</div>
        <p className="mt-6 text-center text-sm text-navy/60"><Link href="/" className="hover:text-navy">← Kembali ke laman utama</Link></p>
      </div>
    </div>
  );
}
