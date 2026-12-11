-- Kebenaran peringkat jadual (projek Supabase baharu tidak memberinya secara automatik).
-- RLS (0001) tetap menentukan baris mana boleh diakses.
grant usage on schema public to anon, authenticated;

grant select on public.categories, public.site_settings, public.coaches, public.services to anon;

grant select, insert, update, delete on
  public.profiles, public.site_settings, public.categories, public.classes, public.ebooks,
  public.prompts, public.tutorials, public.class_progress, public.announcements,
  public.coaches, public.services, public.purchases
to authenticated;

grant execute on function
  public.current_role_name(), public.is_super_admin(), public.is_staff(), public.is_coach(),
  public.is_active_member(), public.can_manage_owned(uuid),
  public.can_view_item(text, uuid, text, uuid)
to anon, authenticated;
