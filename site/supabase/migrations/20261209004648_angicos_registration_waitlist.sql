begin;

-- Preserva as vagas existentes. Cada registro tem uma vaga confirmada (1 a 100)
-- ou uma posição única na fila de espera. Dados pessoais continuam privados.
alter table public.angicos_registrations
  alter column slot drop not null,
  add column waitlist_position integer unique check (waitlist_position > 0),
  add constraint angicos_registration_placement_check check (
    (slot is not null and waitlist_position is null)
    or (slot is null and waitlist_position is not null)
  );

create or replace function public.angicos_registration_availability()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'capacity', 100, 'remaining', greatest(0, 100 - count(slot)),
    'open', true, 'waitlistOpen', true
  ) from public.angicos_registrations;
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
  v_waitlist_position integer;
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
    return jsonb_build_object('protocol', v_existing.protocol, 'createdAt', v_existing.created_at,
      'status', case when v_existing.slot is null then 'waitlisted' else 'confirmed' end,
      'waitlistPosition', v_existing.waitlist_position);
  end if;
  if exists (select 1 from public.angicos_registrations where email = v_email) then
    raise exception 'ANGICOS_DUPLICATE';
  end if;
  select candidate.slot into v_slot from generate_series(1, 100) as candidate(slot)
  where not exists (select 1 from public.angicos_registrations as registered where registered.slot = candidate.slot)
  order by candidate.slot limit 1;
  if v_slot is null then
    select coalesce(max(waitlist_position), 0) + 1 into v_waitlist_position
    from public.angicos_registrations;
  end if;

  insert into public.angicos_registrations (request_key, slot, waitlist_position, full_name, email, institution, consent_at)
  values (p_request_id, v_slot, v_waitlist_position, v_name, v_email, v_institution, now())
  returning * into v_existing;
  return jsonb_build_object('protocol', v_existing.protocol, 'createdAt', v_existing.created_at,
    'status', case when v_existing.slot is null then 'waitlisted' else 'confirmed' end,
    'waitlistPosition', v_existing.waitlist_position);
end;
$$;

revoke all on function public.angicos_registration_availability() from public, anon, authenticated;
revoke all on function public.angicos_register(text, text, text, boolean, uuid) from public, anon, authenticated;
grant execute on function public.angicos_registration_availability() to anon, authenticated;
grant execute on function public.angicos_register(text, text, text, boolean, uuid) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
