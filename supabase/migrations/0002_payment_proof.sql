-- Bukti pembayaran (pindahan bank / DuitNow QR) - tanpa payment gateway
alter table public.purchases add column if not exists proof_path text;

insert into storage.buckets (id, name, public) values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

-- Laluan: <user_id>/<purchase_id>/<fail>
create policy "proofs: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "proofs: read own or admin" on storage.objects for select to authenticated
  using (bucket_id = 'payment-proofs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_super_admin()));
create policy "proofs: delete own or admin" on storage.objects for delete to authenticated
  using (bucket_id = 'payment-proofs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_super_admin()));
