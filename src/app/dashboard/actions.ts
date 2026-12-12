"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { ITEM_TABLE } from "@/lib/content";
import type { ItemType } from "@/types/db";

export type PurchaseState = { error?: string; ok?: boolean; purchaseId?: string; amount?: number };

const schema = z.object({
  type: z.enum(["class", "ebook", "prompt", "tutorial"]),
  id: z.string().uuid(),
  amount: z.coerce.number().min(0).max(100000).optional(),
});

/**
 * Cipta permintaan pembelian ('pending'). Akses premium TIDAK diberikan di sini:
 * ia hanya terbuka selepas rekod bertukar 'paid' (admin atau webhook gateway).
 */
export async function requestPurchase(_: PurchaseState, fd: FormData): Promise<PurchaseState> {
  const parsed = schema.safeParse({ type: fd.get("type"), id: fd.get("id"), amount: fd.get("amount") || undefined });
  if (!parsed.success) return { error: "Permintaan tidak sah." };
  const { type, id } = parsed.data;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sila log masuk semula." };

  const { data: item } = await supabase.from(ITEM_TABLE[type as ItemType])
    .select("id,access_level,price_mode,price,can_view").eq("id", id).maybeSingle();
  if (!item || item.access_level !== "premium") return { error: "Item tidak dijumpai atau tidak memerlukan bayaran." };
  if (item.can_view) return { error: "Anda sudah mempunyai akses." };

  const min = Number(item.price ?? 0);
  let amount = parsed.data.amount ?? min;
  if (item.price_mode === "fixed") amount = min;
  else if (amount < min) return { error: `Jumlah minimum ialah RM${min}.` };

  const { data: existing } = await supabase.from("purchases").select("id")
    .eq("user_id", user.id).eq("item_type", type).eq("item_id", id).eq("status", "pending").maybeSingle();
  const { data: row, error } = existing
    ? await supabase.from("purchases").update({ amount }).eq("id", existing.id).select("id").single()
    : await supabase.from("purchases").insert({ user_id: user.id, item_type: type, item_id: id, amount, status: "pending", provider: "manual" }).select("id").single();
  if (error || !row) return { error: "Gagal membuat permintaan. Cuba lagi." };
  revalidatePath("/dashboard", "layout");
  return { ok: true, purchaseId: row.id, amount };
}

/** Simpan laluan bukti pembayaran yang telah dimuat naik ke bucket payment-proofs. */
export async function submitProof(purchaseId: string, path: string): Promise<{ ok?: boolean; error?: string }> {
  if (!z.string().uuid().safeParse(purchaseId).success) return { error: "Permintaan tidak sah." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sila log masuk semula." };
  if (!path.startsWith(`${user.id}/${purchaseId}/`)) return { error: "Fail tidak sah." };
  const { data, error } = await supabase.from("purchases").update({ proof_path: path })
    .eq("id", purchaseId).eq("user_id", user.id).eq("status", "pending").select("id");
  if (error) return { error: `Gagal menyimpan bukti pembayaran (${error.code}: ${error.message})` };
  if (!data?.length) return { error: "Gagal menyimpan bukti: rekod pembelian tidak ditemui atau sudah bukan berstatus menunggu. Muat semula halaman dan cuba lagi." };
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}
