-- ========================================
-- Skylane Operations — Supabase Schema
-- วิธีใช้: คัดลอก SQL นี้ไปรันใน
-- Supabase Dashboard → SQL Editor
-- ========================================

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null unique,
  display_name text not null,
  role        text not null check (role in ('admin','supervisor','officer','viewer')) default 'officer',
  active      boolean not null default true,
  created_at  timestamptz default now(),
  last_login_at timestamptz
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'officer')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Update last_login_at
create or replace function public.handle_user_login()
returns trigger language plpgsql security definer as $$
begin
  update public.profiles set last_login_at = now() where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_login on auth.users;
create trigger on_auth_user_login
  after update of last_sign_in_at on auth.users
  for each row execute procedure public.handle_user_login();


-- 2. Detail Walks
create table if not exists public.detail_walks (
  id          uuid primary key default gen_random_uuid(),
  zone        text not null check (zone in ('balance_bike_park','balance_bike_adventure_park','skybridge','kids_bike_park','small_track_jogging')),
  date        date not null,
  issue       text not null,
  pictures    text[] default '{}',
  status      text not null check (status in ('pending','in_progress','done')) default 'pending',
  fixed_at    timestamptz,
  fixed_by    uuid references public.profiles(id),
  note        text,
  created_by  uuid not null references public.profiles(id),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create index if not exists detail_walks_zone_idx on public.detail_walks(zone);
create index if not exists detail_walks_status_idx on public.detail_walks(status);
create index if not exists detail_walks_date_idx on public.detail_walks(date desc);


-- 3. Emergency Cases
create table if not exists public.emergency_cases (
  id                  uuid primary key default gen_random_uuid(),
  case_type           text not null check (case_type in ('crack_track','accident_main','accident_kids')),
  case_no             text not null unique,
  date                date not null,
  status              text not null check (status in ('open','in_progress','closed')) default 'open',
  remark              text,
  pictures            text[] default '{}',
  -- Location
  pole_no             text,
  location_km         text,
  location_pump       text,
  location_other      text,
  -- Crack track specific
  lanes               text[],
  inspector           text,
  fix_date            date,
  fix_details         text,
  -- Accident specific
  arrival_time        time,
  rescue_duration_min integer,
  injury_type         text,
  case_type_detail    text,
  operation           text,
  credit              text,
  victim              jsonb,
  -- Meta
  created_by          uuid not null references public.profiles(id),
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

create index if not exists emergency_cases_type_idx on public.emergency_cases(case_type);
create index if not exists emergency_cases_status_idx on public.emergency_cases(status);
create index if not exists emergency_cases_date_idx on public.emergency_cases(date desc);


-- 4. Parts Replacements
create table if not exists public.parts_replacements (
  id                uuid primary key default gen_random_uuid(),
  bike_code         text not null,
  date              date not null,
  issue_category    text not null check (issue_category in ('handle','tire','brake','chain','seat','pedal','frame','other')),
  problem_detail    text not null,
  repair_type       text not null check (repair_type in ('general','replace','other')) default 'general',
  sent_for_repair_at date,
  status            text not null check (status in ('pending','repairing','done')) default 'pending',
  note              text,
  created_by        uuid not null references public.profiles(id),
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

create index if not exists parts_bike_code_idx on public.parts_replacements(bike_code);
create index if not exists parts_status_idx on public.parts_replacements(status);
create index if not exists parts_date_idx on public.parts_replacements(date desc);


-- 5. Audit Logs
create table if not exists public.audit_logs (
  id          uuid primary key default gen_random_uuid(),
  action      text not null check (action in ('create','update','delete')),
  table_name  text not null,
  record_id   uuid not null,
  user_id     uuid references public.profiles(id),
  before      jsonb,
  after       jsonb,
  created_at  timestamptz default now()
);

create index if not exists audit_logs_table_idx on public.audit_logs(table_name);
create index if not exists audit_logs_date_idx on public.audit_logs(created_at desc);


-- ========================================
-- Row Level Security (RLS)
-- ========================================

alter table public.profiles enable row level security;
alter table public.detail_walks enable row level security;
alter table public.emergency_cases enable row level security;
alter table public.parts_replacements enable row level security;
alter table public.audit_logs enable row level security;

-- Helper function to get current user's role
create or replace function public.get_my_role()
returns text language sql security definer stable as $$
  select role from public.profiles where id = auth.uid() and active = true;
$$;

-- Profiles: ดูได้ทุกคน, แก้ไขได้เฉพาะตัวเองหรือ admin
create policy "profiles_select" on public.profiles for select to authenticated using (true);
create policy "profiles_update_self" on public.profiles for update to authenticated using (id = auth.uid() or get_my_role() = 'admin');
create policy "profiles_insert_admin" on public.profiles for insert to authenticated with check (get_my_role() = 'admin');

-- Detail Walks
create policy "dw_select" on public.detail_walks for select to authenticated using (true);
create policy "dw_insert" on public.detail_walks for insert to authenticated with check (get_my_role() in ('admin','supervisor','officer'));
create policy "dw_update" on public.detail_walks for update to authenticated using (
  get_my_role() in ('admin','supervisor') or (get_my_role() = 'officer' and created_by = auth.uid())
);
create policy "dw_delete" on public.detail_walks for delete to authenticated using (get_my_role() = 'admin');

-- Emergency Cases
create policy "ec_select" on public.emergency_cases for select to authenticated using (true);
create policy "ec_insert" on public.emergency_cases for insert to authenticated with check (get_my_role() in ('admin','supervisor','officer'));
create policy "ec_update" on public.emergency_cases for update to authenticated using (
  get_my_role() in ('admin','supervisor') or (get_my_role() = 'officer' and created_by = auth.uid())
);
create policy "ec_delete" on public.emergency_cases for delete to authenticated using (get_my_role() = 'admin');

-- Parts Replacements
create policy "pr_select" on public.parts_replacements for select to authenticated using (true);
create policy "pr_insert" on public.parts_replacements for insert to authenticated with check (get_my_role() in ('admin','supervisor','officer'));
create policy "pr_update" on public.parts_replacements for update to authenticated using (
  get_my_role() in ('admin','supervisor') or (get_my_role() = 'officer' and created_by = auth.uid())
);
create policy "pr_delete" on public.parts_replacements for delete to authenticated using (get_my_role() = 'admin');

-- Audit Logs
create policy "al_select" on public.audit_logs for select to authenticated using (get_my_role() in ('admin','supervisor'));
create policy "al_insert" on public.audit_logs for insert to authenticated with check (true);


-- ========================================
-- Storage: Photos bucket
-- ========================================
-- ทำใน Supabase Dashboard → Storage → สร้าง bucket ชื่อ "photos" (Public)
-- แล้วเพิ่ม policy:
--   Allow authenticated users to upload (INSERT)
--   Allow public read (SELECT)
