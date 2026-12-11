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

