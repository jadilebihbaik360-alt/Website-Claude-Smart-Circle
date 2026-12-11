"use client";
import { useActionState } from "react";
import { Lock, Hourglass } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { requestPurchase, type PurchaseState } from "@/app/dashboard/actions";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import type { ItemType } from "@/types/db";

export function PurchaseBox({ type, id, priceMode, price, pending, pendingAmount, instructions, contactWhatsapp, title }: {
  type: ItemType; id: string; priceMode: "fixed" | "pwyw"; price: number | null;
  pending: boolean; pendingAmount?: number; instructions: string; contactWhatsapp: string; title: string;
}) {
  const [state, action, busy] = useActionState<PurchaseState, FormData>(requestPurchase, {});
  const requested = pending || state.ok;
  const min = Number(price ?? 0);

  return (
    <div className="card border-brand/30 bg-gradient-to-br from-brand-light/60 to-white p-6">
      <div className="flex items-center gap-2 text-sm font-bold text-brand-dark">
        {requested ? <Hourglass size={16} /> : <Lock size={16} />} Kandungan Premium
      </div>
      {requested ? (
        <div className="mt-3 space-y-3">
          <p className="text-sm text-navy/75">
            Permintaan anda{pendingAmount ? ` (RM${pendingAmount})` : ""} telah direkodkan dan <b>menunggu pengesahan bayaran</b>. Akses dibuka selepas admin mengesahkan pembayaran.
          </p>
          <div className="prose-cs rounded-xl bg-white p-4 text-sm"><ReactMarkdown>{instructions}</ReactMarkdown></div>
          <WhatsAppButton phone={contactWhatsapp} text={`Salam, saya telah membuat permintaan untuk "${title}" dan ingin mengesahkan bayaran.`} label="Hubungi untuk pengesahan" className="btn-navy btn-sm" />
        </div>
      ) : (
        <form action={action} className="mt-3 space-y-3">
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="id" value={id} />
          {price === null ? (
            <p className="text-sm text-navy/70">Harga akan disahkan oleh admin. Hantar permintaan untuk meneruskan.</p>
          ) : priceMode === "pwyw" ? (
            <div>
              <label htmlFor={`amt-${id}`} className="label">Jumlah sumbangan (RM) — bermula RM{min}</label>
              <input id={`amt-${id}`} name="amount" type="number" min={min} step="1" defaultValue={min} required className="input max-w-[180px]" />
              <p className="mt-1 text-xs text-navy/50">Bayaran mengikut kemampuan anda.</p>
            </div>
          ) : (
            <p className="text-lg font-bold">RM{min}</p>
          )}
          {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
          <button className="btn-primary" disabled={busy}>{busy ? "Menghantar…" : "Minta Akses / Beli"}</button>
        </form>
      )}
    </div>
  );
}
