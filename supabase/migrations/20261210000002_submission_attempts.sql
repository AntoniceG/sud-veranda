-- Limite d'envois du devis par visiteur. On ne garde qu'une empreinte (HMAC) de l'adresse IP,
-- effacée par la tâche quotidienne. Accès serveur uniquement, comme les leads.

create table if not exists public.submission_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists submission_attempts_idx
  on public.submission_attempts (ip_hash, created_at);

alter table public.submission_attempts enable row level security;
revoke all on public.submission_attempts from anon, authenticated;

-- Retourne false si l'empreinte a déjà atteint la limite ; sinon enregistre l'envoi.
-- Le verrou évite que des envois simultanés passent tous sous la limite.
create or replace function public.register_submission_attempt(
  p_ip_hash text,
  p_max integer,
  p_window_seconds integer
) returns boolean
language plpgsql
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_ip_hash, 0));
  if (
    select count(*) from public.submission_attempts
    where ip_hash = p_ip_hash and created_at > now() - make_interval(secs => p_window_seconds)
  ) >= p_max then
    return false;
  end if;
  insert into public.submission_attempts (ip_hash) values (p_ip_hash);
  return true;
end;
$$;

revoke execute on function public.register_submission_attempt(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.register_submission_attempt(text, integer, integer)
  to service_role;
