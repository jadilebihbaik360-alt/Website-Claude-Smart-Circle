"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveRecord } from "@/app/admin/actions";
import { isVisible } from "@/lib/resource-schema";
import type { Resource } from "@/lib/resources";
import { FileField } from "./FileField";

type Opt = { value: string; label: string };
export type FormOptions = { categories: (Opt & { type: string })[]; coaches: Opt[]; users: Opt[] };

export function ResourceForm({ resource, record, recordId, isNew, options, canStaffFields, lockCoach }: {
  resource: Resource; record: Record<string, unknown> | null; recordId: string; isNew: boolean;
  options: FormOptions; canStaffFields: boolean; lockCoach: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [values, setValues] = useState<Record<string, unknown>>(() =>
    Object.fromEntries(resource.fields.map((f) => [f.name, record?.[f.name] ?? f.default ?? (f.type === "images" ? [] : f.type === "checkbox" ? false : "")])));
  const set = (n: string, v: unknown) => setValues((p) => ({ ...p, [n]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(""); setErrors({});
    start(async () => {
      const r = await saveRecord(resource.key, recordId, isNew, values);
      if (r.ok) { router.push(`/admin/${resource.key}`); router.refresh(); return; }
      setErrors(r.errors ?? {}); setMsg(r.error ?? "Gagal menyimpan.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  return (
    <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8" noValidate>
      {msg && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{msg}</p>}
      {resource.fields.map((f) => {
        if (f.staffOnly && !canStaffFields) return null;
        if (f.name === "coach_id" && lockCoach) return null;
        if (!isVisible(f, values)) return null;
        const id = `f-${f.name}`; const v = values[f.name]; const err = errors[f.name];
        let control: React.ReactNode;
        switch (f.type) {
          case "textarea":
            control = <textarea id={id} className="input min-h-[120px] font-[inherit]" rows={f.name === "prompt_text" || f.name === "steps" ? 10 : 4} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} />; break;
          case "select":
            control = <select id={id} className="input" value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)}>{f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>; break;
          case "category":
            control = <select id={id} className="input" value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)}><option value="">— Tiada kategori —</option>{options.categories.filter((c) => c.type === f.categoryType).map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select>; break;
          case "coach":
            control = <select id={id} className="input" value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)}><option value="">— Belum ditetapkan —</option>{options.coaches.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select>; break;
          case "user":
            control = <select id={id} className="input" value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)}><option value="">— Tiada —</option>{options.users.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select>; break;
          case "checkbox":
            control = <label className="flex items-center gap-2 text-sm"><input id={id} type="checkbox" className="h-4 w-4 accent-[#E87932]" checked={!!v} onChange={(e) => set(f.name, e.target.checked)} /> {f.label}</label>; break;
          case "image": case "images": case "file":
            control = <FileField kind={f.type} prefix={resource.prefix} recordId={recordId} accept={f.accept} value={v as string | string[] | null} onChange={(nv) => set(f.name, nv)} />; break;
          case "number":
            control = <input id={id} type="number" min={0} step="any" className="input max-w-[200px]" value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} />; break;
          case "date":
            control = <input id={id} type="date" className="input max-w-[220px]" value={String(v ?? "").slice(0, 10)} onChange={(e) => set(f.name, e.target.value)} />; break;
          case "datetime": {
            const d = v ? new Date(String(v)) : null;
            const local = d && !Number.isNaN(+d) ? new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
            control = <input id={id} type="datetime-local" className="input max-w-[260px]" value={local} onChange={(e) => set(f.name, e.target.value ? new Date(e.target.value).toISOString() : "")} />; break;
          }
          default:
            control = <input id={id} type={f.type === "url" ? "url" : f.type === "tel" ? "tel" : "text"} className="input" placeholder={f.placeholder} value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} />;
        }
        return (
          <div key={f.name}>
            {f.type !== "checkbox" && <label htmlFor={id} className="label">{f.label}{f.required && <span className="text-brand"> *</span>}</label>}
            {control}
            {f.help && <p className="mt-1 text-xs text-navy/50">{f.help}</p>}
            {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
          </div>
        );
      })}
      <div className="flex gap-3 border-t border-navy/10 pt-5">
        <button className="btn-primary" disabled={pending}>{pending ? "Menyimpan…" : isNew ? `Tambah ${resource.singular}` : "Simpan perubahan"}</button>
        <button type="button" className="btn-outline" onClick={() => router.push(`/admin/${resource.key}`)}>Batal</button>
      </div>
    </form>
  );
}
