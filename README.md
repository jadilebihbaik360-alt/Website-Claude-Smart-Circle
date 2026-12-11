# Claude Smart Circle – AI Learning & Member Hub

Platform komuniti pembelajaran AI: Learning Hub untuk ahli, servis & coaching, direktori coach, Umrah DIY Circle, dan Admin Dashboard penuh.
**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres, Auth, Storage, RLS).

## Ciri
- **Homepage, Servis (Personal Class & Kami Siapkan), Coach, Umrah DIY** – semua kandungan dari database / Tetapan.
- **Member Hub** (`/dashboard`): Kelas & rakaman (sambung tontonan), eBook (cover, preview, baca/muat turun, harga sumbangan min. RM5), Bank Prompt (cari, tapis, COPY PROMPT), Tutorial, Komuniti & Q&A, Profil.
- **Admin** (`/admin`): CRUD untuk kelas, eBook, prompt, tutorial, pengumuman, kategori, coach, servis; muat naik video/PDF/gambar; statistik; pengguna & peranan; bayaran & akses; tetapan laman.
- **Peranan:** Super Admin (semua) · Content Manager (bahan pembelajaran & kategori) · Coach (kandungan milik sendiri, profil & servis sendiri) · Member.
- **Akses kandungan:** *Free for Members* = ahli berstatus `active` (diluluskan admin). *Premium* = hanya jika wujud rekod `purchases.status = 'paid'`. Log masuk sahaja TIDAK memberi akses premium.

## Keselamatan (ringkas)
- Semua kebenaran dikuatkuasakan oleh **Row Level Security** di Postgres, bukan sekadar UI.
- Jadual kandungan hanya boleh dibaca staff/coach pemilik. Ahli membaca melalui *view* (`v_classes`, `v_prompts`, …) yang menyembunyikan video/prompt/fail jika tiada akses.
- Video & PDF dalam bucket **peribadi** `protected-media`; dipaparkan melalui *signed URL* hanya jika polisi storan membenarkan.
- Ahli tidak boleh menukar peranan/status sendiri (trigger), tidak boleh menanda bayaran sebagai `paid` (hanya Super Admin / webhook).

## Setup
1. **Supabase:** buat projek di supabase.com.
2. SQL Editor → jalankan `supabase/migrations/0001_schema.sql`, kemudian `supabase/seed.sql` (data awal: kategori, 4 coach, servis – placeholder boleh disunting).
3. Authentication → URL Configuration: *Site URL* = URL website anda; *Redirect URLs* tambah `https://DOMAIN/auth/callback`. (Pilihan: matikan "Confirm email" untuk ujian.)
4. `cp .env.example .env.local` dan isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`.
5. `npm install && npm run dev` → http://localhost:3000
6. **Daftar akaun pertama**, kemudian jadikan Super Admin (SQL Editor):
   ```sql
   update public.profiles set role = 'super_admin', status = 'active' where email = 'emel-anda@contoh.com';
   ```
7. Log masuk → `/admin`. Tetapkan di **Tetapan Laman**: pautan WhatsApp Group, arahan pembayaran, WhatsApp umum, dsb. Pautkan akaun coach (peranan *Coach*) di **Admin › Coach**.

## Pengurusan ahli
Secara lalai ahli baharu `pending`. Luluskan di **Admin › Pengguna & Akses** (atau hidupkan "Lulus ahli baharu secara automatik" di Tetapan).

## Pembayaran & payment gateway
- Ahli menekan "Minta Akses / Beli" → rekod `purchases` berstatus `pending` + arahan bayaran (dari Tetapan).
- Super Admin mengesahkan di **Admin › Bayaran & Akses** (atau beri akses manual). Hanya selepas `paid` kandungan dibuka.
- **Sambung gateway:** tetapkan `SUPABASE_SERVICE_ROLE_KEY` dan `PAYMENT_WEBHOOK_SECRET`, kemudian gateway/perantara menghantar POST ke `/api/webhooks/payment` (lihat komen dalam `src/app/api/webhooks/payment/route.ts`) dengan tandatangan HMAC-SHA256. Anda perlu menambah langkah mencipta bil/bayaran di gateway pilihan (contoh: ToyyibPay, Billplz, Stripe) dalam `requestPurchase` (`src/app/dashboard/actions.ts`) dan menyesuaikan pengesahan tandatangan mengikut gateway. **Tidak termasuk** integrasi gateway tertentu.

## Video & fail besar
Muat naik terus ke Supabase Storage tertakluk pada had saiz fail pelan anda (percuma: 50MB). Untuk rakaman kelas panjang, gunakan pautan **YouTube (Unlisted) / Vimeo** – disokong dan "sambung tontonan" berfungsi untuk YouTube & fail terus. Nota: pautan YouTube/Vimeo tidak menghalang orang yang mempunyai pautan; untuk perlindungan ketat gunakan muat naik fail.

## Struktur
```
supabase/migrations   skema, RLS, view, storan
supabase/seed.sql     data awal
src/lib/resources.ts  konfigurasi medan admin (tambah modul baharu di sini)
src/app/(site)        laman awam      src/app/dashboard  hub ahli      src/app/admin  panel admin
```

Panduan deployment: lihat [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
