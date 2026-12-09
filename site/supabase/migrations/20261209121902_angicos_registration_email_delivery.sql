begin;

alter table public.angicos_registrations
  add column email_status text not null default 'pending' check (email_status in ('pending', 'sent')),
  add column email_provider_id text,
  add column email_sent_at timestamptz,
  add column email_attempted_at timestamptz;

create index angicos_pending_email_idx on public.angicos_registrations (created_at, protocol)
  where email_status <> 'sent';

-- Somente o processo local usa a chave administrativa; nunca o navegador.
grant select on public.angicos_registrations to service_role;
grant update (email_status, email_provider_id, email_sent_at, email_attempted_at)
  on public.angicos_registrations to service_role;

notify pgrst, 'reload schema';
commit;
