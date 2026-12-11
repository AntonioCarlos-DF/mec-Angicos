import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type Availability = { capacity: number; remaining: number; open: boolean; waitlistOpen: boolean };
export type GtChoices = [number, number, number];
export type Receipt = { protocol: string; createdAt: string; organization: string; gtChoices: GtChoices } & (
  { status: 'confirmed'; waitlistPosition: null } |
  { status: 'waitlisted'; waitlistPosition: number }
);
export type RegistrationInput = { fullName: string; email: string; organization: string; gtChoices: GtChoices; consent: boolean; requestId: string };

function validOrganization(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 200 && !/[\x00-\x1f\x7f]/.test(value);
}

function validGtChoices(value: unknown): value is GtChoices {
  return Array.isArray(value) && value.length === 3 && value.every(gt => Number.isInteger(gt) && gt >= 1 && gt <= 12) && new Set(value).size === 3;
}
export class RegistrationError extends Error {
  code: string;
  constructor(code: string, message: string) { super(message); this.code = code; }
}

const messages: Record<string, string> = {
  CLOSED: 'Inscrições encerradas.',
  DUPLICATE: 'Este e-mail já possui uma inscrição. Confira se você já concluiu o envio.',
  REQUEST_REUSED: 'Atualize a página antes de enviar uma nova inscrição.',
  INVALID_NAME: 'Informe seu nome completo, com até 160 caracteres.',
  INVALID_EMAIL: 'Informe um e-mail válido.',
  INVALID_ORGANIZATION: 'Informe sua organização, com até 200 caracteres.',
  INVALID_GT: 'Escolha três GTs diferentes, em ordem de preferência.',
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
  if (!validOrganization(input.organization)) throw new RegistrationError('INVALID_ORGANIZATION', messages.INVALID_ORGANIZATION);
  if (!validGtChoices(input.gtChoices)) throw new RegistrationError('INVALID_GT', messages.INVALID_GT);
  const { data, error } = await rpcClient.rpc('angicos_register', {
    p_full_name: input.fullName, p_email: input.email, p_organization: input.organization,
    p_gt_first: input.gtChoices[0], p_gt_second: input.gtChoices[1], p_gt_third: input.gtChoices[2],
    p_consent: input.consent, p_request_id: input.requestId,
  }).abortSignal(signal);
  if (error) translateRegistrationError(error);
  if (!data || typeof data.protocol !== 'string' || !/^ANG-[A-F0-9]{32}$/.test(data.protocol) || typeof data.createdAt !== 'string' || Number.isNaN(Date.parse(data.createdAt)) || !validOrganization(data.organization) || !validGtChoices(data.gtChoices) || !(
    (data.status === 'confirmed' && data.waitlistPosition === null) ||
    (data.status === 'waitlisted' && Number.isSafeInteger(data.waitlistPosition) && data.waitlistPosition > 0)
  )) throw new RegistrationError('UNAVAILABLE', 'Não foi possível obter o comprovante. Tente novamente.');
  return data;
}
