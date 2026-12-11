/**
 * Draf asas Polisi Privasi & Terma yang menerangkan bagaimana platform ini sebenarnya berfungsi.
 * Ia BUKAN nasihat undang-undang. Semak dan sunting di Admin > Tetapan Laman > Undang-undang
 * (disyorkan dirujuk kepada penasihat undang-undang sebelum pelancaran).
 */
export const privacyDefault = (biz: string, contact: string) => `
## Polisi Privasi

**Terakhir dikemas kini:** (isi tarikh di Tetapan Laman)

${biz} ("kami") mengendalikan platform Claude Smart Circle. Polisi ini menerangkan data peribadi yang kami kumpul dan cara ia digunakan, selaras dengan Akta Perlindungan Data Peribadi 2010 (PDPA) Malaysia.

### Data yang kami kumpul
- **Maklumat akaun:** nama penuh, alamat e-mel, nombor telefon dan kata laluan (disimpan dalam bentuk *hash*, kami tidak dapat melihatnya).
- **Aktiviti pembelajaran:** kemajuan menonton kelas dan tutorial.
- **Maklumat pembelian:** item yang dipohon, jumlah bayaran, status, dan **bukti pembayaran** yang anda muat naik (gambar atau PDF).
- **Mesej WhatsApp:** jika anda menghubungi kami melalui WhatsApp, komunikasi itu tertakluk kepada polisi WhatsApp.

### Cara kami menggunakan data
- Mendaftar dan mengesahkan keahlian, serta memberi akses kepada bahan pembelajaran.
- Mengesahkan pembayaran dan membuka akses premium.
- Menghubungi anda berkaitan akaun, kelas dan pengumuman.
- Menambah baik platform.

Kami **tidak menjual** data peribadi anda.

### Pihak ketiga yang memproses data
Platform ini menggunakan penyedia infrastruktur untuk menyimpan dan menyampaikan data, termasuk **Supabase** (pangkalan data, pengesahan dan storan fail) dan **Vercel** (hos laman web). Data mungkin diproses di pelayan di luar Malaysia.

### Keselamatan
Akses kepada data dihadkan mengikut peranan. Bukti pembayaran dan bahan berbayar disimpan secara peribadi. Walaupun kami mengambil langkah munasabah, tiada sistem yang selamat sepenuhnya.

### Penyimpanan
Data disimpan selagi akaun anda aktif atau selagi diperlukan untuk tujuan di atas, serta keperluan rekod perniagaan dan undang-undang.

### Hak anda
Anda boleh meminta untuk melihat, membetulkan atau memadam data peribadi anda, atau menarik balik persetujuan, dengan menghubungi kami. ${contact}

### Perubahan polisi
Kami boleh mengemas kini polisi ini. Versi terkini sentiasa dipaparkan di halaman ini.
`.trim();

export const termsDefault = (biz: string, contact: string) => `
## Terma Penggunaan

**Terakhir dikemas kini:** (isi tarikh di Tetapan Laman)

Dengan mendaftar atau menggunakan platform Claude Smart Circle yang dikendalikan oleh ${biz} ("kami"), anda bersetuju dengan terma berikut.

### 1. Akaun dan keahlian
- Anda mesti memberi maklumat yang benar dan menjaga kerahsiaan kata laluan anda.
- Pendaftaran baharu disemak dan diluluskan oleh pentadbir. Kami berhak menolak, menggantung atau menamatkan akaun yang melanggar terma ini.
- Akaun adalah untuk kegunaan peribadi anda. Anda tidak boleh berkongsi akses.

### 2. Kandungan ahli
- **Kandungan percuma untuk ahli** (seperti kelas asas) diberikan kepada ahli yang telah diluluskan.
- **Kandungan premium** hanya dibuka selepas pembayaran anda disahkan oleh kami. Mendaftar atau log masuk sahaja tidak memberi akses kepada kandungan premium.

### 3. Pembayaran
- Pembayaran dibuat melalui pindahan bank atau DuitNow QR ke akaun yang dipaparkan di platform, dan anda perlu memuat naik bukti pembayaran.
- Akses dibuka selepas pentadbir mengesahkan pembayaran, yang mungkin mengambil sedikit masa.
- Untuk eBook yang menggunakan harga sumbangan, jumlah minimum yang dinyatakan perlu dipatuhi.
- Bayaran balik, jika ada, diputuskan oleh pentadbir mengikut kes. Hubungi kami untuk bantuan.

### 4. Hak cipta dan penggunaan
- Semua kelas, eBook, prompt, tutorial dan bahan lain adalah milik kami atau penyumbangnya dan dilindungi hak cipta.
- Anda boleh menggunakannya untuk pembelajaran dan kerja anda sendiri. Anda **tidak boleh** menyalin, memuat naik semula, menjual atau mengedarkan bahan ini tanpa kebenaran bertulis.

### 5. Kelakuan
Anda tidak boleh menyalahgunakan platform, cuba mengakses data pihak lain, mengganggu sistem, atau menyalahgunakan komuniti.

### 6. Servis coaching dan pembangunan produk
Harga dan skop bagi servis coaching dan pembangunan produk dipersetujui secara berasingan melalui hubungan terus dengan coach atau pasukan kami.

### 7. Penafian
Bahan pembelajaran disediakan sebagai panduan umum. Kami tidak menjamin hasil tertentu daripada penggunaan alat AI atau panduan yang diajar. Platform disediakan "seperti sedia ada" dan kami tidak menjamin ia bebas gangguan.

### 8. Had liabiliti
Setakat yang dibenarkan undang-undang, kami tidak bertanggungjawab ke atas kerugian tidak langsung yang timbul daripada penggunaan platform.

### 9. Perubahan
Kami boleh mengemas kini terma ini. Penggunaan berterusan selepas perubahan bermakna anda menerimanya.

### 10. Undang-undang
Terma ini ditadbir oleh undang-undang Malaysia.

### Hubungi kami
${contact}
`.trim();
