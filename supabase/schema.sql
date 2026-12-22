-- Tables

create table goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  description text,
  target_date date,
  created_at timestamptz not null default now()
);

create table notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  content text,
  created_at timestamptz not null default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  category text,
  due_date date,
  is_done boolean not null default false,
  completed_at timestamptz,
  note_id uuid references notes(id) on delete set null,
  goal_id uuid references goals(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Permissions

grant select, insert, update, delete on public.goals to authenticated;
grant select, insert, update, delete on public.notes to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;

-- Row Level Security

alter table goals enable row level security;
alter table notes enable row level security;
alter table tasks enable row level security;

create policy "Users manage their own goals"
  on goals
  for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users manage their own notes"
  on notes
  for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Users manage their own tasks"
  on tasks
  for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));