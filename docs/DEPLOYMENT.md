# Panduan Deployment

## Vercel (disyorkan)
1. Push repo ke GitHub → Vercel › *Add New Project* › pilih repo (framework Next.js dikesan automatik).
2. Environment Variables (Production): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (cth. `https://domain-anda.com`). Webhook bayaran pilihan sahaja (tidak diperlukan untuk pindahan bank).
3. Deploy. Tambah domain di *Settings › Domains*.
4. Supabase › Authentication › URL Configuration: Site URL = domain anda; Redirect URLs: `https://domain-anda.com/auth/callback`.
5. Supabase › Authentication › SMTP: sediakan SMTP sendiri (e-mel lalai Supabase terhad kadar) supaya e-mel pengesahan & reset password sampai.

## Netlify / VPS
- Netlify: guna plugin Next.js rasmi, env var sama. VPS: `npm ci && npm run build && npm start` di belakang Nginx + HTTPS.

## Senarai semak sebelum live
- [ ] Skema + seed dijalankan; Super Admin pertama dicipta.
- [ ] Bucket `public-media` (awam) dan `protected-media` (peribadi) wujud (dicipta oleh migrasi).
- [ ] Tetapan Laman diisi: WhatsApp group, arahan bayaran, WhatsApp pengesahan.
- [ ] Servis & coach disemak; gambar coach dimuat naik; coach dipautkan ke akaun masing-masing.
- [ ] Uji: daftar → (ditolak akses sebelum lulus) → lulus → kandungan percuma → permintaan premium → sahkan bayaran → akses dibuka.
- [ ] SMTP disetkan; Supabase backup dihidupkan.
