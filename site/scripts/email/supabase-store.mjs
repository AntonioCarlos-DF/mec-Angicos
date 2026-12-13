import { createClient } from '@supabase/supabase-js';

export const projectUrl = 'https://juzidoloikzdpqsclvfx.supabase.co';
export function createSupabaseStore({ url, key, client } = {}) {
  if (!client) {
    if (url?.replace(/\/$/, '') !== projectUrl) throw new Error('Configure SUPABASE_URL com o projeto Supabase de Angicos.');
    let serviceRole = false;
    try { serviceRole = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role === 'service_role'; } catch { /* pode ser chave secret atual */ }
    if (!key?.startsWith('sb_secret_') && !serviceRole) throw new Error('Configure SUPABASE_SECRET_KEY somente no arquivo local .env.email.local.');
  }
  const db = client || createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(15000) }) },
  });
  return {
    async pendingEmails(email, excludedProtocols = []) {
      let query = db.from('angicos_registrations').select('protocol,full_name,email,institution,slot,waitlist_position,gt_first,gt_second,gt_third').neq('email_status', 'sent');
      if (email) query = query.eq('email', email);
      if (excludedProtocols.length) query = query.not('protocol', 'in', '(' + excludedProtocols.join(',') + ')');
      const { data, error } = await query.order('created_at').order('protocol').limit(email ? 1 : 100);
      if (error) throw new Error('Não foi possível consultar os e-mails pendentes no Supabase.');
      return data;
    },
    async recordEmail(protocol, acceptedAt) {
      const { data, error } = await db.from('angicos_registrations').update({ email_status: 'sent', email_provider_id: 'mec-relay/' + protocol, email_sent_at: acceptedAt, email_attempted_at: new Date().toISOString() }).eq('protocol', protocol).select('protocol');
      if (error || data?.length !== 1) throw new Error('Não foi possível registrar o e-mail aceito pelo relay no Supabase.');
    },
  };
}
