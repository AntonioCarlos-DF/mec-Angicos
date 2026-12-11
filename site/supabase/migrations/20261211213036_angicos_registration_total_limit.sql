begin;

-- Limite interno de 200 cadastros no total: 100 confirmados e até 100 na espera.
-- Preserva inscrições, protocolos, posições e estado de envio dos e-mails.
-- A resposta pública continua informando somente 100 vagas e abertura da fila.
create or replace function public.angicos_registration_availability()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'capacity', 100, 'remaining', greatest(0, 100 - count(slot)),
    'open', count(*) < 200, 'waitlistOpen', count(*) < 200
  ) from public.angicos_registrations;
$$;

revoke all on function public.angicos_registration_availability() from public, anon, authenticated;
grant execute on function public.angicos_registration_availability() to anon, authenticated;

create or replace function public.angicos_register(
  p_full_name text,
  p_email text,
  p_organization text,
  p_gt_first integer,
  p_gt_second integer,
  p_gt_third integer,
  p_consent boolean,
  p_request_id uuid
)
returns jsonb language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_name text := regexp_replace(btrim(coalesce(p_full_name, '')), '\s+', ' ', 'g');
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_organization text := btrim(coalesce(p_organization, ''));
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
  if char_length(v_organization) not between 1 and 200 or v_organization ~ '[[:cntrl:]]' then
    raise exception 'ANGICOS_INVALID_ORGANIZATION';
  end if;
  if p_gt_first is null or p_gt_second is null or p_gt_third is null
    or p_gt_first not between 1 and 12 or p_gt_second not between 1 and 12 or p_gt_third not between 1 and 12
    or p_gt_first = p_gt_second or p_gt_first = p_gt_third or p_gt_second = p_gt_third then
    raise exception 'ANGICOS_INVALID_GT';
  end if;
  if p_consent is distinct from true then raise exception 'ANGICOS_CONSENT_REQUIRED'; end if;
  if p_request_id is null then raise exception 'ANGICOS_INVALID_REQUEST'; end if;

  lock table public.angicos_registrations in exclusive mode;
  select * into v_existing from public.angicos_registrations where request_key = p_request_id;
  if found then
    if v_existing.institution <> v_organization or v_existing.email <> v_email or v_existing.full_name <> v_name or v_existing.gt_first is distinct from p_gt_first
      or v_existing.gt_second is distinct from p_gt_second or v_existing.gt_third is distinct from p_gt_third then
      raise exception 'ANGICOS_REQUEST_REUSED';
    end if;
    return jsonb_build_object('protocol', v_existing.protocol, 'createdAt', v_existing.created_at, 'organization', v_existing.institution,
      'status', case when v_existing.slot is null then 'waitlisted' else 'confirmed' end,
      'waitlistPosition', v_existing.waitlist_position,
      'gtChoices', jsonb_build_array(v_existing.gt_first, v_existing.gt_second, v_existing.gt_third));
  end if;
  if exists (select 1 from public.angicos_registrations where email = v_email) then
    raise exception 'ANGICOS_DUPLICATE';
  end if;
  if (select count(*) from public.angicos_registrations) >= 200 then
    raise exception 'ANGICOS_CLOSED';
  end if;
  select candidate.slot into v_slot from generate_series(1, 100) as candidate(slot)
  where not exists (select 1 from public.angicos_registrations as registered where registered.slot = candidate.slot)
  order by candidate.slot limit 1;
  if v_slot is null then
    select coalesce(max(waitlist_position), 0) + 1 into v_waitlist_position
    from public.angicos_registrations;
  end if;

  insert into public.angicos_registrations (request_key, slot, waitlist_position, full_name, email, institution, gt_first, gt_second, gt_third, consent_at)
  values (p_request_id, v_slot, v_waitlist_position, v_name, v_email, v_organization, p_gt_first, p_gt_second, p_gt_third, now())
  returning * into v_existing;
  return jsonb_build_object('protocol', v_existing.protocol, 'createdAt', v_existing.created_at, 'organization', v_existing.institution,
    'status', case when v_existing.slot is null then 'waitlisted' else 'confirmed' end,
    'waitlistPosition', v_existing.waitlist_position,
      'gtChoices', jsonb_build_array(v_existing.gt_first, v_existing.gt_second, v_existing.gt_third));
end;
$$;

revoke all on function public.angicos_register(text, text, text, integer, integer, integer, boolean, uuid) from public, anon, authenticated;
grant execute on function public.angicos_register(text, text, text, integer, integer, integer, boolean, uuid) to anon, authenticated;

notify pgrst, 'reload schema';
commit;
