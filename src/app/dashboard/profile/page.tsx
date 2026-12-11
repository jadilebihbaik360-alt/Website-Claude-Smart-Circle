import { requireProfile, ROLE_LABEL } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatRM } from "@/lib/utils";
import { PageTitle } from "@/components/dashboard/ui";
import { ProfileForm, ResetForm } from "@/app/(auth)/forms";
import type { Purchase } from "@/types/db";

export const metadata = { title: "Profil Saya" };
export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = { pending: "Menunggu kelulusan", active: "Aktif", suspended: "Digantung" };
const PSTATUS: Record<string, string> = { pending: "Menunggu pengesahan", paid: "Dibayar", failed: "Gagal", refunded: "Dikembalikan" };

export default async function ProfilePage() {
  const p = await requireProfile("/dashboard/profile");
  const supabase = await createClient();
  const { data } = await supabase.from("purchases").select("*").eq("user_id", p.id).order("created_at", { ascending: false });
  const purchases = (data ?? []) as Purchase[];
  return (
    <>
      <PageTitle title="Profil Saya" />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="text-lg">Maklumat akaun</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <dt className="text-navy/55">E-mel</dt><dd className="truncate font-semibold">{p.email}</dd>
            <dt className="text-navy/55">Peranan</dt><dd className="font-semibold">{ROLE_LABEL[p.role]}</dd>
            <dt className="text-navy/55">Status</dt><dd className="font-semibold">{STATUS[p.status]}</dd>
            <dt className="text-navy/55">Ahli sejak</dt><dd className="font-semibold">{formatDate(p.created_at)}</dd>
          </dl>
          <div className="mt-6 border-t border-navy/10 pt-6"><ProfileForm fullName={p.full_name ?? ""} phone={p.phone ?? ""} /></div>
        </section>
        <section className="card h-fit p-6">
          <h2 className="mb-4 text-lg">Tukar kata laluan</h2>
          <ResetForm submitLabel="Tukar kata laluan" />
        </section>
        <section className="card p-6 lg:col-span-2">
          <h2 className="text-lg">Pembelian & akses premium</h2>
          {purchases.length === 0 ? <p className="mt-3 text-sm text-navy/55">Tiada rekod pembelian.</p> : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-navy/50"><tr><th className="py-2">Tarikh</th><th>Jenis</th><th>Jumlah</th><th>Status</th></tr></thead>
                <tbody>{purchases.map((x) => (
                  <tr key={x.id} className="border-t border-navy/5"><td className="py-2.5">{formatDate(x.created_at)}</td><td className="capitalize">{x.item_type}</td><td>{formatRM(x.amount)}</td>
                    <td><span className={x.status === "paid" ? "badge-green" : x.status === "pending" ? "badge-orange" : "badge-red"}>{PSTATUS[x.status]}</span></td></tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
