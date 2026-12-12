import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getResource } from "@/lib/resources";
import { formatDate, formatRM } from "@/lib/utils";
import { PageTitle } from "@/components/dashboard/ui";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ImportPromptsButton } from "@/components/admin/ImportPromptsButton";

export const dynamic = "force-dynamic";
const BADGE: Record<string, string> = { published: "badge-green", draft: "badge", free: "badge-green", premium: "badge-orange", coaching: "badge-orange", product: "badge" };
const LABEL: Record<string, string> = { published: "Diterbitkan", draft: "Draf", free: "Free", premium: "Premium", coaching: "Coaching", product: "Product" };

export default async function ResourceList({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const res = getResource(resource);
  if (!res) notFound();
  const p = await requireProfile(`/admin/${resource}`);
  if (!res.roles.includes(p.role)) redirect("/admin");
  const supabase = await createClient();

  let q = supabase.from(res.table).select("*").order(res.orderBy.column, { ascending: res.orderBy.ascending ?? false });
  if (p.role === "coach") {
    if (res.scope === "coach_self") q = q.eq("user_id", p.id);
    else if (res.scope === "coach_service") {
      const { data: mine } = await supabase.from("coaches").select("id").eq("user_id", p.id);
      q = q.in("coach_id", (mine ?? []).map((c) => c.id).concat("00000000-0000-0000-0000-000000000000"));
    }
  }
  const [{ data }, { data: cats }, { data: coaches }] = await Promise.all([
    q, supabase.from("categories").select("id,name"), supabase.from("coaches").select("id,name"),
  ]);
  const rows = (data ?? []) as Record<string, unknown>[];
  const catName = new Map((cats ?? []).map((c) => [c.id, c.name]));
  const coachName = new Map((coaches ?? []).map((c) => [c.id, c.name]));
  const canCreate = p.role !== "coach" ? res.scope !== "coach_self" : res.coachCanCreate;
  const canDelete = !(p.role === "coach" && res.scope === "coach_self");

  return (
    <>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0"><PageTitle title={res.label}>{res.description}</PageTitle></div>
        {canCreate && <Link href={`/admin/${res.key}/new`} className="btn-primary"><Plus size={16} /> Tambah {res.singular}</Link>}
      </div>
      {res.key === "prompts" && p.role === "super_admin" && <ImportPromptsButton />}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-navy/10 bg-mist/60 text-xs uppercase tracking-wide text-navy/50">
            <tr>{res.columns.map((c) => <th key={c.name} className="px-4 py-3 font-semibold">{c.label}</th>)}<th className="px-4 py-3" /></tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const id = String(r.id);
              const mine = p.role !== "coach" || res.scope !== "owner" || r.owner_id === p.id;
              return (
                <tr key={id} className="border-b border-navy/5 last:border-0 hover:bg-mist/40">
                  {res.columns.map((c, i) => {
                    const v = r[c.name];
                    let cell: React.ReactNode = v === null || v === undefined ? "—" : String(v);
                    if (c.kind === "date") cell = v ? formatDate(String(v)) : "—";
                    else if (c.kind === "bool") cell = v ? "✓" : "—";
                    else if (c.kind === "category") cell = catName.get(v as string) ?? "—";
                    else if (c.kind === "coach") cell = coachName.get(v as string) ?? "—";
                    else if (c.kind === "price") cell = v ? formatRM(v as number) : "—";
                    else if (c.kind === "badge") cell = <span className={BADGE[String(v)] ?? "badge"}>{LABEL[String(v)] ?? String(v)}</span>;
                    return <td key={c.name} className={`px-4 py-3 ${i === 0 ? "max-w-[280px] truncate font-semibold" : ""}`}>{cell}</td>;
                  })}
                  <td className="whitespace-nowrap px-4 py-2 text-right">
                    {mine ? <Link href={`/admin/${res.key}/${id}`} className="inline-flex rounded-lg p-2 text-navy/70 hover:bg-sky-50" aria-label="Edit" title="Edit"><Pencil size={16} /></Link>
                      : <span className="text-xs text-navy/40">Baca sahaja</span>}
                    {mine && canDelete && <DeleteButton resource={res.key} id={id} label={String(r[res.columns[0].name] ?? "rekod")} />}
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={res.columns.length + 1} className="px-4 py-10 text-center text-navy/50">Belum ada rekod.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
