import { requireRole } from "@/lib/auth";
import { getSettings, SETTING_DEFS } from "@/lib/settings";
import { PageTitle } from "@/components/dashboard/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata = { title: "Tetapan Laman" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireRole(["super_admin"], "/admin/settings");
  const values = await getSettings();
  return (
    <>
      <PageTitle title="Tetapan Laman">Teks homepage, pautan WhatsApp, maklumat komuniti, Umrah DIY, arahan pembayaran dan polisi keahlian.</PageTitle>
      <div className="max-w-3xl"><SettingsForm defs={SETTING_DEFS} values={values} /></div>
    </>
  );
}
