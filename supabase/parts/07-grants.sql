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

