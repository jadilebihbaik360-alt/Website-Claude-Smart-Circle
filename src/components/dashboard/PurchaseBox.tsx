"use client";
import { useActionState, useRef, useState } from "react";
import { Lock, Upload, CheckCircle2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { requestPurchase, submitProof, type PurchaseState } from "@/app/dashboard/actions";
import { createClient } from "@/lib/supabase/client";
import { CopyButton } from "./CopyButton";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { publicUrl } from "@/lib/utils";
import type { PayInfo } from "@/lib/settings";
import type { ItemType } from "@/types/db";

export type PendingInfo = { id: string; amount: number; hasProof: boolean };

export function PurchaseBox({ type, id, priceMode, price, pending, pay, userId, title }: {
  type: ItemType; id: string; priceMode: "fixed" | "pwyw"; price: number | null;
  pending?: PendingInfo; pay: PayInfo; userId: string; title: string;
}) {
  const [state, action, busy] = useActionState<PurchaseState, FormData>(requestPurchase, {});
  const purchaseId = pending?.id ?? state.purchaseId;
  const amountDue = pending?.amount ?? state.amount;
  const min = Number(price ?? 0);

  return (
    <div className="card border-brand/30 bg-gradient-to-br from-brand-light/60 to-white p-6">
      <div className="flex items-center gap-2 text-sm font-bold text-brand-dark"><Lock size={16} /> Kandungan Premium</div>
      {purchaseId ? (
        <PaymentCard purchaseId={purchaseId} amount={amountDue} hasProof={!!pending?.hasProof} pay={pay} userId={userId} title={title} />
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
          <button className="btn-primary" disabled={busy}>{busy ? "Menghantar…" : "Teruskan ke pembayaran"}</button>
        </form>
      )}
      {!purchaseId && (
        <div className="mt-4 border-t border-navy/10 pt-4 text-sm text-navy/65">
          <p className="mb-2">Sistem sesak atau tidak dapat meneruskan? Hubungi admin terus, kami bantu siapkan akses anda.</p>
          <WhatsAppButton phone={pay.whatsapp} className="btn-outline btn-sm" label="Hubungi admin di WhatsApp"
            text={`Salam admin, saya mahu dapatkan "${title}". Pautan: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${ITEM_PATH[type] ?? "/dashboard"}${ITEM_PATH[type] && type !== "prompt" ? `/${id}` : ""}`} />
        </div>
      )}
    </div>
  );
}

const MAX_PDF_BYTES = 10 * 1024 * 1024;
const EXT_TYPE: Record<string, string> = { pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic" };

/** Tentukan jenis fail (sesetengah telefon beri type kosong), kecilkan gambar besar, tolak fail lain. */
async function prepareProof(file: File): Promise<File> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const type = file.type || EXT_TYPE[ext] || "";
  if (type === "application/pdf") {
    if (file.size > MAX_PDF_BYTES) throw new Error("PDF terlalu besar (maks 10MB). Hantar tangkapan skrin sebaliknya.");
    return new File([file], file.name, { type });
  }
  if (!type.startsWith("image/")) throw new Error("Hanya gambar (JPG/PNG) atau PDF dibenarkan.");
  if (type === "image/heic") return new File([file], file.name, { type });
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    if (blob) return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch { /* guna fail asal jika pelayar tidak sokong */ }
  if (file.size > MAX_PDF_BYTES) throw new Error("Gambar terlalu besar (maks 10MB).");
  return new File([file], file.name, { type });
}

const ITEM_PATH: Record<string, string> = { ebook: "/dashboard/ebooks", class: "/dashboard/classes", tutorial: "/dashboard/tutorials", prompt: "/dashboard/prompts" };

function PaymentCard({ purchaseId, amount, hasProof, pay, userId, title }: {
  purchaseId: string; amount?: number; hasProof: boolean; pay: PayInfo; userId: string; title: string;
}) {
  const supabase = useRef(createClient()).current;
  const [sent, setSent] = useState(hasProof);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function upload(picked?: File) {
    if (!picked) return;
    setBusy(true); setErr("");
    try {
      const file = await prepareProof(picked);
      const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(-60);
      const path = `${userId}/${purchaseId}/${Date.now()}-${safeName}`;
      const up = await supabase.storage.from("payment-proofs").upload(path, file, { contentType: file.type });
      if (up.error) throw new Error(`Muat naik gagal (${up.error.message})`);
      const r = await submitProof(purchaseId, path);
      if (r.error) throw new Error(r.error);
      setSent(true);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Muat naik gagal. Cuba lagi atau hantar bukti melalui WhatsApp.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-3 space-y-4">
      <p className="text-sm text-navy/75">
        Jumlah bayaran: <b className="text-lg text-navy">RM{amount ?? "—"}</b>
      </p>
      <div className="grid gap-4 rounded-xl bg-white p-4 sm:grid-cols-[1fr_auto]">
        <dl className="space-y-3 text-sm">
          <div><dt className="text-xs text-navy/50">Bank</dt><dd className="font-semibold">{pay.bank}</dd></div>
          <div><dt className="text-xs text-navy/50">Nama akaun</dt><dd className="font-semibold">{pay.accountName}</dd></div>
          <div><dt className="text-xs text-navy/50">No. akaun</dt>
            <dd className="flex flex-wrap items-center gap-2 font-semibold tracking-wide">{pay.accountNumber}
              <CopyButton text={pay.accountNumber} label="Salin" className="btn-outline btn-sm !px-2.5 !py-1" /></dd></div>
        </dl>
        {pay.qr && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={publicUrl(pay.qr)} alt="QR pembayaran" className="mx-auto w-44 rounded-xl ring-1 ring-navy/10" />
        )}
      </div>
      {pay.notes && <div className="prose-cs text-sm"><ReactMarkdown>{pay.notes}</ReactMarkdown></div>}

      {sent ? (
        <p className="flex items-start gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> Bukti pembayaran telah dihantar. Akses akan dibuka selepas admin mengesahkan bayaran.
        </p>
      ) : (
        <div className="rounded-xl border border-dashed border-brand/50 bg-white p-4">
          <p className="text-sm font-semibold">Muat naik bukti pembayaran</p>
          <p className="mb-3 text-xs text-navy/55">Screenshot / resit (gambar atau PDF).</p>
          <label className={`btn-primary btn-sm cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
            <Upload size={14} /> {busy ? "Memuat naik…" : "Pilih fail bukti"}
            <input type="file" className="sr-only" accept="image/*,application/pdf,.pdf,.jpg,.jpeg,.png,.heic,.webp" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {err && <p className="mt-2 text-xs text-red-600" role="alert">{err}</p>}
        </div>
      )}
      <WhatsAppButton phone={pay.whatsapp} text={`Salam, saya telah membuat bayaran untuk "${title}".`} label="Hubungi admin (pilihan)" className="btn-outline btn-sm" />
    </div>
  );
}
