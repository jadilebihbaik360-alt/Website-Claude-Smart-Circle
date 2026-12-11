import { requireRole, ADMIN_AREA_ROLES } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatRM } from "@/lib/utils";
import { PageTitle } from "@/components/dashboard/ui";

export const dynamic = "force-dynamic";

type Stats = Record<string, number>;

export default async function AdminHome() {
  const p = await requireRole(ADMIN_AREA_ROLES);
  const supabase = await createClient();
  let tiles: { label: string; value: string | number; hint?: string }[] = [];

  if (p.role === "coach") {
    const count = async (t: string) => (await supabase.from(t).select("id", { count: "exact", head: true }).eq("owner_id", p.id)).count ?? 0;
    const [a, b, c, d] = await Promise.all([count("classes"), count("ebooks"), count("prompts"), count("tutorials")]);
    tiles = [{ label: "Kelas saya", value: a }, { label: "eBook saya", value: b }, { label: "Prompt saya", value: c }, { label: "Tutorial saya", value: d }];
  } else {
    const { data } = await supabase.rpc("admin_stats");
    const s = (data ?? {}) as Stats;
    tiles = [
      { label: "Jumlah ahli", value: s.members_total ?? 0, hint: `${s.members_active ?? 0} aktif` },
      { label: "Menunggu kelulusan", value: s.members_pending ?? 0 },
      { label: "Rakaman kelas", value: s.classes ?? 0 },
      { label: "eBook", value: s.ebooks ?? 0 },
      { label: "Prompt", value: s.prompts ?? 0 },
      { label: "Tutorial", value: s.tutorials ?? 0 },
      { label: "Penonton aktif (30 hari)", value: s.watchers_30d ?? 0 },
      ...(p.role === "super_admin" ? [
        { label: "Bayaran menunggu", value: s.purchases_pending ?? 0 },
        { label: "Jumlah bayaran disahkan", value: formatRM(s.revenue ?? 0), hint: `${s.purchases_paid ?? 0} transaksi` },
      ] : []),
    ];
  }
  return (
    <>
      <PageTitle title="Statistik asas">Ringkasan platform Claude Smart Circle.</PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="card p-5">
            <p className="text-sm text-navy/55">{t.label}</p>
            <p className="mt-2 text-3xl font-extrabold">{t.value}</p>
            {t.hint && <p className="mt-1 text-xs text-navy/50">{t.hint}</p>}
          </div>
        ))}
      </div>
    </>
  );
}
