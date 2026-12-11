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

