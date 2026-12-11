"use client";
import { useState, useTransition } from "react";
import { updateUser } from "@/app/admin/actions";

const ROLES = [["member", "Member"], ["coach", "Coach"], ["content_manager", "Content Manager"], ["super_admin", "Super Admin"]];
const STATUSES = [["pending", "Menunggu"], ["active", "Aktif"], ["suspended", "Digantung"]];

export function UserRow({ user, isSelf }: { user: { id: string; full_name: string | null; email: string | null; phone: string | null; role: string; status: string; is_premium: boolean; created_at: string }; isSelf: boolean }) {
  const [role, setRole] = useState(user.role);
  const [status, setStatus] = useState(user.status);
  const [premium, setPremium] = useState(user.is_premium);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const dirty = role !== user.role || status !== user.status || premium !== user.is_premium;
  return (
    <tr className="border-b border-navy/5 last:border-0 align-middle">
      <td className="px-4 py-3"><p className="font-semibold">{user.full_name || "—"}</p><p className="text-xs text-navy/50">{user.email}{user.phone ? ` · ${user.phone}` : ""}</p></td>
      <td className="px-3 py-3">
        <select className="input !py-1.5 text-xs" value={role} onChange={(e) => setRole(e.target.value)} disabled={isSelf} aria-label="Peranan">
          {ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </td>
      <td className="px-3 py-3">
        <select className="input !py-1.5 text-xs" value={status} onChange={(e) => setStatus(e.target.value)} disabled={isSelf} aria-label="Status">
          {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </td>
      <td className="px-3 py-3">
        <label className="flex items-center gap-2 text-xs font-semibold">
          <input type="checkbox" checked={premium} onChange={(e) => setPremium(e.target.checked)} /> Premium
        </label>
      </td>
      <td className="px-4 py-3 text-right">
        {dirty ? (
          <button className="btn-primary btn-sm" disabled={pending} onClick={() => start(async () => { const r = await updateUser(user.id, role, status, premium); setMsg(r.error ?? r.notice ?? "Disimpan"); })}>
            {pending ? "…" : "Simpan"}
          </button>
        ) : msg ? <span className={`text-xs ${msg.startsWith("Disimpan") || msg.includes("dihantar.") ? "text-emerald-600" : msg.startsWith("Diluluskan,") ? "text-amber-600" : "text-red-600"}`}>{msg}</span> : isSelf ? <span className="text-xs text-navy/40">Anda</span> : null}
      </td>
    </tr>
  );
}
