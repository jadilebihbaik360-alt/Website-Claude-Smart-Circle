"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteRecord } from "@/app/admin/actions";

export function DeleteButton({ resource, id, label }: { resource: string; id: string; label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  return (
    <>
      <button type="button" disabled={pending} aria-label={`Padam ${label}`} title="Padam"
        className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        onClick={() => {
          if (!confirm(`Padam "${label}"? Tindakan ini tidak boleh dibatalkan.`)) return;
          start(async () => { const r = await deleteRecord(resource, id); if (r.error) { setErr(r.error); alert(r.error); } else router.refresh(); });
        }}>
        <Trash2 size={16} />
      </button>
      {err && <span className="sr-only">{err}</span>}
    </>
  );
}
