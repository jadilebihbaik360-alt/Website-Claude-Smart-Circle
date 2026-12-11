import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { privacyDefault, termsDefault } from "@/lib/legal-defaults";

export type SettingDef = {
  key: string; label: string; group: string; type: "text" | "textarea" | "boolean" | "url" | "image";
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
  { key: "business_name", label: "Nama perniagaan (untuk Polisi & Terma)", group: "Undang-undang", type: "text", default: "AS TechzIT SOLUTION" },
  { key: "contact_email", label: "E-mel perhubungan (pilihan)", group: "Undang-undang", type: "text", default: "" },
  { key: "privacy_policy", label: "Polisi Privasi (Markdown)", group: "Undang-undang", type: "textarea", default: "", help: "Kosong = guna draf lalai. Draf ini BUKAN nasihat undang-undang; semak dan sunting, disyorkan rujuk penasihat undang-undang." },
  { key: "terms", label: "Terma Penggunaan (Markdown)", group: "Undang-undang", type: "textarea", default: "", help: "Kosong = guna draf lalai." },
  { key: "member_free_benefits", label: "Ahli Percuma - apa yang diperoleh (satu setiap baris)", group: "Keahlian", type: "textarea", default: "Akaun ahli selepas diluluskan admin\nAkses semua kandungan bertanda PERCUMA (kelas, prompt, tutorial)\nSertai komuniti & Q&A" },
  { key: "member_premium_benefits", label: "Ahli Premium - apa yang diperoleh (satu setiap baris)", group: "Keahlian", type: "textarea", default: "Semua yang ada pada ahli percuma\nAkses kandungan bertanda PREMIUM (kelas, eBook, prompt, tutorial tertentu)\nBoleh menempah Personal Class one-to-one bersama coach" },
  { key: "premium_steps", label: "Cara menjadi Premium (satu langkah setiap baris; langkah pertama = daftar, tidak dimasukkan dalam e-mel kelulusan)", group: "Keahlian", type: "textarea", default: "Daftar dan tunggu akaun diluluskan (e-mel makluman akan dihantar)\nLog masuk, buka kandungan premium yang anda mahu, tekan \"Teruskan ke pembayaran\"\nBuat pindahan bank / DuitNow QR dan muat naik bukti pembayaran\nAdmin mengesahkan bayaran, akses premium dibuka\nKelas one-to-one: hubungi coach pilihan anda di halaman Servis & Coaching untuk bincang skop dan harga, kemudian bayar mengikut cara di atas" },
  { key: "auto_approve_members", label: "Lulus ahli baharu secara automatik", group: "Keahlian", type: "boolean", default: "false", help: "Jika OFF, ahli baharu 'pending' sehingga diluluskan oleh admin (disyorkan: hanya ahli layak mendapat kandungan percuma)." },
  { key: "payment_bank_name", label: "Nama bank", group: "Pembayaran", type: "text", default: "Maybank" },
  { key: "payment_account_name", label: "Nama akaun", group: "Pembayaran", type: "text", default: "AS TechzIT SOLUTION" },
  { key: "payment_account_number", label: "No. akaun", group: "Pembayaran", type: "text", default: "509017994268" },
  { key: "payment_qr_url", label: "QR pembayaran (DuitNow QR)", group: "Pembayaran", type: "image", default: "/payment-qr.jpg", help: "Muat naik imej QR baharu untuk menggantikan yang lalai." },
  { key: "payment_instructions", label: "Nota tambahan pembayaran (Markdown)", group: "Pembayaran", type: "textarea", default: "Buat pembayaran melalui pindahan bank atau imbas DuitNow QR, kemudian muat naik bukti pembayaran di bawah. Akses dibuka selepas admin mengesahkan." },
  { key: "payment_contact_whatsapp", label: "WhatsApp pengesahan bayaran (pilihan)", group: "Pembayaran", type: "text", default: "" },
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

export type PayInfo = { bank: string; accountName: string; accountNumber: string; qr: string; notes: string; whatsapp: string };
export const payInfo = (s: Settings): PayInfo => ({
  bank: s.payment_bank_name, accountName: s.payment_account_name, accountNumber: s.payment_account_number,
  qr: s.payment_qr_url, notes: s.payment_instructions, whatsapp: s.payment_contact_whatsapp || s.general_whatsapp,
});

export const contactLine = (s: Settings) =>
  [s.contact_email && `E-mel: ${s.contact_email}`, s.general_whatsapp && `WhatsApp: ${s.general_whatsapp}`].filter(Boolean).join(" · ") ||
  "Sila hubungi kami melalui WhatsApp coach atau pentadbir platform.";
export const privacyText = (s: Settings) => s.privacy_policy || privacyDefault(s.business_name, contactLine(s));
export const termsText = (s: Settings) => s.terms || termsDefault(s.business_name, contactLine(s));
