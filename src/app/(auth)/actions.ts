"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: string; fields?: Record<string, string> };

const email = z.string().trim().toLowerCase().email("E-mel tidak sah");
const password = z.string().min(8, "Kata laluan sekurang-kurangnya 8 aksara").max(72);
const phone = z.string().trim().min(1, "No. telefon diperlukan").regex(/^[0-9+\-\s]{9,16}$/, "Nombor telefon tidak sah");

function safeNext(n: FormDataEntryValue | null) {
  const v = typeof n === "string" ? n : "";
  return v.startsWith("/") && !v.startsWith("//") ? v : "/dashboard";
}
function firstError(e: z.ZodError): FormState {
  const fields: Record<string, string> = {};
  e.issues.forEach((i) => { fields[String(i.path[0])] ??= i.message; });
  return { error: e.issues[0].message, fields };
}
async function origin() {
  const h = await headers();
  return process.env.NEXT_PUBLIC_SITE_URL || h.get("origin") || "http://localhost:3000";
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({ email, password: z.string().min(1, "Masukkan kata laluan") })
    .safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return firstError(parsed.error);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "E-mel atau kata laluan tidak betul." };
  redirect(safeNext(fd.get("next")));
}

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({
    full_name: z.string().trim().min(2, "Nama penuh diperlukan").max(100),
    phone, email, password, confirm: z.string(),
  }).refine((d) => d.password === d.confirm, { message: "Kata laluan tidak sepadan", path: ["confirm"] })
    .safeParse(Object.fromEntries(["full_name", "phone", "email", "password", "confirm"].map((k) => [k, fd.get(k) ?? ""])));
  if (!parsed.success) return firstError(parsed.error);
  const d = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: d.email, password: d.password,
    options: { data: { full_name: d.full_name, phone: d.phone }, emailRedirectTo: `${await origin()}/auth/callback` },
  });
  if (error) {
    if (error.message.includes("registered")) return { error: "E-mel ini sudah didaftarkan." };
    if (error.status === 429 || /rate limit/i.test(error.message)) return { error: "Terlalu banyak percubaan / had e-mel dicapai. Tunggu beberapa minit dan cuba lagi." };
    return { error: `Pendaftaran gagal (${error.status ?? ""} ${error.code ?? ""}: ${error.message})` };
  }
  if (data.session) redirect("/dashboard");
  return { ok: "Pendaftaran berjaya. Sila semak e-mel anda untuk mengesahkan akaun, kemudian log masuk." };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function forgotPassword(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({ email }).safeParse({ email: fd.get("email") });
  if (!parsed.success) return firstError(parsed.error);
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await origin()}/auth/callback?next=/reset-password`,
  });
  // Mesej sama sama ada e-mel wujud atau tidak (elak enumerasi akaun)
  return { ok: "Jika e-mel itu berdaftar, pautan tetapan semula kata laluan telah dihantar." };
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({ password, confirm: z.string() })
    .refine((d) => d.password === d.confirm, { message: "Kata laluan tidak sepadan", path: ["confirm"] })
    .safeParse({ password: fd.get("password"), confirm: fd.get("confirm") });
  if (!parsed.success) return firstError(parsed.error);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Pautan tamat tempoh. Minta pautan baharu." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };
  redirect("/dashboard");
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z.object({ full_name: z.string().trim().min(2, "Nama penuh diperlukan").max(100), phone })
    .safeParse({ full_name: fd.get("full_name"), phone: fd.get("phone") ?? "" });
  if (!parsed.success) return firstError(parsed.error);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sila log masuk semula." };
  const { error } = await supabase.from("profiles")
    .update({ full_name: parsed.data.full_name, phone: parsed.data.phone }).eq("id", user.id);
  return error ? { error: "Gagal menyimpan profil." } : { ok: "Profil dikemas kini." };
}
