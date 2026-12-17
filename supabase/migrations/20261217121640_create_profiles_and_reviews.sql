-- Each demo profile can be linked to a Supabase Auth account at login setup.
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null check (name ~ '[^[:space:]]'),
  email text not null unique check (email = lower(btrim(email)) and email <> ''),
  department text not null,
  designation text not null,
  role text not null check (role in ('manager', 'employee')),
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id),
  manager_id uuid not null references public.profiles(id),
  review_month date not null,
  output_quality numeric not null check (output_quality in (1, 2, 3, 4, 5)),
  attendance numeric not null check (attendance in (1, 2, 3, 4, 5)),
  teamwork numeric not null check (teamwork in (1, 2, 3, 4, 5)),
  comment text not null check (comment ~ '[^[:space:]]'),
  created_at timestamptz not null default now(),
  constraint one_review_per_month unique (employee_id, review_month),
  constraint first_day_of_month check (extract(day from review_month) = 1),
  constraint no_self_review check (manager_id <> employee_id)
);

create index reviews_by_manager on public.reviews (manager_id, review_month);

-- Keep helpers outside the public API.
create schema if not exists private;

create function private.validate_review()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.review_month > (now() at time zone 'Asia/Kolkata')::date then
    raise exception 'A review cannot be submitted for a future month.' using errcode = '23514';
  end if;

  if not exists (select 1 from public.profiles where id = new.manager_id and role = 'manager') then
    raise exception 'The reviewer must be a manager.' using errcode = '23514';
  end if;

  if not exists (select 1 from public.profiles where id = new.employee_id and role = 'employee') then
    raise exception 'The review must be for an employee.' using errcode = '23514';
  end if;
  return new;
end;
$$;

create trigger validate_review
before insert or update on public.reviews
for each row execute function private.validate_review();

-- Read the signed-in manager's ID without recursively querying profile policies.
create function private.manager_id()
returns uuid
language sql stable security definer
set search_path = ''
as $$
  select id from public.profiles
  where auth_user_id = (select auth.uid()) and role = 'manager';
$$;

revoke all on function private.validate_review() from public, anon, authenticated;
revoke all on function private.manager_id() from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.manager_id() to authenticated;

alter table public.profiles enable row level security;
alter table public.reviews enable row level security;

revoke all on public.profiles, public.reviews from public, anon, authenticated;
grant select on public.profiles, public.reviews to authenticated;
grant insert (employee_id, manager_id, review_month, output_quality, attendance, teamwork, comment)
  on public.reviews to authenticated;

-- The prototype has one team. Employees can read only their own records.
create policy "Read own profile or manage team" on public.profiles
for select to authenticated
using (auth_user_id = (select auth.uid()) or (select private.manager_id()) is not null);

create policy "Read own reviews or manage team" on public.reviews
for select to authenticated
using (
  employee_id = (select id from public.profiles where auth_user_id = (select auth.uid()))
  or (select private.manager_id()) is not null
);

create policy "Managers submit their own reviews" on public.reviews
for insert to authenticated
with check (manager_id = (select private.manager_id()));
