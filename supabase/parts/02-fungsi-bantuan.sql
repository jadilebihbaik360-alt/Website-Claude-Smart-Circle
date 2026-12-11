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

