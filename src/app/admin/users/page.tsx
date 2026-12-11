import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageTitle } from "@/components/dashboard/ui";
import { UserRow } from "@/components/admin/UserRow";

export const metadata = { title: "Pengguna & Akses" };
export const dynamic = "force-dynamic";

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const me = await requireRole(["super_admin"], "/admin/users");
  const { status, q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("profiles").select("id,full_name,email,phone,role,status,is_premium,created_at").order("created_at", { ascending: false }).limit(300);
  if (status && ["pending", "active", "suspended"].includes(status)) query = query.eq("status", status);
  if (q) { const t = q.replace(/[%,()]/g, " ").trim(); if (t) query = query.or(`full_name.ilike.%${t}%,email.ilike.%${t}%`); }
  const { data } = await query;
  const chip = (on: boolean) => `rounded-full px-4 py-2 text-sm font-semibold ${on ? "bg-navy text-white" : "bg-white ring-1 ring-navy/10"}`;
  return (
    <>
      <PageTitle title="Pengguna & Akses">Luluskan ahli baharu, tetapkan peranan (Super Admin, Content Manager, Coach, Member) atau gantung akaun.</PageTitle>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Link href="/admin/users" className={chip(!status)}>Semua</Link>
        <Link href="/admin/users?status=pending" className={chip(status === "pending")}>Menunggu kelulusan</Link>
        <Link href="/admin/users?status=active" className={chip(status === "active")}>Aktif</Link>
        <Link href="/admin/users?status=suspended" className={chip(status === "suspended")}>Digantung</Link>
        <form className="ml-auto flex gap-2"><input name="q" defaultValue={q} placeholder="Cari nama / e-mel" className="input !py-2 w-56" aria-label="Cari pengguna" /><button className="btn-navy btn-sm">Cari</button></form>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-navy/10 bg-mist/60 text-xs uppercase tracking-wide text-navy/50"><tr><th className="px-4 py-3">Pengguna</th><th className="px-3">Peranan</th><th className="px-3">Status</th><th className="px-3">Premium</th><th /></tr></thead>
          <tbody>{(data ?? []).map((u) => <UserRow key={u.id} user={u} isSelf={u.id === me.id} />)}
            {(data ?? []).length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-navy/50">Tiada pengguna.</td></tr>}</tbody>
        </table>
      </div>
    </>
  );
}
