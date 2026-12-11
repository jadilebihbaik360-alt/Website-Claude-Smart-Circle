"use client";
import { useRef, useState } from "react";
import { FileText, ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { publicUrl } from "@/lib/utils";

type Kind = "image" | "images" | "file";

function safeName(n: string) {
  return n.normalize("NFKD").replace(/[^\w.\-]+/g, "_").slice(-80);
}

/** Muat naik terus ke Supabase Storage (guna sesi pengguna; dilindungi oleh RLS storan). */
export function FileField({ kind, prefix, recordId, value, onChange, accept }: {
  kind: Kind; prefix: string; recordId: string; accept?: string;
  value: string | string[] | null; onChange: (v: string | string[] | null) => void;
}) {
  const supabase = useRef(createClient()).current;
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const bucket = kind === "file" ? "protected-media" : "public-media";
  const list = Array.isArray(value) ? value : value ? [value] : [];

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setError("");
    const done: string[] = [];
    for (const f of Array.from(files)) {
      if (kind !== "file" && !f.type.startsWith("image/")) { setError("Hanya fail gambar dibenarkan."); continue; }
      if (kind !== "file" && f.size > 8 * 1024 * 1024) { setError("Gambar terlalu besar (maks 8MB)."); continue; }
      const path = `${prefix}/${recordId}/${Date.now()}-${safeName(f.name)}`;
      const { error: err } = await supabase.storage.from(bucket).upload(path, f, { contentType: f.type || undefined, upsert: false });
      if (err) setError(/exceed|size|large/i.test(err.message) ? "Fail melebihi had saiz storan Supabase anda. Gunakan pautan YouTube/Vimeo atau naik taraf pelan." : "Muat naik gagal: " + err.message);
      else done.push(path);
    }
    setBusy(false);
    if (input.current) input.current.value = "";
    if (!done.length) return;
    onChange(kind === "images" ? [...list, ...done] : done[0]);
  }

  const remove = (p: string) => onChange(kind === "images" ? list.filter((x) => x !== p) : null);

  return (
    <div>
      {kind !== "file" && list.length > 0 && (
        <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {list.map((p) => (
            <div key={p} className="group relative aspect-square overflow-hidden rounded-xl bg-mist ring-1 ring-navy/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={publicUrl(p)} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => remove(p)} aria-label="Buang gambar"
                className="absolute right-1 top-1 rounded-lg bg-white/90 p-1.5 text-red-600 opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
      {kind === "file" && list[0] && (
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-sky-50 px-4 py-3 text-sm">
          <FileText size={18} className="shrink-0 text-sky-600" />
          <span className="min-w-0 flex-1 truncate">{list[0].split("/").pop()?.replace(/^\d+-/, "")}</span>
          <button type="button" onClick={() => remove(list[0])} className="text-red-600 hover:underline">Buang</button>
        </div>
      )}
      <input ref={input} type="file" hidden accept={accept ?? (kind === "file" ? undefined : "image/*")} multiple={kind === "images"}
        onChange={(e) => upload(e.target.files)} />
      <button type="button" className="btn-outline btn-sm" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <><Loader2 size={14} className="animate-spin" /> Memuat naik…</> : kind === "file" ? <><Upload size={14} /> {list[0] ? "Ganti fail" : "Pilih fail"}</> : <><ImagePlus size={14} /> {kind === "images" ? "Tambah gambar" : list[0] ? "Ganti gambar" : "Pilih gambar"}</>}
      </button>
      {error && <p className="mt-2 text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
}
