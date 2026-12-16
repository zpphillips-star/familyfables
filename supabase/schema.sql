-- Run once in the Supabase SQL editor for the Family Fables project.
-- Row Level Security is on with no public policies, so only the server
-- (using the service role key in Vercel) can read or write these tables.

create table if not exists public.subscribers (
  id bigint generated always as identity primary key,
  email text not null unique,
  first_name text,
  source text,
  created_at timestamptz not null default now()
);
alter table public.subscribers enable row level security;

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  phone text,
  items jsonb not null,           -- [{ "slug": "...", "title": "...", "qty": 1 }]
  sign_to text,                   -- names to sign the books to
  delivery text not null,         -- 'pickup' or 'ship'
  ship_address text,
  notes text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
