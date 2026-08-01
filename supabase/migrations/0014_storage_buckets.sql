-- =============================================================
-- 0014: Storage buckets
-- Each bucket is private; access is scoped by RLS to the owning
-- user's folder (files are stored under `${user_id}/...`).
-- =============================================================

insert into storage.buckets (id, name, public)
values
  ('attachments', 'attachments', false),
  ('notes', 'notes', false),
  ('project-images', 'project-images', false),
  ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "attachments_owner_rw" on storage.objects for all
  using (bucket_id = 'attachments' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'attachments' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "notes_owner_rw" on storage.objects for all
  using (bucket_id = 'notes' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'notes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "project_images_owner_rw" on storage.objects for all
  using (bucket_id = 'project-images' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'project-images' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "avatars_owner_write" on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "avatars_owner_update" on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "avatars_owner_delete" on storage.objects for delete
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "avatars_public_read" on storage.objects for select
  using (bucket_id = 'avatars');
