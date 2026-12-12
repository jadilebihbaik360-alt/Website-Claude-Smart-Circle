import type { Role } from "@/types/db";

export type FieldType =
  | "text" | "textarea" | "url" | "tel" | "number" | "date" | "datetime" | "select" | "checkbox"
  | "category" | "coach" | "user" | "image" | "images" | "file";

export type Field = {
  name: string; label: string; type: FieldType; required?: boolean; help?: string; placeholder?: string;
  options?: { value: string; label: string }[]; default?: string | number | boolean | string[];
  showIf?: { field: string; value: string };
  /** untuk jenis category */ categoryType?: "class" | "ebook" | "prompt" | "tutorial";
  /** hanya Super Admin / Content Manager boleh ubah (disembunyikan untuk coach) */ staffOnly?: boolean;
  accept?: string;
};

export type Column = { name: string; label: string; kind?: "text" | "badge" | "date" | "bool" | "category" | "coach" | "price" };

export type Resource = {
  key: string; table: string; label: string; singular: string; description: string;
  /** awalan laluan storan (jenis item) */ prefix: string;
  roles: Role[];
  /** owner: coach hanya urus baris milik sendiri | coach_self: coach kemas kini profil sendiri | coach_service: servis yang ditugaskan */
  scope: "owner" | "coach_self" | "coach_service" | "staff";
  coachCanCreate: boolean;
  fields: Field[]; columns: Column[]; orderBy: { column: string; ascending?: boolean };
};

const STAFF: Role[] = ["super_admin", "content_manager"];
const ALL: Role[] = ["super_admin", "content_manager", "coach"];

const access: Field[] = [
  { name: "access_level", label: "Akses", type: "select", required: true, default: "free",
    options: [{ value: "free", label: "Free for Members" }, { value: "premium", label: "Premium / Paid" }],
    help: "Premium hanya dibuka selepas rekod bayaran disahkan." },
  { name: "price_mode", label: "Jenis harga", type: "select", default: "fixed", showIf: { field: "access_level", value: "premium" },
    options: [{ value: "fixed", label: "Harga tetap" }, { value: "pwyw", label: "Sumbangan (mengikut kemampuan, ada harga minimum)" }] },
  { name: "price", label: "Harga / harga minimum (RM)", type: "number", showIf: { field: "access_level", value: "premium" },
    help: "Kosongkan jika harga akan disahkan oleh admin." },
];
const status: Field = { name: "status", label: "Status", type: "select", required: true, default: "draft",
  options: [{ value: "draft", label: "Draf (tidak dipaparkan)" }, { value: "published", label: "Diterbitkan" }] };
const video = (prefix: string): Field[] => [
  { name: "video_source", label: "Sumber video", type: "select", default: "url",
    options: [{ value: "url", label: "Pautan (YouTube / Vimeo / URL video)" }, { value: "upload", label: "Muat naik fail video" }] },
  { name: "video_url", label: "Pautan video", type: "url", placeholder: "https://www.youtube.com/watch?v=…", showIf: { field: "video_source", value: "url" },
    help: "Disyorkan: YouTube (Unlisted) atau Vimeo untuk video panjang. Ingat: pautan yang dikongsi di luar platform tidak dilindungi." },
  { name: "video_path", label: "Fail video", type: "file", accept: "video/*", showIf: { field: "video_source", value: "upload" },
    help: "Disimpan dalam storan peribadi dan dilindungi. Had saiz fail bergantung pada pelan Supabase anda." },
];

