import Link from "next/link";
import { BarChart3, CreditCard, Settings, Users } from "lucide-react";
import { requireRole, ADMIN_AREA_ROLES, ROLE_LABEL } from "@/lib/auth";
import { RESOURCES } from "@/lib/resources";
import { Logo } from "@/components/site/Logo";
import { SideNav } from "@/components/dashboard/SideNav";
import { logout } from "@/app/(auth)/actions";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const p = await requireRole(ADMIN_AREA_ROLES, "/admin");
  const items = [
    { href: "/admin", label: "Statistik", icon: <BarChart3 size={18} />, exact: true },
    ...RESOURCES.filter((r) => r.roles.includes(p.role)).map((r) => ({ href: `/admin/${r.key}`, label: r.label, icon: <span className="block h-[18px] w-[18px] rounded bg-current opacity-20" /> })),
    ...(p.role === "super_admin" ? [
      { href: "/admin/users", label: "Pengguna & Akses", icon: <Users size={18} /> },
      { href: "/admin/payments", label: "Bayaran & Akses", icon: <CreditCard size={18} /> },
      { href: "/admin/settings", label: "Tetapan Laman", icon: <Settings size={18} /> },
    ] : []),
  ];
  return (
    <div className="min-h-screen bg-mist">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-4 lg:flex-row lg:px-6 lg:py-6">
        <aside className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:w-64 lg:shrink-0">
          <div className="card flex h-full flex-col p-4">
            <div className="px-2 pb-1"><Logo href="/admin" /></div>
            <p className="mb-3 px-2 text-[11px] font-bold uppercase tracking-widest text-brand">Panel Admin</p>
            <div className="min-h-0 flex-1 overflow-y-auto"><SideNav items={items} /></div>
            <div className="mt-3 space-y-2 border-t border-navy/10 pt-4">
              <div className="hidden px-1 text-xs lg:block"><p className="truncate font-semibold">{p.full_name || p.email}</p><p className="text-navy/50">{ROLE_LABEL[p.role]}</p></div>
              <div className="flex gap-2">
                <Link href="/dashboard" className="btn-ghost btn-sm flex-1">Dashboard ahli</Link>
                <form action={logout} className="flex-1"><button className="btn-ghost btn-sm w-full">Log keluar</button></form>
              </div>
            </div>
          </div>
        </aside>
        <main className="min-w-0 flex-1 pb-10">{children}</main>
      </div>
    </div>
  );
}
