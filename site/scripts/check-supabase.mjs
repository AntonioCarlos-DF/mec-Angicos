import { createClient } from '@supabase/supabase-js';

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) { console.error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.'); process.exit(1); }
const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { data, error } = await client.rpc('angicos_registration_availability').abortSignal(AbortSignal.timeout(15000));
if (error) {
  if (error.code === 'PGRST202') console.error('MIGRATION_REQUIRED: a função de disponibilidade de Angicos ainda não existe no Supabase.');
  else console.error(`Supabase indisponível: ${error.code || 'NETWORK_OR_CONFIGURATION'}.`);
  process.exit(1);
}
if (data?.capacity !== 100 || !Number.isInteger(data.remaining) || data.remaining < 0 || data.remaining > 100 || typeof data.open !== 'boolean' || typeof data.waitlistOpen !== 'boolean' || data.open !== data.waitlistOpen) { console.error('Resposta inesperada do banco ou migração da fila de espera pendente.'); process.exit(1); }
console.log(`Supabase conectado. Capacidade: ${data.capacity}. Vagas restantes: ${data.remaining}. ${data.open ? 'Inscrições abertas, com fila de espera após o preenchimento das vagas.' : 'Inscrições encerradas.'}`);
