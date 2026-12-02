-- Run once in Supabase → SQL Editor to add the Impression field.
alter table public.designs add column if not exists impressions int check (impressions between 1 and 20);

notify pgrst, 'reload schema';
