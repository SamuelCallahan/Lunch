create extension if not exists pgcrypto;

create type public.family_role as enum ('parent', 'kid', 'family');

create table public.family_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  approved_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null,
  role public.family_role not null default 'family',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lunches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date_eaten date not null default current_date,
  notes text,
  tags text[] not null default '{}',
  ingredients text[] not null default '{}',
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.lunch_photos (
  id uuid primary key default gen_random_uuid(),
  lunch_id uuid not null references public.lunches(id) on delete cascade,
  storage_path text not null,
  created_at timestamptz not null default now()
);

create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  lunch_id uuid not null references public.lunches(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  score int not null check (score between 1 and 5),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lunch_id, user_id)
);

create table public.meal_ideas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  source_url text,
  notes text,
  photo_url text,
  ingredients text[] not null default '{}',
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  source_meal_idea_id uuid references public.meal_ideas(id) on delete set null,
  added_by uuid not null references auth.users(id) on delete cascade,
  checked boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.family_members enable row level security;
alter table public.profiles enable row level security;
alter table public.lunches enable row level security;
alter table public.lunch_photos enable row level security;
alter table public.ratings enable row level security;
alter table public.meal_ideas enable row level security;
alter table public.grocery_items enable row level security;

create or replace function public.is_family_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.family_members
    where user_id = auth.uid()
  );
$$;

create policy "family can read family members" on public.family_members
  for select using (public.is_family_member());

create policy "family can read profiles" on public.profiles
  for select using (public.is_family_member());

create policy "users can read own profile" on public.profiles
  for select using (id = auth.uid());

create policy "users can upsert own profile" on public.profiles
  for insert with check (id = auth.uid());

create policy "users can update own profile" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

create policy "family can read lunches" on public.lunches
  for select using (public.is_family_member());

create policy "family can create lunches" on public.lunches
  for insert with check (public.is_family_member() and created_by = auth.uid());

create policy "family can read lunch photos" on public.lunch_photos
  for select using (public.is_family_member());

create policy "family can create lunch photos" on public.lunch_photos
  for insert with check (public.is_family_member());

create policy "family can read ratings" on public.ratings
  for select using (public.is_family_member());

create policy "users can create own ratings" on public.ratings
  for insert with check (public.is_family_member() and user_id = auth.uid());

create policy "users can update own ratings" on public.ratings
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "family can read meal ideas" on public.meal_ideas
  for select using (public.is_family_member());

create policy "family can create meal ideas" on public.meal_ideas
  for insert with check (public.is_family_member() and created_by = auth.uid());

create policy "family can read groceries" on public.grocery_items
  for select using (public.is_family_member());

create policy "family can create groceries" on public.grocery_items
  for insert with check (public.is_family_member() and added_by = auth.uid());

create policy "family can update groceries" on public.grocery_items
  for update using (public.is_family_member()) with check (public.is_family_member());

insert into storage.buckets (id, name, public)
values ('lunch-photos', 'lunch-photos', false)
on conflict (id) do nothing;

create policy "family can upload lunch photos" on storage.objects
  for insert with check (
    bucket_id = 'lunch-photos'
    and public.is_family_member()
  );

create policy "family can read lunch photos" on storage.objects
  for select using (
    bucket_id = 'lunch-photos'
    and public.is_family_member()
  );

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(split_part(new.email, '@', 1), 'Family Member'),
    'family'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- After each family member signs in once, approve them with:
-- insert into public.family_members (user_id)
-- select id from auth.users where email = 'person@example.com';
