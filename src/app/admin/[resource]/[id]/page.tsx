import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireProfile, STAFF_ROLES } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getResource } from "@/lib/resources";
import { PageTitle } from "@/components/dashboard/ui";
import { ResourceForm } from "@/components/admin/ResourceForm";

export const dynamic = "force-dynamic";

export default async function ResourceEdit({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  const res = getResource(resource);
  if (!res) notFound();
  const p = await requireProfile(`/admin/${resource}/${id}`);
  if (!res.roles.includes(p.role)) redirect("/admin");
  const isNew = id === "new";
  if (isNew && p.role === "coach" && !res.coachCanCreate) redirect(`/admin/${resource}`);
  const supabase = await createClient();

  let record: Record<string, unknown> | null = null;
  if (!isNew) {
    const { data } = await supabase.from(res.table).select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    record = data;
    if (p.role === "coach" && res.scope === "owner" && data.owner_id !== p.id) redirect(`/admin/${resource}`);
  }
  const [{ data: cats }, { data: coaches }, { data: users }] = await Promise.all([
    supabase.from("categories").select("id,name,type").order("name"),
    supabase.from("coaches").select("id,name").order("name"),
    p.role === "super_admin" ? supabase.from("profiles").select("id,full_name,email").eq("role", "coach") : Promise.resolve({ data: [] }),
  ]);
  const recordId = isNew ? crypto.randomUUID() : id;

  return (
    <>
      <Link href={`/admin/${res.key}`} className="text-sm font-semibold text-brand-dark hover:underline">← {res.label}</Link>
      <div className="mt-3"><PageTitle title={isNew ? `Tambah ${res.singular}` : `Edit ${res.singular}`} /></div>
      <div className="max-w-3xl">
        <ResourceForm resource={res} record={record} recordId={recordId} isNew={isNew}
          canStaffFields={p.role === "super_admin" || (STAFF_ROLES.includes(p.role) && res.scope !== "coach_self" && res.scope !== "coach_service")}
          lockCoach={p.role === "coach"}
          options={{
            categories: (cats ?? []).map((c) => ({ value: c.id, label: c.name, type: c.type })),
            coaches: (coaches ?? []).map((c) => ({ value: c.id, label: c.name })),
            users: ((users ?? []) as { id: string; full_name: string | null; email: string | null }[]).map((u) => ({ value: u.id, label: `${u.full_name ?? ""} (${u.email})` })),
          }} />
      </div>
    </>
  );
}