export const RESOURCES: Resource[] = [
  {
    key: "classes", table: "classes", label: "Kelas & Rakaman", singular: "kelas", prefix: "classes", roles: ALL, scope: "owner", coachCanCreate: true,
    description: "Rakaman kelas, tarikh dan kategori.",
    orderBy: { column: "created_at" },
    columns: [{ name: "title", label: "Tajuk" }, { name: "class_date", label: "Tarikh kelas", kind: "date" }, { name: "category_id", label: "Kategori", kind: "category" }, { name: "access_level", label: "Akses", kind: "badge" }, { name: "status", label: "Status", kind: "badge" }],
    fields: [
      { name: "title", label: "Tajuk kelas", type: "text", required: true },
      { name: "description", label: "Penerangan", type: "textarea" },
      { name: "class_date", label: "Tarikh kelas", type: "date" },
      { name: "category_id", label: "Kategori", type: "category", categoryType: "class" },
      { name: "thumbnail_url", label: "Thumbnail", type: "image" },
      ...video("classes"), ...access, status,
    ],
  },
  {
    key: "ebooks", table: "ebooks", label: "eBook & Guide", singular: "eBook", prefix: "ebooks", roles: ALL, scope: "owner", coachCanCreate: true,
    description: "Koleksi eBook, cover, preview dan fail PDF.",
    orderBy: { column: "created_at" },
    columns: [{ name: "title", label: "Tajuk" }, { name: "category_id", label: "Kategori", kind: "category" }, { name: "price", label: "Harga (RM)", kind: "price" }, { name: "access_level", label: "Akses", kind: "badge" }, { name: "status", label: "Status", kind: "badge" }],
    fields: [
      { name: "title", label: "Tajuk eBook", type: "text", required: true },
      { name: "synopsis", label: "Sinopsis", type: "textarea" },
      { name: "contents", label: "Kandungan / isi", type: "textarea", help: "Satu item setiap baris." },
      { name: "category_id", label: "Kategori", type: "category", categoryType: "ebook" },
      { name: "cover_url", label: "Cover eBook", type: "image" },
      { name: "preview_images", label: "Preview halaman (awam)", type: "images", help: "Beberapa halaman contoh yang boleh dilihat sebelum membeli." },
      { name: "file_path", label: "Fail eBook (PDF)", type: "file", accept: "application/pdf", help: "Dilindungi — hanya pemilik akses sah boleh baca / muat turun." },
      { ...access[0], default: "premium" },
      { ...access[1], default: "pwyw" },
      { ...access[2], default: 5, help: "Harga sumbangan bermula RM5 (boleh diubah)." },
      status,
    ],
  },
  {
    key: "prompts", table: "prompts", label: "Bank Prompt", singular: "prompt", prefix: "prompts", roles: ALL, scope: "owner", coachCanCreate: true,
    description: "Perpustakaan prompt mengikut kategori.",
    orderBy: { column: "created_at" },
    columns: [{ name: "title", label: "Nama prompt" }, { name: "category_id", label: "Kategori", kind: "category" }, { name: "access_level", label: "Akses", kind: "badge" }, { name: "status", label: "Status", kind: "badge" }],
    fields: [
      { name: "title", label: "Nama prompt", type: "text", required: true },
      { name: "category_id", label: "Kategori", type: "category", categoryType: "prompt" },
      { name: "description", label: "Penerangan", type: "textarea" },
      { name: "example", label: "Contoh penggunaan", type: "textarea" },
      { name: "example_image", label: "Gambar contoh hasil (pilihan)", type: "image", help: "Gambar hasil daripada prompt ini; dipaparkan kepada semua ahli sebagai teaser." },
      { name: "prompt_text", label: "Arahan prompt lengkap", type: "textarea", required: true },
      ...access, status,
    ],
  },
  {
    key: "tutorials", table: "tutorials", label: "Tutorial & Learning", singular: "tutorial", prefix: "tutorials", roles: ALL, scope: "owner", coachCanCreate: true,
    description: "Tutorial langkah demi langkah dengan video dan bahan sokongan.",
    orderBy: { column: "created_at" },
    columns: [{ name: "title", label: "Tajuk" }, { name: "category_id", label: "Kategori", kind: "category" }, { name: "access_level", label: "Akses", kind: "badge" }, { name: "status", label: "Status", kind: "badge" }],
    fields: [
      { name: "title", label: "Tajuk tutorial", type: "text", required: true },
      { name: "category_id", label: "Kategori / topik", type: "category", categoryType: "tutorial" },
      { name: "description", label: "Penerangan ringkas", type: "textarea" },
      { name: "steps", label: "Panduan langkah demi langkah (Markdown)", type: "textarea", help: "Boleh guna Markdown: ## Tajuk, 1. langkah, - senarai, `kod`." },
      { name: "thumbnail_url", label: "Thumbnail", type: "image" },
      ...video("tutorials"),
      { name: "attachment_path", label: "Bahan sokongan (PDF / ZIP / dll)", type: "file" },
      { name: "sort_order", label: "Susunan", type: "number", default: 0 },
      ...access, status,
    ],
  },
  {
    key: "announcements", table: "announcements", label: "Pengumuman", singular: "pengumuman", prefix: "announcements", roles: ALL, scope: "owner", coachCanCreate: true,
    description: "Pengumuman komuniti dan kelas akan datang.",
    orderBy: { column: "created_at" },
    columns: [{ name: "title", label: "Tajuk" }, { name: "event_date", label: "Tarikh", kind: "date" }, { name: "is_pinned", label: "Sematan", kind: "bool" }, { name: "status", label: "Status", kind: "badge" }],
    fields: [
      { name: "title", label: "Tajuk", type: "text", required: true },
      { name: "body", label: "Butiran", type: "textarea" },
      { name: "event_date", label: "Tarikh & masa (jika kelas / acara)", type: "datetime" },
      { name: "link_url", label: "Pautan (pilihan)", type: "url" },
      { name: "is_pinned", label: "Sematkan di atas", type: "checkbox" },
      status,
    ],
  },
  {
    key: "categories", table: "categories", label: "Kategori", singular: "kategori", prefix: "categories", roles: STAFF, scope: "staff", coachCanCreate: false,
    description: "Kategori untuk kelas, eBook, prompt dan tutorial.",
    orderBy: { column: "type" },
    columns: [{ name: "name", label: "Nama" }, { name: "type", label: "Jenis", kind: "badge" }, { name: "slug", label: "Slug" }, { name: "sort_order", label: "Susunan" }],
    fields: [
      { name: "type", label: "Jenis kandungan", type: "select", required: true, options: [{ value: "class", label: "Kelas" }, { value: "ebook", label: "eBook" }, { value: "prompt", label: "Prompt" }, { value: "tutorial", label: "Tutorial" }] },
      { name: "name", label: "Nama kategori", type: "text", required: true },
      { name: "slug", label: "Slug (URL)", type: "text", help: "Kosongkan untuk dijana automatik." },
      { name: "sort_order", label: "Susunan", type: "number", default: 0 },
    ],
  },
  {
    key: "coaches", table: "coaches", label: "Coach", singular: "coach", prefix: "coaches", roles: ["super_admin", "coach"], scope: "coach_self", coachCanCreate: false,
    description: "Maklumat coach dan gambar profil.",
    orderBy: { column: "sort_order", ascending: true },
    columns: [{ name: "name", label: "Nama" }, { name: "specialty", label: "Bidang" }, { name: "whatsapp", label: "WhatsApp" }, { name: "is_active", label: "Aktif", kind: "bool" }],
    fields: [
      { name: "name", label: "Nama", type: "text", required: true },
      { name: "specialty", label: "Bidang", type: "text" },
      { name: "bio", label: "Bio ringkas", type: "textarea" },
      { name: "whatsapp", label: "No. WhatsApp", type: "tel", placeholder: "011-xxxx xxxx" },
      { name: "photo_url", label: "Gambar coach", type: "image" },
      { name: "user_id", label: "Akaun pengguna (coach)", type: "user", staffOnly: true, help: "Pautkan kepada akaun berperanan Coach supaya dia boleh mengurus profil & kandungannya." },
      { name: "sort_order", label: "Susunan", type: "number", default: 0, staffOnly: true },
      { name: "is_active", label: "Aktif (dipaparkan)", type: "checkbox", default: true, staffOnly: true },
    ],
  },
  {
    key: "services", table: "services", label: "Servis", singular: "servis", prefix: "services", roles: ["super_admin", "coach"], scope: "coach_service", coachCanCreate: true,
    description: "Personal Class (coaching) dan Product Development.",
    orderBy: { column: "sort_order", ascending: true },
    columns: [{ name: "title", label: "Servis" }, { name: "kind", label: "Kategori", kind: "badge" }, { name: "coach_id", label: "Coach", kind: "coach" }, { name: "is_active", label: "Aktif", kind: "bool" }],
    fields: [
      { name: "kind", label: "Kategori servis", type: "select", required: true, default: "coaching", options: [{ value: "coaching", label: "Personal Class – One-to-One Coaching" }, { value: "product", label: "Product Development – Kami Siapkan" }] },
      { name: "title", label: "Nama servis", type: "text", required: true },
      { name: "description", label: "Penerangan", type: "textarea" },
      { name: "coach_id", label: "Coach bertanggungjawab", type: "coach", staffOnly: true },
      { name: "image_url", label: "Gambar utama", type: "image" },
      { name: "sample_images", label: "Contoh hasil kerja (gambar)", type: "images" },
      { name: "sample_url", label: "Pautan contoh / portfolio", type: "url" },
      { name: "price_note", label: "Teks harga (kosong = teks lalai)", type: "text", placeholder: "Hubungi kami untuk sebut harga mengikut skop" },
      { name: "sort_order", label: "Susunan", type: "number", default: 0, staffOnly: true },
      { name: "is_active", label: "Aktif (dipaparkan)", type: "checkbox", default: true },
    ],
  },
];

export const getResource = (key: string) => RESOURCES.find((r) => r.key === key);
