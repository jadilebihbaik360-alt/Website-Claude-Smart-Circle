"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { importBankPrompts } from "@/app/admin/actions";

export function ImportPromptsButton() {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="mb-6 rounded-xl border border-brand/30 bg-brand/5 p-4 text-sm">
      <p className="font-semibold text-navy">Import 50 Power Prompts (Bank Prompt CSC)</p>
      <p className="mt-1 text-navy/70">Masukkan 50 prompt daripada PDF sekali gus. 8 prompt (satu setiap bab) ditetapkan <b>Percuma</b>, 42 lagi <b>Premium</b>. Aman ditekan berulang kali; tajuk yang sudah ada dilangkau.</p>
      <button className="btn-primary btn-sm mt-3" disabled={pending}
        onClick={() => confirm("Import 50 prompt ke Bank Prompt?") && start(async () => {
          const r = await importBankPrompts();
          setMsg(r.error ?? `Siap: ${r.added} ditambah, ${r.skipped} dilangkau.`);
          if (r.ok) router.refresh();
        })}>
        <Download size={14} /> {pending ? "Mengimport…" : "Import 50 prompt"}
      </button>
      {msg && <p className={`mt-2 text-xs ${msg.startsWith("Siap") ? "text-emerald-600" : "text-red-600"}`}>{msg}</p>}
    </div>
  );
}
