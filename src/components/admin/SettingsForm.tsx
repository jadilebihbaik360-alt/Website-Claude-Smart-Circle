"use client";
import { useState, useTransition } from "react";
import { saveSettings } from "@/app/admin/actions";
import type { SettingDef } from "@/lib/settings";

export function SettingsForm({ defs, values }: { defs: SettingDef[]; values: Record<string, string> }) {
  const [v, setV] = useState(values);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const groups = Array.from(new Set(defs.map((d) => d.group)));
  return (
    <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await saveSettings(v); setMsg(r.error ?? "Tetapan disimpan."); }); }}>
      {groups.map((g) => (
        <section key={g} className="card space-y-4 p-6">
          <h2 className="text-lg">{g}</h2>
          {defs.filter((d) => d.group === g).map((d) => (
            <div key={d.key}>
              {d.type === "boolean" ? (
                <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-[#E87932]" checked={v[d.key] === "true"} onChange={(e) => setV({ ...v, [d.key]: e.target.checked ? "true" : "false" })} /> {d.label}</label>
              ) : (
                <>
                  <label htmlFor={d.key} className="label">{d.label}</label>
                  {d.type === "textarea"
                    ? <textarea id={d.key} className="input" rows={4} value={v[d.key] ?? ""} onChange={(e) => setV({ ...v, [d.key]: e.target.value })} />
                    : <input id={d.key} type={d.type === "url" ? "url" : "text"} className="input" value={v[d.key] ?? ""} onChange={(e) => setV({ ...v, [d.key]: e.target.value })} />}
                </>
              )}
              {d.help && <p className="mt-1 text-xs text-navy/50">{d.help}</p>}
            </div>
          ))}
        </section>
      ))}
      <div className="sticky bottom-4 flex items-center gap-3 rounded-2xl bg-white/90 p-3 shadow-soft backdrop-blur">
        <button className="btn-primary" disabled={pending}>{pending ? "Menyimpan…" : "Simpan tetapan"}</button>
        {msg && <span className="text-sm text-navy/70" role="status">{msg}</span>}
      </div>
    </form>
  );
}
