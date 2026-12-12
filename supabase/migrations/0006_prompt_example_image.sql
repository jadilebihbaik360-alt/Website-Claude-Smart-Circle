-- Gambar contoh hasil untuk setiap prompt (teaser, kelihatan kepada semua ahli)
alter table public.prompts add column if not exists example_image text;

create or replace view public.v_prompts with (security_barrier = true) as
select p.id, p.title, p.description, p.example, p.category_id,
       p.access_level, p.price_mode, p.price, p.created_at,
       a.ok as can_view,
       case when a.ok then p.prompt_text end as prompt_text,
       p.example_image
from public.prompts p
cross join lateral (select public.can_view_item('prompt', p.id, p.access_level, p.owner_id) as ok) a
where p.status = 'published';
