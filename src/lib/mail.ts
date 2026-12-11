import nodemailer from "nodemailer";
import type { Settings } from "@/lib/settings";

/**
 * Hantar e-mel transaksi (cth. makluman akaun diluluskan) melalui SMTP.
 * Konfigurasi di Vercel > Environment Variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM.
 * Jika tidak dikonfigurasi, fungsi ini tidak menghantar dan memulangkan sebab (tidak mengganggu proses lulus).
 */
export async function sendMail(m: { to: string; subject: string; text: string }): Promise<{ sent: boolean; reason?: string }> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) return { sent: false, reason: "SMTP belum dikonfigurasi" };
  try {
    const port = Number(SMTP_PORT || 587);
    const t = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
    await t.sendMail({ from: SMTP_FROM, to: m.to, subject: m.subject, text: m.text });
    return { sent: true };
  } catch {
    return { sent: false, reason: "ralat SMTP, semak tetapan" };
  }
}

export function approvalEmail(s: Settings, name: string) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const steps = (s.premium_steps || "").split("\n").map((l) => l.trim()).filter(Boolean).slice(1).map((l, i) => `${i + 1}. ${l}`).join("\n");
  return {
    subject: `Akaun anda telah diluluskan – ${s.site_name}`,
    text:
`Salam ${name || "ahli"},

Tahniah! Akaun anda di ${s.site_name} telah DILULUSKAN. Anda kini boleh log masuk dan mengakses kandungan percuma untuk ahli.

Log masuk: ${site}/login

Untuk menjadi ahli Premium / tempah kelas one-to-one:
${steps}

Jika ada soalan, balas e-mel ini atau hubungi kami melalui WhatsApp.

Terima kasih,
${s.site_name}
`,
  };
}

export function premiumEmail(s: Settings, name: string) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  return {
    subject: `Anda kini Ahli Premium – ${s.site_name}`,
    text: `Salam ${name || "ahli"},

Terima kasih kerana melanggan servis one-to-one kami. Akaun anda kini ditandakan sebagai AHLI PREMIUM.
Semua kandungan premium (kelas, eBook, prompt, tutorial) telah dibuka untuk anda.

Log masuk: ${site}/login

${s.site_name}
`,
  };
}

const TYPE_LABEL: Record<string, string> = { ebook: "eBook", class: "kelas", tutorial: "tutorial", prompt: "prompt" };
const TYPE_PATH: Record<string, string> = { ebook: "ebooks", class: "classes", tutorial: "tutorials", prompt: "prompts" };

export function accessEmail(s: Settings, o: { name: string; itemType: string; itemId: string; title: string; amount: number }) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  const label = TYPE_LABEL[o.itemType] ?? "kandungan";
  const url = o.itemType === "prompt" ? `${site}/dashboard/prompts` : `${site}/dashboard/${TYPE_PATH[o.itemType] ?? ""}/${o.itemId}`;
  return {
    subject: `Bayaran disahkan: ${label} "${o.title}" kini dibuka`,
    text: `Salam ${o.name || "ahli"},

Terima kasih! Bayaran anda${o.amount > 0 ? ` sebanyak RM${o.amount}` : ""} telah DISAHKAN. Akses ke ${label} "${o.title}" kini telah dibuka.

Klik untuk buka: ${url}
(Sila log masuk jika diminta.)

Jika ada masalah, hubungi kami melalui WhatsApp.

${s.site_name}
`,
  };
}
