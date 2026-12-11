import { createClient } from "@/lib/supabase/server";
import { getSettings, payInfo } from "@/lib/settings";
import { myPurchases, pendingFor, signedUrl } from "@/lib/content";
import { parseVideoUrl } from "@/lib/utils";
import { PurchaseBox } from "./PurchaseBox";
import { VideoPlayer } from "./VideoPlayer";
import { NotApproved } from "./ui";
import type { ItemType, Profile } from "@/types/db";

type Item = { id: string; title: string; access_level: string; price_mode: "fixed" | "pwyw"; price: number | null; can_view: boolean };

/** Paparkan kandungan jika layak; jika tidak paparkan sebab (belum diluluskan / perlu bayaran). */
export async function AccessPanel({ item, type, profile, children }: {
  item: Item; type: ItemType; profile: Profile; children: React.ReactNode;
}) {
  if (item.can_view) return <>{children}</>;
  if (item.access_level === "free") return <NotApproved />;
  const supabase = await createClient();
  const [s, purchases] = await Promise.all([getSettings(), myPurchases(supabase, profile.id)]);
  const pending = pendingFor(purchases, type, item.id);
  return (
    <>
    <div className="mb-4 rounded-xl border border-brand/30 bg-brand/5 p-4 text-sm text-navy/80">
      <b>Kandungan berbayar.</b> Anda boleh membuka kandungan ini dengan membayar caj di bawah.
      Pelanggan servis one-to-one (Ahli Premium) mendapat semua kandungan secara automatik —{" "}
      <a href="/services" className="font-semibold text-brand-dark underline">lihat Servis &amp; Coaching</a>.
    </div>
    <PurchaseBox type={type} id={item.id} title={item.title} priceMode={item.price_mode} price={item.price}
      pending={pending ? { id: pending.id, amount: Number(pending.amount), hasProof: !!pending.proof_path } : undefined}
      pay={payInfo(s)} userId={profile.id} />
    </>
  );
}

export async function VideoBlock({ item, type, userId }: {
  item: { id: string; title: string; video_source: "url" | "upload"; video_url: string | null; video_path: string | null };
  type: "class" | "tutorial"; userId: string;
}) {
  const supabase = await createClient();
  let embed = null;
  if (item.video_source === "upload") {
    const src = await signedUrl(supabase, item.video_path);
    if (src) embed = { kind: "file" as const, src };
  } else if (item.video_url) embed = parseVideoUrl(item.video_url);
  if (!embed) return <div className="card p-8 text-center text-sm text-navy/55">Video akan datang, stay tuned!</div>;
  const { data: prog } = await supabase.from("class_progress").select("position_seconds,completed")
    .eq("user_id", userId).eq("item_type", type).eq("item_id", item.id).maybeSingle();
  const start = prog && !prog.completed ? Number(prog.position_seconds) : 0;
  return (
    <div>
      <VideoPlayer userId={userId} type={type} id={item.id} embed={embed} start={start} title={item.title} />
      {start > 5 && <p className="mt-2 text-xs text-navy/50">Menyambung tontonan dari {Math.floor(start / 60)}:{String(Math.floor(start % 60)).padStart(2, "0")}.</p>}
    </div>
  );
}
