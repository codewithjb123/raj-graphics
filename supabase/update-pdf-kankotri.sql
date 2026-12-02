-- Run once in Supabase → SQL Editor to add PDF Kankotri to your existing database.

-- 1. Remove the column from the earlier "PDF on every design" test (safe if it was never added)
alter table public.designs drop column if exists pdf_path;

-- 2. Categories can be marked as PDF categories
alter table public.categories add column if not exists is_pdf boolean not null default false;

-- 3. Add the PDF Kankotri category (at the end of the list)
insert into public.categories (slug, name_en, name_gu, sort_order, is_pdf)
select 'pdf-kankotri', 'PDF Kankotri', 'PDF કંકોત્રી', coalesce(max(sort_order), 0) + 1, true
from public.categories
on conflict (slug) do update set is_pdf = true;
