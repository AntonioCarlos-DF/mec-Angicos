import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type Availability = { capacity: number; remaining: number; open: boolean; waitlistOpen: boolean };
export type Receipt = { protocol: string; createdAt: string } & (
  { status: 'confirmed'; waitlistPosition: null } |
  { status: 'waitlisted'; waitlistPosition: number }
);
export type RegistrationInput = { fullName: string; email: string; institution: string; consent: boolean; requestId: string };
export class RegistrationError extends Error {
  code: string;
  constructor(code: string, message: string) { super(message); this.code = code; }
}

const messages: Record<string, string> = {
  DUPLICATE: 'Este e-mail já possui uma inscrição. Confira se você já concluiu o envio.',
  REQUEST_REUSED: 'Atualize a página antes de enviar uma nova inscrição.',
  INVALID_NAME: 'Informe seu nome completo, com até 160 caracteres.',
  INVALID_EMAIL: 'Informe um e-mail válido.',
  INVALID_INSTITUTION: 'Informe uma instituição ou organização com até 200 caracteres.',
  CONSENT_REQUIRED: 'É necessário concordar com o uso dos dados para a organização do evento.',
  INVALID_REQUEST: 'Atualize a página e envie o formulário novamente.',
};
let client: SupabaseClient | undefined;
function getClient() {
  if (client) return client;
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new RegistrationError('UNAVAILABLE', 'As inscrições estão temporariamente indisponíveis.');
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  return client;
}

export function translateRegistrationError(error: { message?: string; code?: string }): never {
  const code = error.message?.match(/^ANGICOS_([A-Z_]+)$/)?.[1];
  if (code && messages[code]) throw new RegistrationError(code, messages[code]);
  throw new RegistrationError('UNAVAILABLE', 'Não foi possível confirmar sua inscrição. Confira a conexão e tente novamente.');
}

export async function loadRegistrationAvailability(signal: AbortSignal, rpcClient: Pick<SupabaseClient, 'rpc'> = getClient()): Promise<Availability> {
  const { data, error } = await rpcClient.rpc('angicos_registration_availability').abortSignal(signal);
  if (error) translateRegistrationError(error);
  if (!data || data.capacity !== 100 || !Number.isInteger(data.remaining) || data.remaining < 0 || data.remaining > 100 || typeof data.open !== 'boolean' || typeof data.waitlistOpen !== 'boolean' || (data.open && data.remaining === 0 && !data.waitlistOpen)) throw new RegistrationError('UNAVAILABLE', 'Não foi possível consultar as vagas.');
  return data;
}

export async function registerParticipant(input: RegistrationInput, signal: AbortSignal, rpcClient: Pick<SupabaseClient, 'rpc'> = getClient()): Promise<Receipt> {
  const { data, error } = await rpcClient.rpc('angicos_register', {
    p_full_name: input.fullName, p_email: input.email, p_institution: input.institution,
    p_consent: input.consent, p_request_id: input.requestId,
  }).abortSignal(signal);
  if (error) translateRegistrationError(error);
  if (!data || typeof data.protocol !== 'string' || !/^ANG-[A-F0-9]{32}$/.test(data.protocol) || typeof data.createdAt !== 'string' || Number.isNaN(Date.parse(data.createdAt)) || !(
    (data.status === 'confirmed' && data.waitlistPosition === null) ||
    (data.status === 'waitlisted' && Number.isSafeInteger(data.waitlistPosition) && data.waitlistPosition > 0)
  )) throw new RegistrationError('UNAVAILABLE', 'Não foi possível obter o comprovante. Tente novamente.');
  return data;
}
