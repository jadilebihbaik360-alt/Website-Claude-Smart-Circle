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

