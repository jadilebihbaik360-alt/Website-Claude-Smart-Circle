import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type SettingDef = {
  key: string; label: string; group: string; type: "text" | "textarea" | "boolean" | "url";
  default: string; help?: string;
};

/**
 * Nilai lalai (digunakan jika belum disimpan). Semua boleh diubah di Admin > Tetapan.
 * Teks berasal daripada spesifikasi projek; pautan / nombor yang belum diberikan dibiarkan kosong.
 */
export const SETTING_DEFS: SettingDef[] = [
  { key: "site_name", label: "Nama website", group: "Umum", type: "text", default: "Claude Smart Circle" },
  { key: "tagline", label: "Tagline", group: "Umum", type: "text", default: "Explore AI. Work Smarter. Grow Together." },
  { key: "logo_url", label: "URL logo (pilihan)", group: "Umum", type: "url", default: "", help: "Muat naik logo di mana-mana (cth. Admin > Servis) dan tampal URL awam di sini. Kosong = logo lalai." },
  { key: "hero_headline", label: "Headline utama", group: "Homepage", type: "text", default: "Your AI Learning Space" },
  { key: "hero_subheadline", label: "Subheadline", group: "Homepage", type: "textarea", default: "Satu platform untuk belajar, meneroka dan menguasai potensi AI." },
  { key: "general_whatsapp", label: "WhatsApp umum (untuk servis tanpa coach)", group: "Hubungi", type: "text", default: "", help: "Contoh: 011-xxxx xxxx" },
  { key: "price_note", label: "Teks harga servis", group: "Servis", type: "text", default: "Hubungi kami untuk sebut harga mengikut skop" },
  { key: "coaching_benefits", label: "Kelebihan Personal Class (satu setiap baris)", group: "Servis", type: "textarea", default: "Bimbingan secara personal\nMenggunakan projek sebenar pelanggan\nAkses bank prompt\nAkses guide video\nPembelajaran secara praktikal" },
  { key: "community_whatsapp_link", label: "Pautan WhatsApp Group komuniti", group: "Komuniti", type: "url", default: "", help: "Pautan jemputan group (https://chat.whatsapp.com/...). Belum diberikan." },
  { key: "community_info", label: "Maklumat komuniti", group: "Komuniti", type: "textarea", default: "Maklumat komuniti akan dikemas kini oleh admin." },
  { key: "qa_guide", label: "Panduan bertanya soalan (Markdown)", group: "Komuniti", type: "textarea", default: "Panduan bertanya soalan akan dikemas kini oleh admin." },
  { key: "umrah_headline", label: "Umrah DIY - headline", group: "Umrah DIY Circle", type: "text", default: "UMRAH DIY CIRCLE" },
  { key: "umrah_tagline", label: "Umrah DIY - tagline", group: "Umrah DIY Circle", type: "text", default: "Belajar. Rancang. Berangkat." },
  { key: "umrah_description", label: "Umrah DIY - penerangan", group: "Umrah DIY Circle", type: "textarea", default: "Komuniti perkongsian ilmu dan tips untuk mereka yang ingin merancang perjalanan Umrah secara DIY." },
  { key: "umrah_button", label: "Umrah DIY - teks butang", group: "Umrah DIY Circle", type: "text", default: "Join WhatsApp Community" },
  { key: "umrah_whatsapp", label: "Umrah DIY - nombor WhatsApp", group: "Umrah DIY Circle", type: "text", default: "011-2103 0274" },
  { key: "umrah_group_link", label: "Umrah DIY - pautan group (pilihan)", group: "Umrah DIY Circle", type: "url", default: "", help: "Jika diisi, butang akan membuka pautan group ini; jika kosong, membuka WhatsApp ke nombor di atas." },
  { key: "auto_approve_members", label: "Lulus ahli baharu secara automatik", group: "Keahlian", type: "boolean", default: "false", help: "Jika OFF, ahli baharu 'pending' sehingga diluluskan oleh admin (disyorkan: hanya ahli layak mendapat kandungan percuma)." },
  { key: "payment_instructions", label: "Arahan pembayaran (Markdown)", group: "Keahlian", type: "textarea", default: "Arahan pembayaran akan dikemas kini oleh admin. Selepas permintaan dibuat, hubungi admin untuk pengesahan bayaran.", help: "Dipaparkan selepas ahli membuat permintaan pembelian." },
  { key: "payment_contact_whatsapp", label: "WhatsApp pengesahan bayaran", group: "Keahlian", type: "text", default: "" },
];

export type Settings = Record<string, string>;

export const getSettings = cache(async (): Promise<Settings> => {
  const out: Settings = Object.fromEntries(SETTING_DEFS.map((d) => [d.key, d.default]));
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("key,value");
    data?.forEach((r) => { if (r.value) out[r.key] = r.value; });
  } catch {
    // Supabase belum dikonfigurasi - guna nilai lalai
  }
  return out;
});
