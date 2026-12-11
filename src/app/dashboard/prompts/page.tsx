import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import { categoriesOf, myPurchases } from "@/lib/content";
import { PageTitle } from "@/components/dashboard/ui";
import { PromptBrowser } from "@/components/dashboard/PromptBrowser";
import type { PromptRow } from "@/types/db";

export const metadata = { title: "Bank Prompt" };
export const dynamic = "force-dynamic";

export default async function PromptsPage() {
  const profile = await requireProfile("/dashboard/prompts");
  const supabase = await createClient();
  const [categories, { data }, s, purchases] = await Promise.all([
    categoriesOf(supabase, "prompt"),
    supabase.from("v_prompts").select("*").order("created_at", { ascending: false }),
    getSettings(),
    myPurchases(supabase, profile.id),
  ]);
  const pendingIds = Object.fromEntries(purchases.filter((p) => p.item_type === "prompt" && p.status === "pending").map((p) => [p.item_id, Number(p.amount)]));
  return (
    <>
      <PageTitle title="Bank Prompt">Perpustakaan prompt untuk pelbagai kegunaan. Cari, tapis mengikut kategori dan tekan COPY PROMPT.</PageTitle>
      <PromptBrowser prompts={(data ?? []) as PromptRow[]} categories={categories} instructions={s.payment_instructions}
        contactWhatsapp={s.payment_contact_whatsapp || s.general_whatsapp} pendingIds={pendingIds} approved={profile.status === "active" || profile.role !== "member"} />
    </>
  );
}
