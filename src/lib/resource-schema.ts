import { z } from "zod";
import { slugify } from "./utils";
import type { Field, Resource } from "./resources";

export function isVisible(f: Field, values: Record<string, unknown>) {
  return !f.showIf || String(values[f.showIf.field] ?? "") === f.showIf.value;
}

const uuid = z.string().uuid();

/** Sahkan & bersihkan data borang berdasarkan konfigurasi sumber. Pulangkan baris sedia simpan. */
export function parsePayload(
  res: Resource, id: string, raw: Record<string, unknown>, opts: { isStaff: boolean },
): { data?: Record<string, unknown>; errors?: Record<string, string> } {
  const errors: Record<string, string> = {};
  const data: Record<string, unknown> = {};
  const okPath = (p: string) => p.startsWith(`${res.prefix}/${id}/`) || /^https:\/\//.test(p);

  for (const f of res.fields) {
    if (f.staffOnly && !opts.isStaff) continue;
    const visible = isVisible(f, raw);
    const v = raw[f.name];
    const fail = (m: string) => { errors[f.name] = m; };
    const str = typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "";

    switch (f.type) {
      case "checkbox": data[f.name] = v === true || v === "true"; break;
      case "number": {
        if (str === "" || v === null || v === undefined) { if (f.required && visible) fail("Wajib diisi"); data[f.name] = f.name === "sort_order" ? 0 : null; break; }
        const n = Number(v);
        if (!Number.isFinite(n) || n < 0 || n > 10_000_000) fail("Nombor tidak sah"); else data[f.name] = n;
        if (f.name === "sort_order" && Number.isFinite(n)) data[f.name] = Math.trunc(n);
        break;
      }
      case "select": {
        if (!f.options!.some((o) => o.value === str)) { if (f.required || str) fail("Pilihan tidak sah"); data[f.name] = f.default ?? null; } else data[f.name] = str;
        break;
      }
      case "category": case "coach": case "user":
        if (!str) data[f.name] = null; else if (!uuid.safeParse(str).success) fail("Pilihan tidak sah"); else data[f.name] = str;
        break;
      case "image": case "file":
        if (!str) data[f.name] = null; else if (!okPath(str)) fail("Fail tidak sah"); else data[f.name] = str;
        break;
      case "images": {
        const arr = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
        if (arr.some((p) => !okPath(p))) fail("Fail tidak sah"); else data[f.name] = arr.slice(0, 30);
        break;
      }
      case "url":
        if (!str) { if (f.required && visible) fail("Wajib diisi"); data[f.name] = null; }
        else if (!/^https?:\/\/\S+$/i.test(str)) fail("Mesti bermula dengan http:// atau https://"); else data[f.name] = str;
        break;
      case "date": case "datetime":
        if (!str) { if (f.required && visible) fail("Wajib diisi"); data[f.name] = null; }
        else if (Number.isNaN(Date.parse(str))) fail("Tarikh tidak sah");
        else data[f.name] = f.type === "date" ? str.slice(0, 10) : new Date(str).toISOString();
        break;
      default: { // text, textarea, tel
        if (str.length > 50000) { fail("Terlalu panjang"); break; }
        if (!str) { if (f.required && visible) fail("Wajib diisi"); data[f.name] = f.required ? "" : null; }
        else data[f.name] = str;
      }
    }
  }
  if (res.key === "categories") data.slug = data.slug ? slugify(String(data.slug)) : slugify(String(data.name ?? ""));
  if (res.key === "categories" && !data.slug) errors.name = errors.name ?? "Nama tidak sah";
  return Object.keys(errors).length ? { errors } : { data };
}
