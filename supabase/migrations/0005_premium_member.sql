-- Ahli Premium = pelanggan servis one-to-one. Ditandakan oleh Super Admin.
-- Ahli premium (aktif) membuka SEMUA kandungan premium secara automatik.
alter table public.profiles add column if not exists is_premium boolean not null default false;

create or replace function public.is_premium_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and status = 'active' and is_premium)
$$;
revoke all on function public.is_premium_member() from public, anon;
grant execute on function public.is_premium_member() to authenticated;

-- Hanya Super Admin boleh tukar role/status/email/is_premium.
create or replace function public.protect_profile_columns() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_super_admin() then
    new.role       := old.role;
    new.status     := old.status;
    new.email      := old.email;
    new.is_premium := old.is_premium;
    new.id         := old.id;
  end if;
  return new;
end $$;

create or replace function public.can_view_item(
  p_type text, p_id uuid, p_level text, p_owner uuid
) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when auth.uid() is null then false
    when public.current_role_name() is null then false
    when public.is_staff() then true
    when p_owner is not null and p_owner = auth.uid() then true
    when p_level = 'free' then public.is_active_member()
    when public.is_premium_member() then true                     -- pelanggan one-to-one
    else exists (select 1 from public.purchases
                 where user_id = auth.uid() and item_type = p_type
                   and item_id = p_id and status = 'paid')
  end
$$;
