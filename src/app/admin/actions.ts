"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, STAFF_ROLES } from "@/lib/auth";
import { getResource } from "@/lib/resources";
import { parsePayload } from "@/lib/resource-schema";
import { SETTING_DEFS, getSettings } from "@/lib/settings";
import bankPrompts from "@/data/csc-bank-prompt.json";
import { sendMail, approvalEmail, premiumEmail, accessEmail } from "@/lib/mail";

export type SaveResult = { ok?: boolean; error?: string; notice?: string; errors?: Record<string, string> };

async function ownCoachIds(supabase: Awaited<ReturnType<typeof createClient>>, uid: string) {
  const { data } = await supabase.from("coaches").select("id").eq("user_id", uid);
  return (data ?? []).map((c) => c.id as string);
}

export async function saveRecord(resourceKey: string, id: string, isNew: boolean, raw: Record<string, unknown>): Promise<SaveResult> {
  const res = getResource(resourceKey);
  if (!res || !z.string().uuid().safeParse(id).success) return { error: "Permintaan tidak sah." };
  const profile = await requireProfile("/admin");
  if (!res.roles.includes(profile.role)) return { error: "Anda tidak dibenarkan." };
  const isStaff = STAFF_ROLES.includes(profile.role);
  const isSuper = profile.role === "super_admin";
  if (isNew && profile.role === "coach" && !res.coachCanCreate) return { error: "Anda tidak dibenarkan menambah rekod ini." };

  const parsed = parsePayload(res, id, raw, { isStaff: isStaff || (isSuper) });
  if (!parsed.data) return { errors: parsed.errors, error: "Sila semak medan yang ditanda." };
  const data = parsed.data;
  const supabase = await createClient();

  if (profile.role === "coach" && res.scope === "coach_service") {
    const mine = await ownCoachIds(supabase, profile.id);
    if (mine.length === 0) return { error: "Profil coach anda belum dipautkan oleh admin." };
    if (isNew) data.coach_id = mine[0];
    delete data.sort_order;
  }
  if (res.scope === "owner" && isNew) data.owner_id = profile.id;

  const { data: written, error } = isNew
    ? await supabase.from(res.table).insert({ id, ...data }).select("id")
    : await supabase.from(res.table).update(data).eq("id", id).select("id");
  if (!error && !written?.length) return { error: "Anda tidak dibenarkan mengubah rekod ini." };
  if (error) {
    if (error.code === "23505") return { error: "Rekod dengan nilai ini sudah wujud." };
    console.error("saveRecord", res.key, error.code, error.message);
    return { error: error.code === "42501" && !/permission denied for/.test(error.message) ? "Anda tidak dibenarkan mengubah rekod ini." : `Gagal menyimpan (${error.code}: ${error.message})` };
  }
  revalidatePath(`/admin/${res.key}`);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteRecord(resourceKey: string, id: string): Promise<SaveResult> {
  const res = getResource(resourceKey);
  if (!res || !z.string().uuid().safeParse(id).success) return { error: "Permintaan tidak sah." };
  const profile = await requireProfile("/admin");
  if (!res.roles.includes(profile.role)) return { error: "Anda tidak dibenarkan." };
  if (profile.role === "coach" && res.scope === "coach_self") return { error: "Coach tidak boleh memadam profil." };
  const supabase = await createClient();

  // Padam fail storan berkaitan (best-effort) sebelum rekod dipadam
  const { data: row } = await supabase.from(res.table).select("*").eq("id", id).maybeSingle();
  if (!row) return { error: "Rekod tidak dijumpai atau tiada kebenaran." };
  const { error } = await supabase.from(res.table).delete().eq("id", id);
  if (error) return { error: "Gagal memadam. Rekod mungkin mempunyai kebergantungan." };

  for (const f of res.fields) {
    const v = (row as Record<string, unknown>)[f.name];
    const paths = (f.type === "images" ? (v as string[]) : [v as string]).filter((p) => typeof p === "string" && p.startsWith(`${res.prefix}/`));
    if (paths.length) await supabase.storage.from(f.type === "file" ? "protected-media" : "public-media").remove(paths);
  }
  revalidatePath(`/admin/${res.key}`);
  return { ok: true };
}

// ---------- Super Admin ----------
async function superOnly() {
  const p = await requireProfile("/admin");
  if (p.role !== "super_admin") throw new Error("forbidden");
  return p;
}

export async function updateUser(userId: string, role: string, status: string, isPremium = false): Promise<SaveResult> {
  const me = await superOnly();
  const parsed = z.object({
    userId: z.string().uuid(),
    role: z.enum(["super_admin", "content_manager", "coach", "member"]),
    status: z.enum(["pending", "active", "suspended"]),
    isPremium: z.boolean(),
  }).safeParse({ userId, role, status, isPremium });
  if (!parsed.success) return { error: "Data tidak sah." };
  if (parsed.data.userId === me.id && (parsed.data.role !== "super_admin" || parsed.data.status !== "active"))
    return { error: "Anda tidak boleh menurunkan peranan / menggantung akaun sendiri." };
  const supabase = await createClient();
  const { data: before } = await supabase.from("profiles").select("status, email, full_name, is_premium").eq("id", parsed.data.userId).maybeSingle();
  const { error } = await supabase.from("profiles").update({ role: parsed.data.role, status: parsed.data.status, is_premium: parsed.data.isPremium }).eq("id", parsed.data.userId);
  if (error) return { error: "Gagal mengemas kini pengguna." };
  revalidatePath("/admin/users");
  // Auto e-mel makluman apabila akaun BARU diluluskan (pending -> active)
  if (before?.status === "pending" && parsed.data.status === "active" && before.email) {
    const s = await getSettings();
    const m = approvalEmail(s, before.full_name ?? "");
    const r = await sendMail({ to: before.email, ...m });
    if (!r.sent) return { ok: true, notice: `Diluluskan, tetapi e-mel makluman tidak dihantar (${r.reason}).` };
    return { ok: true, notice: "Diluluskan & e-mel makluman dihantar." };
  }
  if (!before?.is_premium && parsed.data.isPremium && before?.email) {
    const s = await getSettings();
    const r = await sendMail({ to: before.email, ...premiumEmail(s, before.full_name ?? "") });
    return { ok: true, notice: r.sent ? "Disimpan & e-mel Premium dihantar." : `Disimpan, tetapi e-mel tidak dihantar (${r.reason}).` };
  }
  return { ok: true };
}


const ITEM_TABLE: Record<string, string> = { class: "classes", ebook: "ebooks", prompt: "prompts", tutorial: "tutorials" };
async function notifyAccess(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, itemType: string, itemId: string, amount: number): Promise<string> {
  const [{ data: u }, { data: item }] = await Promise.all([
    supabase.from("profiles").select("email, full_name").eq("id", userId).maybeSingle(),
    supabase.from(ITEM_TABLE[itemType]).select("title").eq("id", itemId).maybeSingle(),
  ]);
  if (!u?.email) return "Disahkan (e-mel ahli tiada).";
  const s = await getSettings();
  const r = await sendMail({ to: u.email, ...accessEmail(s, { name: u.full_name ?? "", itemType, itemId, title: (item as { title?: string } | null)?.title ?? "kandungan", amount }) });
  return r.sent ? "Disahkan & e-mel makluman dihantar kepada ahli." : `Disahkan, tetapi e-mel tidak dihantar (${r.reason}).`;
}

export async function setPurchaseStatus(purchaseId: string, status: string, amount?: number, reference?: string): Promise<SaveResult> {
  await superOnly();
  const parsed = z.object({
    id: z.string().uuid(), status: z.enum(["pending", "paid", "failed", "refunded"]),
    amount: z.number().min(0).max(1_000_000).optional(), reference: z.string().max(200).optional(),
  }).safeParse({ id: purchaseId, status, amount, reference });
  if (!parsed.success) return { error: "Data tidak sah." };
  const supabase = await createClient();
  const patch: Record<string, unknown> = { status: parsed.data.status, paid_at: parsed.data.status === "paid" ? new Date().toISOString() : null };
  if (parsed.data.amount !== undefined) patch.amount = parsed.data.amount;
  if (parsed.data.reference) patch.provider_ref = parsed.data.reference;
  const { data: before } = await supabase.from("purchases").select("status").eq("id", parsed.data.id).maybeSingle();
  const { data: row, error } = await supabase.from("purchases").update(patch).eq("id", parsed.data.id)
    .select("user_id,item_type,item_id,amount").maybeSingle();
  if (error) return { error: error.code === "23505" ? "Pengguna ini sudah mempunyai rekod 'paid' untuk item tersebut." : "Gagal mengemas kini." };
  revalidatePath("/admin/payments");
  if (row && before?.status !== "paid" && parsed.data.status === "paid")
    return { ok: true, notice: await notifyAccess(supabase, row.user_id, row.item_type, row.item_id, Number(row.amount)) };
  return { ok: true };
}

export async function grantAccess(userId: string, itemType: string, itemId: string, amount: number, notes: string): Promise<SaveResult> {
  await superOnly();
  const parsed = z.object({
    userId: z.string().uuid(), itemType: z.enum(["class", "ebook", "prompt", "tutorial"]), itemId: z.string().uuid(),
    amount: z.number().min(0).max(1_000_000), notes: z.string().max(300),
  }).safeParse({ userId, itemType, itemId, amount, notes });
  if (!parsed.success) return { error: "Sila lengkapkan pengguna dan item." };
  const supabase = await createClient();
  const d = parsed.data;
  const { error } = await supabase.from("purchases").insert({
    user_id: d.userId, item_type: d.itemType, item_id: d.itemId, amount: d.amount, status: "paid",
    provider: "manual", notes: d.notes || "Akses diberikan oleh admin", paid_at: new Date().toISOString(),
  });
  if (error) return { error: error.code === "23505" ? "Pengguna ini sudah mempunyai akses berbayar." : "Gagal memberi akses." };
  revalidatePath("/admin/payments");
  return { ok: true, notice: await notifyAccess(supabase, d.userId, d.itemType, d.itemId, d.amount) };
}

export async function saveSettings(values: Record<string, string>): Promise<SaveResult> {
  await superOnly();
  const allowed = new Set(SETTING_DEFS.map((d) => d.key));
  const rows = Object.entries(values).filter(([k]) => allowed.has(k)).map(([key, value]) => ({ key, value: String(value).slice(0, 20000), updated_at: new Date().toISOString() }));
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert(rows);
  if (error) { console.error("saveSettings", error.code, error.message); return { error: `Gagal menyimpan tetapan (${error.code}: ${error.message})` }; }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Import 50 Power Prompts (Bank Prompt CSC) ke modul Bank Prompt. Selamat diulang: melangkau tajuk yang sudah wujud. */
export async function importBankPrompts(): Promise<SaveResult & { added?: number; skipped?: number }> {
  const me = await superOnly();
  const supabase = await createClient();
  const [{ data: cats }, { data: existing }] = await Promise.all([
    supabase.from("categories").select("id,name").eq("type", "prompt"),
    supabase.from("prompts").select("title"),
  ]);
  const catId = new Map((cats ?? []).map((c) => [c.name, c.id as string]));
  const have = new Set((existing ?? []).map((e) => String(e.title).toLowerCase()));
  type BP = { category: string; title: string; level: string; tools: string; free: boolean; text: string; example_image?: string };
  const all = bankPrompts as BP[];
  // Kemas kini gambar contoh untuk prompt sedia ada yang belum ada gambar
  for (const b of all.filter((x) => x.example_image && have.has(x.title.toLowerCase())))
    await supabase.from("prompts").update({ example_image: b.example_image }).ilike("title", b.title).is("example_image", null);
  const rows = all
    .filter((b) => !have.has(b.title.toLowerCase()))
    .map((b) => ({
      title: b.title,
      description: `Tahap: ${b.level} · Guna di: ${b.tools}`,
      prompt_text: b.text,
      category_id: catId.get(b.category) ?? null,
      access_level: b.free ? "free" : "premium",
      price_mode: "fixed", price: null,
      example_image: b.example_image ?? null,
      status: "published", owner_id: me.id,
    }));
  if (rows.length === 0) { revalidatePath("/admin/prompts"); return { ok: true, added: 0, skipped: bankPrompts.length }; }
  const { error } = await supabase.from("prompts").insert(rows);
  if (error) return { error: `Gagal import (${error.code}: ${error.message})` };
  revalidatePath("/admin/prompts");
  return { ok: true, added: rows.length, skipped: bankPrompts.length - rows.length };
}
