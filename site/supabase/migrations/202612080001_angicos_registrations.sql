begin;

-- Cada inscrição ocupa um dos 100 números únicos. A restrição do banco impede
-- ultrapassar o limite, inclusive em envios concorrentes ou inserções diretas.
create table if not exists public.angicos_registrations (
  protocol text primary key default ('ANG-' || upper(replace(gen_random_uuid()::text, '-', ''))),
  request_key uuid not null unique,
  slot smallint not null unique check (slot between 1 and 100),
  full_name text not null check (char_length(full_name) between 3 and 160),
  email text not null unique check (email = lower(btrim(email)) and char_length(email) <= 254),
  institution text not null default '' check (char_length(institution) <= 200),
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.angicos_registrations enable row level security;
revoke all on table public.angicos_registrations from public, anon, authenticated;

create or replace function public.angicos_registration_availability()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('capacity', 100, 'remaining', greatest(0, 100 - count(*)), 'open', count(*) < 100)
  from public.angicos_registrations;
$$;

create or replace function public.angicos_register(
  p_full_name text,
  p_email text,
  p_institution text,
  p_consent boolean,
  p_request_id uuid
)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_name text := regexp_replace(btrim(coalesce(p_full_name, '')), '\s+', ' ', 'g');
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_institution text := btrim(coalesce(p_institution, ''));
  v_existing public.angicos_registrations%rowtype;
  v_slot smallint;
  v_protocol text;
  v_created_at timestamptz;
begin
  if char_length(v_name) not between 3 and 160 or v_name ~ '[[:cntrl:]]' then
    raise exception 'ANGICOS_INVALID_NAME';
  end if;
  if char_length(v_email) > 254 or v_email !~ '^[^[:space:]@<>]+@[^[:space:]@<>]+\.[^[:space:]@<>]+$' then
    raise exception 'ANGICOS_INVALID_EMAIL';
  end if;
  if char_length(v_institution) > 200 or v_institution ~ '[[:cntrl:]]' then
    raise exception 'ANGICOS_INVALID_INSTITUTION';
  end if;
  if p_consent is distinct from true then raise exception 'ANGICOS_CONSENT_REQUIRED'; end if;
  if p_request_id is null then raise exception 'ANGICOS_INVALID_REQUEST'; end if;

  lock table public.angicos_registrations in exclusive mode;
  select * into v_existing from public.angicos_registrations where request_key = p_request_id;
  if found then
    if v_existing.email <> v_email or v_existing.full_name <> v_name or v_existing.institution <> v_institution then
      raise exception 'ANGICOS_REQUEST_REUSED';
    end if;
    return jsonb_build_object('protocol', v_existing.protocol, 'createdAt', v_existing.created_at);
  end if;
  if exists (select 1 from public.angicos_registrations where email = v_email) then
    raise exception 'ANGICOS_DUPLICATE';
  end if;
  select candidate.slot into v_slot from generate_series(1, 100) as candidate(slot)
  where not exists (select 1 from public.angicos_registrations as registered where registered.slot = candidate.slot)
  order by candidate.slot limit 1;
  if v_slot is null then raise exception 'ANGICOS_FULL'; end if;

  insert into public.angicos_registrations (request_key, slot, full_name, email, institution, consent_at)
  values (p_request_id, v_slot, v_name, v_email, v_institution, now())
  returning protocol, created_at into v_protocol, v_created_at;
  return jsonb_build_object('protocol', v_protocol, 'createdAt', v_created_at);
end;
$$;

revoke all on function public.angicos_registration_availability() from public, anon, authenticated;
revoke all on function public.angicos_register(text, text, text, boolean, uuid) from public, anon, authenticated;
grant execute on function public.angicos_registration_availability() to anon, authenticated;
grant execute on function public.angicos_register(text, text, text, boolean, uuid) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
