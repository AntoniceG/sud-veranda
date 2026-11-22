-- Leads du formulaire /devis. Écriture et lecture par le serveur uniquement (clé service_role) :
-- la RLS est activée sans aucune politique, donc fermée au public (anon) et aux utilisateurs connectés.

create extension if not exists pgcrypto;

create sequence if not exists public.leads_ref_seq;

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  ref_number integer not null default nextval('public.leads_ref_seq'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'quote_sent', 'won', 'lost', 'spam')),

  project_type text not null,
  postal_code text not null check (postal_code ~ '^[0-9]{5}$'),
  property_type text not null,
  occupancy text not null,
  timeline text not null,
  description text,

  full_name text not null,
  phone text not null,
  email text not null,
  call_slot text,

  consent_at timestamptz not null,
  consent_version text not null,

  utm jsonb not null default '{}'::jsonb,
  landing_path text,
  referrer text,

  confirmation_email_sent_at timestamptz,
  notification_email_sent_at timestamptz,
  webhook_sent_at timestamptz,

  notes text
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_duplicate_idx on public.leads (email, project_type, created_at desc);

-- Historique de chaque lead : création, e-mails, webhook, changements de statut.
-- Aucune donnée personnelle dans `data`.
create table if not exists public.lead_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  type text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists lead_events_lead_idx on public.lead_events (lead_id, created_at);

-- Profils autorisés à consulter les leads (tableau de bord d'administration, à venir).
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at before update on public.leads
  for each row execute function public.set_updated_at();

alter table public.leads enable row level security;
alter table public.lead_events enable row level security;
alter table public.admin_profiles enable row level security;

revoke all on public.leads, public.lead_events, public.admin_profiles from anon, authenticated;
revoke all on sequence public.leads_ref_seq from anon, authenticated;
