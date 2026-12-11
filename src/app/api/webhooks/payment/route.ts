import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

/**
 * TITIK SAMBUNGAN PAYMENT GATEWAY.
 *
 * Gateway (ToyyibPay / Billplz / Stripe / dll) atau perkhidmatan perantara anda hantar POST JSON:
 *   { "purchase_id": "<uuid>", "status": "paid" | "failed", "provider": "billplz", "provider_ref": "txn_123", "amount": 5 }
 * dengan header  x-signature: HMAC-SHA256(rawBody, PAYMENT_WEBHOOK_SECRET)  (hex).
 *
 * Hanya selepas tandatangan sah, rekod 'purchases' dikemas kini menggunakan service role.
 * Sesuaikan pengesahan tandatangan mengikut gateway pilihan anda (setiap gateway berbeza).
 */
const body = z.object({
  purchase_id: z.string().uuid(),
  status: z.enum(["paid", "failed"]),
  provider: z.string().max(50).optional(),
  provider_ref: z.string().max(200).optional(),
  amount: z.number().min(0).optional(),
});

export async function POST(req: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !serviceKey) return NextResponse.json({ error: "Webhook belum dikonfigurasi" }, { status: 503 });

  const raw = await req.text();
  const sig = req.headers.get("x-signature") ?? "";
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ error: "Tandatangan tidak sah" }, { status: 401 });

  let parsed;
  try { parsed = body.safeParse(JSON.parse(raw)); } catch { return NextResponse.json({ error: "JSON tidak sah" }, { status: 400 }); }
  if (!parsed.success) return NextResponse.json({ error: "Data tidak sah" }, { status: 400 });
  const d = parsed.data;

  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, { auth: { persistSession: false } });
  const patch: Record<string, unknown> = {
    status: d.status, provider: d.provider ?? "gateway", provider_ref: d.provider_ref ?? null,
    paid_at: d.status === "paid" ? new Date().toISOString() : null,
  };
  if (d.amount !== undefined) patch.amount = d.amount;
  const { error } = await admin.from("purchases").update(patch).eq("id", d.purchase_id).in("status", ["pending", "failed"]);
  if (error) return NextResponse.json({ error: "Gagal kemas kini" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
