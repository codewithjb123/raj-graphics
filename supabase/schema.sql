-- =====================================================================
-- Raj Graphics – database schema
-- Run this once in Supabase: Dashboard → SQL Editor → New query → Run
-- =====================================================================

-- ---------- Admins ----------------------------------------------------
-- Only users listed here can change data. Add yourself after your first
-- login (see README, step 4).
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Categories ------------------------------------------------
create table if not exists public.categories (
  id          bigint generated always as identity primary key,
  slug        text not null unique,
  name_en     text not null,
  name_gu     text not null default '',
  sort_order  int  not null default 0,
  is_pdf      boolean not null default false,  -- PDF Kankotri: designs are digital PDFs, pages get a watermark
  created_at  timestamptz not null default now()
);

-- ---------- Designs ---------------------------------------------------
do $$ begin
  create type public.design_range as enum ('budget', 'medium', 'heavy');
exception when duplicate_object then null; end $$;

create table if not exists public.designs (
  id             bigint generated always as identity primary key,
  code           text not null unique,                 -- e.g. RG-1045
  name           text not null default '',             -- e.g. Royal Box Kankotri
  category_id    bigint references public.categories (id) on delete set null, -- deleting a category keeps its designs
  range          public.design_range not null default 'medium',
  price          numeric(10, 2) not null check (price >= 0),   -- per card, in ₹
  offer_percent  int check (offer_percent between 1 and 90),  -- null = no offer
  offer_ends     date,                                         -- null = offer has no end date
  min_qty        int not null default 100 check (min_qty > 0),
  impressions    int check (impressions between 1 and 20),  -- printing impressions, e.g. 2, 3, 4 (optional)
  size           text not null default '',
  paper          text not null default '',
  ready_in_days  int,
  is_popular     boolean not null default false,
  is_trending    boolean not null default false,
  is_visible     boolean not null default true,   -- hide without deleting
  views          int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists designs_category_idx on public.designs (category_id);
create index if not exists designs_range_idx    on public.designs (range);
create index if not exists designs_popular_idx  on public.designs (is_popular) where is_popular;
create index if not exists designs_trending_idx on public.designs (is_trending) where is_trending;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists designs_touch on public.designs;
create trigger designs_touch before update on public.designs
  for each row execute function public.touch_updated_at();

-- ---------- Design photos ---------------------------------------------
create table if not exists public.design_photos (
  id          bigint generated always as identity primary key,
  design_id   bigint not null references public.designs (id) on delete cascade,
  path        text not null,              -- path inside the "designs" storage bucket
  position    int  not null default 0,    -- 0 = main photo
  created_at  timestamptz not null default now()
);

create index if not exists design_photos_design_idx on public.design_photos (design_id, position);

-- ---------- View counter (customers can call this, nothing else) ------
create or replace function public.increment_design_views(design_code text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.designs set views = views + 1 where code = design_code and is_visible;
$$;

grant execute on function public.increment_design_views(text) to anon, authenticated;

-- ---------- Table access for the website ------------------------------
-- New Supabase projects don't expose tables automatically, so grant access
-- here. Row level security below still decides what each user may do.
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.designs, public.design_photos to anon, authenticated;
grant insert, update, delete on public.categories, public.designs, public.design_photos to authenticated;
grant select on public.admins to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Row level security ----------------------------------------
alter table public.admins        enable row level security;
alter table public.categories    enable row level security;
alter table public.designs       enable row level security;
alter table public.design_photos enable row level security;

-- Everyone can read the catalogue
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);

drop policy if exists "public read designs" on public.designs;
create policy "public read designs" on public.designs for select using (is_visible or public.is_admin());

drop policy if exists "public read photos" on public.design_photos;
create policy "public read photos" on public.design_photos for select using (true);

-- Only admins can write
drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin write designs" on public.designs;
create policy "admin write designs" on public.designs for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin write photos" on public.design_photos;
create policy "admin write photos" on public.design_photos for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins see themselves" on public.admins;
create policy "admins see themselves" on public.admins for select using (user_id = auth.uid());

-- ---------- Photo storage ---------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('designs', 'designs', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- Deleting or replacing files needs read access too (customers read photos
-- through the public URL, which doesn't need a policy)
drop policy if exists "admin read photos" on storage.objects;
create policy "admin read photos" on storage.objects for select
  using (bucket_id = 'designs' and public.is_admin());

drop policy if exists "admin upload photos" on storage.objects;
create policy "admin upload photos" on storage.objects for insert
  with check (bucket_id = 'designs' and public.is_admin());

drop policy if exists "admin update photos" on storage.objects;
create policy "admin update photos" on storage.objects for update
  using (bucket_id = 'designs' and public.is_admin());

drop policy if exists "admin delete photos" on storage.objects;
create policy "admin delete photos" on storage.objects for delete
  using (bucket_id = 'designs' and public.is_admin());

-- ---------- Starting categories (edit or delete later in the admin panel)
insert into public.categories (slug, name_en, name_gu, sort_order) values
  ('box-kankotri',     'Box Kankotri',     'બોક્સ કંકોત્રી',    1),
  ('padding-kankotri', 'Padding Kankotri', 'પેડિંગ કંકોત્રી',   2),
  ('simple-kankotri',  'Simple / Flat',    'સાદી કંકોત્રી',     3),
  ('laser-cut',        'Laser Cut',        'લેસર કટ કંકોત્રી', 4),
  ('scroll-kankotri',  'Scroll Kankotri',  'સ્ક્રોલ કંકોત્રી',  5),
  ('other-cards',      'Other Cards',      'અન્ય કાર્ડ',         6)
on conflict (slug) do nothing;

insert into public.categories (slug, name_en, name_gu, sort_order, is_pdf) values
  ('pdf-kankotri', 'PDF Kankotri', 'PDF કંકોત્રી', 7, true)
on conflict (slug) do nothing;
