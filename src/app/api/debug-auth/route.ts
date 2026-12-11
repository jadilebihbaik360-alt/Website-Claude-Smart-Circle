import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

// Halaman diagnosis sementara - TIADA rahsia dipaparkan. Padam selepas masalah selesai.
export const dynamic = "force-dynamic";

export async function GET() {
  const out: Record<string, unknown> = {};
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  out.env = {
    url_set: !!url, url_ok_format: /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url), url_len: url.length,
    key_set: !!key, key_prefix: key.slice(0, 14), key_len: key.length,
    site_url: process.env.NEXT_PUBLIC_SITE_URL ?? null,
  };
  const jar = await cookies();
  out.auth_cookies = jar.getAll().filter((c) => c.name.startsWith("sb-")).map((c) => c.name);
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    out.getUser = { has_user: !!data.user, error: error?.message ?? null };
    if (data.user) {
      const p = await supabase.from("profiles").select("role,status").eq("id", data.user.id).maybeSingle();
      out.profile = { row: p.data, error: p.error ? `${p.error.code}: ${p.error.message}` : null };
    }
    const s = await supabase.from("site_settings").select("key", { count: "exact", head: true });
    out.db_reachable = { ok: !s.error, error: s.error ? `${s.error.code}: ${s.error.message}` : null };
  } catch (e) {
    out.exception = String(e);
  }
  return NextResponse.json(out);
}
