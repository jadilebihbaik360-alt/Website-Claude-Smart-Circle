"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { grantAccess, setPurchaseStatus } from "@/app/admin/actions";

export function PurchaseActions({ id, status, amount }: { id: string; status: string; amount: number }) {
  const router = useRouter();
  const [amt, setAmt] = useState(String(amount));
  const [ref, setRef] = useState("");
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [pending, start] = useTransition();
  const run = (s: string) => start(async () => {
    const r = await setPurchaseStatus(id, s, Number(amt), ref || undefined);
    if (r.error) setErr(r.error); else { setErr(""); setInfo(r.notice ?? ""); router.refresh(); }
  });
  return (
    <div className="space-y-2">
      {status === "pending" && (
        <div className="flex flex-wrap items-center gap-2">
          <input type="number" min={0} step="any" value={amt} onChange={(e) => setAmt(e.target.value)} className="input !w-24 !py-1.5 text-xs" aria-label="Jumlah (RM)" />
          <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="No. rujukan" className="input !w-32 !py-1.5 text-xs" aria-label="No. rujukan" />
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {status !== "paid" && <button disabled={pending} className="btn-primary btn-sm" onClick={() => run("paid")}>Sahkan bayaran</button>}
        {status === "pending" && <button disabled={pending} className="btn-outline btn-sm" onClick={() => run("failed")}>Tolak</button>}
        {status === "paid" && <button disabled={pending} className="btn-outline btn-sm" onClick={() => confirm("Tarik balik akses & tandakan dikembalikan?") && run("refunded")}>Refund / tarik balik</button>}
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}
      {info && <p className={`text-xs ${info.includes("tidak dihantar") ? "text-amber-600" : "text-emerald-600"}`}>{info}</p>}
    </div>
  );
}

type Item = { id: string; title: string; type: string };
export function GrantForm({ users, items }: { users: { id: string; label: string }[]; items: Item[] }) {
  const router = useRouter();
  const [user, setUser] = useState(""); const [type, setType] = useState("ebook"); const [item, setItem] = useState("");
  const [amount, setAmount] = useState("0"); const [notes, setNotes] = useState(""); const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); start(async () => {
      const r = await grantAccess(user, type, item, Number(amount) || 0, notes);
      setMsg(r.error ?? r.notice ?? "Akses diberikan."); if (r.ok) { setItem(""); router.refresh(); } }); }}>
      <h2 className="text-lg">Beri akses secara manual</h2>
      <p className="text-sm text-navy/60">Untuk bayaran di luar sistem (cth. pindahan bank) atau akses percuma khas. Rekod 'paid' dicipta supaya akses sah.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label" htmlFor="g-user">Ahli</label><select id="g-user" className="input" value={user} onChange={(e) => setUser(e.target.value)} required><option value="">Pilih ahli…</option>{users.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}</select></div>
        <div><label className="label" htmlFor="g-type">Jenis</label><select id="g-type" className="input" value={type} onChange={(e) => { setType(e.target.value); setItem(""); }}>{[["ebook", "eBook"], ["class", "Kelas"], ["tutorial", "Tutorial"], ["prompt", "Prompt"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="g-item">Item (premium)</label><select id="g-item" className="input" value={item} onChange={(e) => setItem(e.target.value)} required><option value="">Pilih item…</option>{items.filter((i) => i.type === type).map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}</select></div>
        <div><label className="label" htmlFor="g-amt">Jumlah dibayar (RM)</label><input id="g-amt" type="number" min={0} step="any" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
        <div><label className="label" htmlFor="g-notes">Nota</label><input id="g-notes" className="input" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={300} /></div>
      </div>
      {msg && <p className="text-sm text-navy/70" role="status">{msg}</p>}
      <button className="btn-navy" disabled={pending}>{pending ? "Memproses…" : "Beri akses"}</button>
    </form>
  );
}
