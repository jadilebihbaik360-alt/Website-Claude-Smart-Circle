-- =====================================================================
-- CLAUDE SMART CIRCLE - Database schema
-- Jalankan dalam Supabase SQL Editor (atau `supabase db push`).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Utiliti
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Profiles (1:1 dengan auth.users)
-- ---------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  phone       text,
  avatar_url  text,
  role        text not null default 'member'
              check (role in ('super_admin','content_manager','coach','member')),
  status      text not null default 'pending'
              check (status in ('pending','active','suspended')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Site settings (key/value, diurus melalui admin)
-- ---------------------------------------------------------------------
create table public.site_settings (
  key        text primary key,
  value      text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Helper functions (SECURITY DEFINER supaya tidak rekursif dengan RLS)
-- ---------------------------------------------------------------------
-- Peranan pengguna semasa. NULL jika tidak log masuk / digantung.
create or replace function public.current_role_name() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and status <> 'suspended'
$$;

create or replace function public.is_super_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role_name() = 'super_admin', false)
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role_name() in ('super_admin','content_manager'), false)
$$;

create or replace function public.is_coach() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role_name() = 'coach', false)
$$;

-- Ahli yang layak (diluluskan). Staff & coach dianggap layak.
create or replace function public.is_active_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and status = 'active')
$$;

-- Boleh mengurus baris milik sendiri (coach) atau semua (staff)
create or replace function public.can_manage_owned(p_owner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_staff() or (public.is_coach() and p_owner = auth.uid())
$$;

-- ---------------------------------------------------------------------
-- Pengurusan profil baharu & perlindungan lajur sensitif
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare auto_approve text;
begin
  select value into auto_approve from public.site_settings where key = 'auto_approve_members';
  insert into public.profiles (id, email, full_name, phone, status)
  values (new.id, new.email,
          nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
          nullif(trim(new.raw_user_meta_data->>'phone'), ''),
          case when auto_approve = 'true' then 'active' else 'pending' end);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Hanya Super Admin (atau SQL Editor / service role) boleh tukar role/status/email.
create or replace function public.protect_profile_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_super_admin() then
    new.role   := old.role;
    new.status := old.status;
    new.email  := old.email;
    new.id     := old.id;
  end if;
  return new;
end $$;

create trigger trg_profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- ---------------------------------------------------------------------
-- Kategori (class | ebook | prompt | tutorial)
-- ---------------------------------------------------------------------
create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  type       text not null check (type in ('class','ebook','prompt','tutorial')),
  name       text not null,
  slug       text not null,
  sort_order int  not null default 0,
  created_at timestamptz not null default now(),
  unique (type, slug)
);

