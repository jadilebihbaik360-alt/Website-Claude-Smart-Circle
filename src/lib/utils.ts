export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** "011-2103 0274" -> "601121030274" (format antarabangsa Malaysia) */
export function normalizePhone(raw?: string | null) {
  if (!raw) return "";
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = "60" + d.slice(1);
  return d;
}

export function waLink(phone?: string | null, text?: string) {
  const n = normalizePhone(phone);
  if (!n) return "";
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function formatDate(d?: string | null, withTime = false) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("ms-MY", {
    day: "numeric", month: "short", year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function formatRM(n?: number | string | null) {
  if (n === null || n === undefined || n === "") return "";
  return `RM${Number(n).toLocaleString("ms-MY", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function initials(name?: string | null) {
  return (name ?? "?").replace(/^coach\s+/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

export type VideoEmbed =
  | { kind: "youtube"; id: string }
  | { kind: "iframe"; src: string }
  | { kind: "file"; src: string };

export function parseVideoUrl(url: string): VideoEmbed {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return { kind: "youtube", id: yt[1] };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { kind: "iframe", src: `https://player.vimeo.com/video/${vm[1]}` };
  const folder = url.match(/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]+)/);
  if (folder) return { kind: "iframe", src: `https://drive.google.com/embeddedfolderview?id=${folder[1]}#list` };
  const gd = url.match(/(?:drive|docs)\.google\.com\/file\/(?:u\/\d+\/)?d\/([\w-]+)/)
    ?? url.match(/(?:drive\.google\.com|drive\.usercontent\.google\.com)\/[^?]*\?(?:[^#]*&)?id=([\w-]+)/);
  if (gd) return { kind: "iframe", src: `https://drive.google.com/file/d/${gd[1]}/preview` };
  return { kind: "file", src: url };
}

export function publicUrl(path?: string | null) {
  if (!path) return "";
  if (/^https?:\/\//.test(path) || path.startsWith("/")) return path;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/public-media/${path}`;
}

/** Jalankan pertanyaan dan pulangkan nilai lalai jika backend belum tersedia. */
export async function safe<T>(fn: () => PromiseLike<T>, fallback: T): Promise<T> {
  try { return await fn(); } catch { return fallback; }
}
