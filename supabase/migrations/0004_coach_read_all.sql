-- Coach boleh MELIHAT semua kandungan (kelas, eBook, prompt, tutorial) dalam admin.
-- Mengedit / memadam tetap terhad kepada kandungan milik sendiri (polisi *_all dalam 0001).
create policy classes_coach_read   on public.classes   for select to authenticated using (public.is_coach());
create policy ebooks_coach_read    on public.ebooks    for select to authenticated using (public.is_coach());
create policy prompts_coach_read   on public.prompts   for select to authenticated using (public.is_coach());
create policy tutorials_coach_read on public.tutorials for select to authenticated using (public.is_coach());
