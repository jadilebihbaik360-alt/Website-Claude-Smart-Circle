-- =====================================================================
-- DATA AWAL (hanya maklumat yang diberikan oleh pemilik projek).
-- Semua nilai boleh disunting melalui Admin Dashboard.
-- Teks penerangan servis / bio coach ialah PLACEHOLDER.
-- =====================================================================

-- Kategori bank prompt
insert into public.categories (type, name, slug, sort_order) values
 ('prompt','Content Creation','content-creation',1),
 ('prompt','Video Editing','video-editing',2),
 ('prompt','Marketing & Copywriting','marketing-copywriting',3),
 ('prompt','Business Management','business-management',4),
 ('prompt','Website Development','website-development',5),
 ('prompt','Graphic Design','graphic-design',6),
 ('prompt','Automation','automation',7),
 ('prompt','Education','education',8),
 ('prompt','Productivity','productivity',9)
on conflict do nothing;

-- Kategori tutorial
insert into public.categories (type, name, slug, sort_order) values
 ('tutorial','Claude','claude',1),
 ('tutorial','Claude Code','claude-code',2),
 ('tutorial','GitHub','github',3),
 ('tutorial','AI Video Editing','ai-video-editing',4),
 ('tutorial','Website Development','website-development',5)
on conflict do nothing;

-- Kategori kelas & eBook (permulaan - boleh ditambah/diubah)
insert into public.categories (type, name, slug, sort_order) values
 ('class','Kelas Asas Claude Smart Circle','kelas-asas',1),
 ('ebook','Panduan Digital','panduan-digital',1)
on conflict do nothing;

-- Coach
insert into public.coaches (name, specialty, whatsapp, sort_order) values
 ('Coach Mus',     'Video Production & Editing',            '011-6085 4191', 1),
 ('Coach Azri',    'Auto Post & Business Management',       '011-2103 0274', 2),
 ('Coach Solihin', 'Landing Page & Website Development',    '013-674 4038',  3),
 ('Coach Anam',    'Apps Development',                      '019-800 9421',  4);

-- Personal Class - One-to-One Coaching
insert into public.services (kind, title, coach_id, sort_order, description)
select 'coaching', v.title, c.id, v.ord, 'Penerangan servis ini akan dikemas kini oleh admin.'
from (values
  ('Auto Post',          'Coach Azri',    1),
  ('Urus Perniagaan',    'Coach Azri',    2),
  ('Bina Website',       'Coach Solihin', 3),
  ('Buat Video',         'Coach Mus',     4),
  ('Sistem Pendaftaran', 'Coach Anam',    5)
) as v(title, coach, ord) join public.coaches c on c.name = v.coach;

-- Product Development - Kami Siapkan
-- (coach bagi Sistem Bayaran/Billing & Poster Design belum ditetapkan - tugaskan melalui admin)
insert into public.services (kind, title, coach_id, sort_order, description)
select 'product', v.title, (select id from public.coaches where name = v.coach), v.ord,
       'Penerangan servis ini akan dikemas kini oleh admin.'
from (values
  ('Landing Page',            'Coach Solihin', 1),
  ('Sistem Bayaran / Billing', null,           2),
  ('Apps Development',        'Coach Anam',    3),
  ('Video Production',        'Coach Mus',     4),
  ('Video Editing',           'Coach Mus',     5),
  ('Poster Design',           null,            6),
  ('Setup Auto Post',         'Coach Azri',    7)
) as v(title, coach, ord);

-- eBook Claude Smart Circle (draf sehingga fail PDF dimuat naik & diterbitkan oleh admin)
insert into public.ebooks (title, synopsis, contents, access_level, price_mode, price, status, category_id)
select 'Ebook Claude Smart Circle',
       'Harga sumbangan bermula RM5. Bayaran mengikut kemampuan pembeli.',
       E'Panduan Claude\nVideo\nLanding page',
       'premium', 'pwyw', 5.00, 'draft',
       (select id from public.categories where type = 'ebook' and slug = 'panduan-digital');