-- ---------------------------------------------------------------------
-- Kandungan pembelajaran
-- access_level: free (percuma untuk ahli layak) | premium (perlu rekod bayaran)
-- ---------------------------------------------------------------------
create table public.classes (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  class_date   date,
  category_id  uuid references public.categories(id) on delete set null,
  thumbnail_url text,
  video_source text not null default 'url' check (video_source in ('url','upload')),
  video_url    text,
  video_path   text,
  access_level text not null default 'free' check (access_level in ('free','premium')),
  price_mode   text not null default 'fixed' check (price_mode in ('fixed','pwyw')),
  price        numeric(10,2) check (price is null or price >= 0),
  status       text not null default 'draft' check (status in ('draft','published')),
  owner_id     uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger trg_classes_updated before update on public.classes
  for each row execute function public.set_updated_at();

create table public.ebooks (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  synopsis       text,
  contents       text,                       -- kandungan / isi (satu item setiap baris)
  cover_url      text,
  preview_images text[] not null default '{}', -- halaman preview (awam)
  file_path      text,                       -- fail PDF dalam bucket protected-media
  category_id    uuid references public.categories(id) on delete set null,
  access_level   text not null default 'premium' check (access_level in ('free','premium')),
  price_mode     text not null default 'pwyw' check (price_mode in ('fixed','pwyw')),
  price          numeric(10,2) check (price is null or price >= 0), -- harga tetap / harga minimum
  status         text not null default 'draft' check (status in ('draft','published')),
  owner_id       uuid references public.profiles(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create trigger trg_ebooks_updated before update on public.ebooks
  for each row execute function public.set_updated_at();

create table public.prompts (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  description  text,
  example      text,                -- contoh penggunaan
  prompt_text  text not null,       -- arahan prompt lengkap
  category_id  uuid references public.categories(id) on delete set null,
  access_level text not null default 'free' check (access_level in ('free','premium')),
  price_mode   text not null default 'fixed' check (price_mode in ('fixed','pwyw')),
  price        numeric(10,2) check (price is null or price >= 0),
  status       text not null default 'draft' check (status in ('draft','published')),
  owner_id     uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger trg_prompts_updated before update on public.prompts
  for each row execute function public.set_updated_at();

create table public.tutorials (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  description     text,
  steps           text,             -- panduan langkah demi langkah (Markdown)
  category_id     uuid references public.categories(id) on delete set null,
  thumbnail_url   text,
  video_source    text not null default 'url' check (video_source in ('url','upload')),
  video_url       text,
  video_path      text,
  attachment_path text,             -- bahan sokongan (PDF dll) dalam protected-media
  access_level    text not null default 'free' check (access_level in ('free','premium')),
  price_mode      text not null default 'fixed' check (price_mode in ('fixed','pwyw')),
  price           numeric(10,2) check (price is null or price >= 0),
  sort_order      int not null default 0,
  status          text not null default 'draft' check (status in ('draft','published')),
  owner_id        uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create trigger trg_tutorials_updated before update on public.tutorials
  for each row execute function public.set_updated_at();

-- Sambung tontonan
create table public.class_progress (
  user_id          uuid not null references public.profiles(id) on delete cascade,
  item_type        text not null check (item_type in ('class','tutorial')),
  item_id          uuid not null,
  position_seconds numeric not null default 0,
  completed        boolean not null default false,
  updated_at       timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

-- ---------------------------------------------------------------------
-- Komuniti
-- ---------------------------------------------------------------------
create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  body       text,
  event_date timestamptz,
  link_url   text,
  is_pinned  boolean not null default false,
  status     text not null default 'published' check (status in ('draft','published')),
  owner_id   uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_announcements_updated before update on public.announcements
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Coach & servis
-- ---------------------------------------------------------------------
create table public.coaches (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid unique references public.profiles(id) on delete set null,
  name       text not null,
  specialty  text,
  bio        text,
  whatsapp   text,
  photo_url  text,
  sort_order int not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_coaches_updated before update on public.coaches
  for each row execute function public.set_updated_at();

create table public.services (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null check (kind in ('coaching','product')),
  title         text not null,
  description   text,
  coach_id      uuid references public.coaches(id) on delete set null,
  image_url     text,
  sample_images text[] not null default '{}',   -- contoh hasil kerja
  sample_url    text,                           -- pautan portfolio
  price_note    text,                           -- kosong = guna teks lalai dalam settings
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger trg_services_updated before update on public.services
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Pembelian / akses premium. SUMBER KEBENARAN akses premium.
-- Struktur sedia untuk payment gateway (provider, provider_ref).
-- ---------------------------------------------------------------------
create table public.purchases (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  item_type    text not null check (item_type in ('class','ebook','prompt','tutorial')),
  item_id      uuid not null,
  amount       numeric(10,2) not null check (amount >= 0),
  currency     text not null default 'MYR',
  status       text not null default 'pending'
               check (status in ('pending','paid','failed','refunded')),
  provider     text not null default 'manual',   -- manual | toyyibpay | billplz | stripe ...
  provider_ref text,                             -- ID transaksi dari gateway / no rujukan
  notes        text,
  paid_at      timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger trg_purchases_updated before update on public.purchases
  for each row execute function public.set_updated_at();
-- Satu rekod "paid" sahaja bagi setiap pengguna + item
create unique index purchases_one_paid on public.purchases (user_id, item_type, item_id)
  where status = 'paid';
create index purchases_user_idx on public.purchases (user_id);

-- ---------------------------------------------------------------------
-- Logik akses kandungan
-- ---------------------------------------------------------------------
create or replace function public.can_view_item(
  p_type text, p_id uuid, p_level text, p_owner uuid
) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when auth.uid() is null then false
    when public.current_role_name() is null then false           -- digantung
    when public.is_staff() then true
    when p_owner is not null and p_owner = auth.uid() then true   -- coach pemilik
    when p_level = 'free' then public.is_active_member()
    else exists (select 1 from public.purchases
                 where user_id = auth.uid() and item_type = p_type
                   and item_id = p_id and status = 'paid')
  end
$$;

-- Semak akses fail storan berdasarkan laluan: <jenis>/<uuid>/<nama-fail>
create or replace function public.can_access_path(p_name text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare t text := split_part(p_name, '/', 1); i uuid; ok boolean := false;
begin
  if public.is_staff() then return true; end if;
  begin i := split_part(p_name, '/', 2)::uuid; exception when others then return false; end;
  if t = 'classes' then
    select public.can_view_item('class', c.id, c.access_level, c.owner_id) into ok
      from public.classes c where c.id = i and (c.status = 'published' or c.owner_id = auth.uid());
  elsif t = 'ebooks' then
    select public.can_view_item('ebook', e.id, e.access_level, e.owner_id) into ok
      from public.ebooks e where e.id = i and (e.status = 'published' or e.owner_id = auth.uid());
  elsif t = 'tutorials' then
    select public.can_view_item('tutorial', x.id, x.access_level, x.owner_id) into ok
      from public.tutorials x where x.id = i and (x.status = 'published' or x.owner_id = auth.uid());
  end if;
  return coalesce(ok, false);
end $$;

-- ---------------------------------------------------------------------
-- VIEW untuk ahli: data teaser sentiasa kelihatan, medan sensitif
-- (video, prompt, fail) hanya dipaparkan jika can_view = true.
-- Jadual asas TIDAK boleh dibaca terus oleh ahli biasa.
-- ---------------------------------------------------------------------
create view public.v_classes with (security_barrier = true) as
select c.id, c.title, c.description, c.class_date, c.category_id, c.thumbnail_url,
       c.access_level, c.price_mode, c.price, c.video_source, c.created_at,
       a.ok as can_view,
       case when a.ok then c.video_url  end as video_url,
       case when a.ok then c.video_path end as video_path
from public.classes c
cross join lateral (select public.can_view_item('class', c.id, c.access_level, c.owner_id) as ok) a
where c.status = 'published';

create view public.v_ebooks with (security_barrier = true) as
select e.id, e.title, e.synopsis, e.contents, e.cover_url, e.preview_images, e.category_id,
       e.access_level, e.price_mode, e.price, e.created_at,
       a.ok as can_view,
       case when a.ok then e.file_path end as file_path
from public.ebooks e
cross join lateral (select public.can_view_item('ebook', e.id, e.access_level, e.owner_id) as ok) a
where e.status = 'published';

create view public.v_prompts with (security_barrier = true) as
select p.id, p.title, p.description, p.example, p.category_id,
       p.access_level, p.price_mode, p.price, p.created_at,
       a.ok as can_view,
       case when a.ok then p.prompt_text end as prompt_text
from public.prompts p
cross join lateral (select public.can_view_item('prompt', p.id, p.access_level, p.owner_id) as ok) a
where p.status = 'published';

create view public.v_tutorials with (security_barrier = true) as
select t.id, t.title, t.description, t.category_id, t.thumbnail_url, t.sort_order,
       t.access_level, t.price_mode, t.price, t.video_source, t.created_at,
       a.ok as can_view,
       case when a.ok then t.steps           end as steps,
       case when a.ok then t.video_url       end as video_url,
       case when a.ok then t.video_path      end as video_path,
       case when a.ok then t.attachment_path end as attachment_path
from public.tutorials t
cross join lateral (select public.can_view_item('tutorial', t.id, t.access_level, t.owner_id) as ok) a
where t.status = 'published';

-- ---------------------------------------------------------------------
-- Statistik asas untuk admin
-- ---------------------------------------------------------------------
create or replace function public.admin_stats() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then raise exception 'not allowed'; end if;
  return json_build_object(
    'members_total',   (select count(*) from profiles where role = 'member'),
    'members_active',  (select count(*) from profiles where role = 'member' and status = 'active'),
    'members_pending', (select count(*) from profiles where status = 'pending'),
    'classes',   (select count(*) from classes),
    'ebooks',    (select count(*) from ebooks),
    'prompts',   (select count(*) from prompts),
    'tutorials', (select count(*) from tutorials),
    'purchases_pending', (select count(*) from purchases where status = 'pending'),
    'purchases_paid',    (select count(*) from purchases where status = 'paid'),
    'revenue', coalesce((select sum(amount) from purchases where status = 'paid'), 0),
    'watchers_30d', (select count(distinct user_id) from class_progress
                     where updated_at > now() - interval '30 days')
  );
end $$;

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table public.profiles       enable row level security;
alter table public.site_settings  enable row level security;
alter table public.categories     enable row level security;
alter table public.classes        enable row level security;
alter table public.ebooks         enable row level security;
alter table public.prompts        enable row level security;
alter table public.tutorials      enable row level security;
alter table public.class_progress enable row level security;
alter table public.announcements  enable row level security;
alter table public.coaches        enable row level security;
alter table public.services       enable row level security;
alter table public.purchases      enable row level security;

-- profiles
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_super_admin());
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_super_admin())
  with check (id = auth.uid() or public.is_super_admin());

-- site_settings: awam boleh baca (tiada rahsia disimpan di sini); Super Admin sahaja tulis
create policy settings_read on public.site_settings for select using (true);
create policy settings_write on public.site_settings for all to authenticated
  using (public.is_super_admin()) with check (public.is_super_admin());

-- categories: awam baca; staff urus
create policy categories_read on public.categories for select using (true);
create policy categories_write on public.categories for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- Jadual kandungan: HANYA staff / coach pemilik boleh akses jadual asas.
-- Ahli membaca melalui view v_* (lihat di atas).
create policy classes_all on public.classes for all to authenticated
  using (public.can_manage_owned(owner_id)) with check (public.can_manage_owned(owner_id));
create policy ebooks_all on public.ebooks for all to authenticated
  using (public.can_manage_owned(owner_id)) with check (public.can_manage_owned(owner_id));
create policy prompts_all on public.prompts for all to authenticated
  using (public.can_manage_owned(owner_id)) with check (public.can_manage_owned(owner_id));
create policy tutorials_all on public.tutorials for all to authenticated
  using (public.can_manage_owned(owner_id)) with check (public.can_manage_owned(owner_id));

-- class_progress: milik pengguna sendiri
create policy progress_own on public.class_progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- announcements: ahli layak baca yang diterbitkan; staff / coach pemilik urus
create policy announcements_read on public.announcements for select to authenticated
  using ((status = 'published' and public.is_active_member()) or public.can_manage_owned(owner_id));
create policy announcements_write on public.announcements for all to authenticated
  using (public.can_manage_owned(owner_id)) with check (public.can_manage_owned(owner_id));

-- coaches: awam baca coach aktif; Super Admin urus semua; coach kemas kini profil sendiri
create policy coaches_read on public.coaches for select
  using (is_active or public.is_super_admin() or user_id = auth.uid());
create policy coaches_admin on public.coaches for all to authenticated
  using (public.is_super_admin()) with check (public.is_super_admin());
create policy coaches_self_update on public.coaches for update to authenticated
  using (user_id = auth.uid() and public.is_coach())
  with check (user_id = auth.uid() and public.is_coach());

-- services: awam baca servis aktif; Super Admin urus; coach urus servis yang ditugaskan kepadanya
create policy services_read on public.services for select
  using (is_active or public.is_super_admin()
         or coach_id in (select id from public.coaches where user_id = auth.uid()));
create policy services_admin on public.services for all to authenticated
  using (public.is_super_admin()) with check (public.is_super_admin());
create policy services_coach on public.services for all to authenticated
  using (public.is_coach() and coach_id in (select id from public.coaches where user_id = auth.uid()))
  with check (public.is_coach() and coach_id in (select id from public.coaches where user_id = auth.uid()));

-- purchases: pengguna baca rekod sendiri & hanya boleh mencipta permintaan 'pending'.
-- Hanya Super Admin (atau webhook melalui service role) boleh mengesahkan bayaran.
create policy purchases_read on public.purchases for select to authenticated
  using (user_id = auth.uid() or public.is_super_admin());
create policy purchases_request on public.purchases for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and provider = 'manual'
              and paid_at is null and public.current_role_name() is not null);
create policy purchases_own_pending_update on public.purchases for update to authenticated
  using (user_id = auth.uid() and status = 'pending')
  with check (user_id = auth.uid() and status = 'pending' and provider = 'manual' and paid_at is null);
create policy purchases_admin on public.purchases for all to authenticated
  using (public.is_super_admin()) with check (public.is_super_admin());

-- =====================================================================
-- GRANTS - kunci akses view & fungsi
-- =====================================================================
revoke all on public.v_classes, public.v_prompts, public.v_tutorials, public.v_ebooks from anon, authenticated;
grant select on public.v_classes, public.v_prompts, public.v_tutorials to authenticated;
grant select on public.v_ebooks to anon, authenticated;   -- katalog eBook boleh dilihat awam (teaser sahaja)

revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
revoke all on function public.can_access_path(text) from public, anon;
grant execute on function public.can_access_path(text) to authenticated;

-- =====================================================================
-- STORAGE
--   public-media    : gambar awam (thumbnail, cover, gambar coach, contoh kerja)
--   protected-media : video, PDF eBook, bahan sokongan (peribadi, diakses melalui signed URL)
-- Laluan: classes|ebooks|tutorials/<uuid>/<fail> , coaches|services/<uuid>/<fail>
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('public-media', 'public-media', true), ('protected-media', 'protected-media', false)
on conflict (id) do nothing;

create policy "public media: read" on storage.objects for select
  using (bucket_id = 'public-media');

create policy "protected media: read if entitled" on storage.objects for select to authenticated
  using (bucket_id = 'protected-media' and public.can_access_path(name));

create policy "media: upload by staff/coach" on storage.objects for insert to authenticated
  with check (bucket_id in ('public-media','protected-media')
              and public.current_role_name() in ('super_admin','content_manager','coach'));

create policy "media: update own or staff" on storage.objects for update to authenticated
  using (bucket_id in ('public-media','protected-media')
         and (public.is_staff() or owner_id = auth.uid()::text));

create policy "media: delete own or staff" on storage.objects for delete to authenticated
  using (bucket_id in ('public-media','protected-media')
         and (public.is_staff() or owner_id = auth.uid()::text));
