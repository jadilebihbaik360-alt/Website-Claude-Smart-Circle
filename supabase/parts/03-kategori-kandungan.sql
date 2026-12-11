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

