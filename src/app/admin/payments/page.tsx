import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatRM } from "@/lib/utils";
import { PageTitle } from "@/components/dashboard/ui";
import { GrantForm, PurchaseActions } from "@/components/admin/PaymentActions";
import type { Purchase } from "@/types/db";

export const metadata = { title: "Bayaran & Akses" };
export const dynamic = "force-dynamic";

const PS: Record<string, [string, string]> = { pending: ["badge-orange", "Menunggu"], paid: ["badge-green", "Dibayar"], failed: ["badge-red", "Ditolak"], refunded: ["badge", "Dikembalikan"] };

export default async function PaymentsPage() {
  await requireRole(["super_admin"], "/admin/payments");
  const supabase = await createClient();
  const [{ data: pur }, { data: users }, c, e, p, t] = await Promise.all([
    supabase.from("purchases").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("profiles").select("id,full_name,email").order("full_name"),
    supabase.from("classes").select("id,title").eq("access_level", "premium"),
    supabase.from("ebooks").select("id,title").eq("access_level", "premium"),
    supabase.from("prompts").select("id,title").eq("access_level", "premium"),
    supabase.from("tutorials").select("id,title").eq("access_level", "premium"),
  ]);
  const items = [
    ...(c.data ?? []).map((x) => ({ ...x, type: "class" })), ...(e.data ?? []).map((x) => ({ ...x, type: "ebook" })),
    ...(p.data ?? []).map((x) => ({ ...x, type: "prompt" })), ...(t.data ?? []).map((x) => ({ ...x, type: "tutorial" })),
  ];
  const title = new Map(items.map((i) => [i.id, i.title]));
  const who = new Map((users ?? []).map((u) => [u.id, `${u.full_name ?? ""} ${u.email ?? ""}`.trim()]));
  const proofs = new Map<string, string>();
  for (const r of (pur ?? []) as Purchase[]) {
    if (r.proof_path) { const { data } = await supabase.storage.from("payment-proofs").createSignedUrl(r.proof_path, 3600); if (data) proofs.set(r.id, data.signedUrl); }
  }
  const rows = ((pur ?? []) as Purchase[]).sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));

  return (
    <>
      <PageTitle title="Bayaran & Akses">
        Akses premium hanya sah apabila rekod berstatus <b>Dibayar</b>. Log masuk sahaja tidak memberi akses. Struktur ini sedia disambungkan kepada payment gateway (lihat README).
      </PageTitle>
      <div className="card mb-8 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-navy/10 bg-mist/60 text-xs uppercase tracking-wide text-navy/50"><tr><th className="px-4 py-3">Tarikh</th><th>Ahli</th><th>Item</th><th>Jumlah</th><th>Status</th><th className="px-4">Tindakan</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-navy/5 align-top last:border-0">
                <td className="px-4 py-3 whitespace-nowrap">{formatDate(r.created_at)}</td>
                <td className="py-3 pr-3 max-w-[220px] truncate">{who.get(r.user_id) ?? r.user_id}</td>
                <td className="py-3 pr-3"><span className="badge mr-1 capitalize">{r.item_type}</span>{title.get(r.item_id) ?? "—"}</td>
                <td className="py-3 pr-3 whitespace-nowrap">{formatRM(r.amount)}<p className="text-[11px] text-navy/40">{r.provider}{r.provider_ref ? ` · ${r.provider_ref}` : ""}</p>{proofs.get(r.id) ? <a href={proofs.get(r.id)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs font-semibold text-brand-dark hover:underline">Lihat bukti ↗</a> : r.status === "pending" ? <p className="mt-1 text-[11px] text-amber-600">Tiada bukti lagi</p> : null}</td>
                <td className="py-3 pr-3"><span className={PS[r.status][0]}>{PS[r.status][1]}</span></td>
                <td className="px-4 py-3"><PurchaseActions id={r.id} status={r.status} amount={Number(r.amount)} /></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-navy/50">Belum ada rekod bayaran.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="max-w-3xl"><GrantForm users={(users ?? []).map((u) => ({ id: u.id, label: `${u.full_name ?? "(tiada nama)"} — ${u.email}` }))} items={items} /></div>
    </>
  );
}
