create table if not exists waitlist (
  email text primary key,
  first_name text,
  answers jsonb,
  created_at timestamptz default now()
);
alter table waitlist enable row level security;
