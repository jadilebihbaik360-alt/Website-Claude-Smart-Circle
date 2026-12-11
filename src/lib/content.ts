import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, ItemType, Purchase } from "@/types/db";

export const ITEM_TABLE: Record<ItemType, string> = {
  class: "v_classes", ebook: "v_ebooks", prompt: "v_prompts", tutorial: "v_tutorials",
};

export async function categoriesOf(supabase: SupabaseClient, type: ItemType) {
  const { data } = await supabase.from("categories").select("*").eq("type", type).order("sort_order").order("name");
  return (data ?? []) as Category[];
}

/** Signed URL 1 jam untuk fail dalam bucket peribadi. Hanya berjaya jika RLS storan membenarkan. */
export async function signedUrl(supabase: SupabaseClient, path?: string | null, download?: string | boolean) {
  if (!path) return null;
  const { data } = await supabase.storage.from("protected-media").createSignedUrl(path, 3600, download ? { download } : undefined);
  return data?.signedUrl ?? null;
}

export async function myPurchases(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase.from("purchases").select("*").eq("user_id", userId);
  return (data ?? []) as Purchase[];
}

export function pendingFor(purchases: Purchase[], type: ItemType, id: string) {
  return purchases.find((p) => p.item_type === type && p.item_id === id && p.status === "pending");
}

export function priceLabel(a: { access_level: string; price_mode: string; price: number | null }) {
  if (a.access_level === "free") return "Percuma untuk ahli";
  if (a.price === null) return "Premium";
  const rm = `RM${Number(a.price)}`;
  return a.price_mode === "pwyw" ? `Bermula ${rm}` : rm;
}
