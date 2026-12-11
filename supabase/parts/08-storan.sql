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
