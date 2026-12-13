import { hostname } from 'node:os';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createSupabaseStore } from './email/supabase-store.mjs';
import { confirmationEmail, confirmationEmailVersion } from './email/confirmation-email.mjs';
import { createSmtpTransport } from './email/smtp.mjs';
import { openJournal, processBatch } from './email/delivery.mjs';
import { emailMessageId } from './email/message-id.mjs';

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--help') {
    console.log('Use --check (conexão, sem enviar), --once (um lote) ou --watch (consulta a cada 30 segundos); filtro opcional --email=destinatario@example.com. Configure .env.email.local.');
  } else {
    const modes = args.filter(value => ['--check', '--once', '--watch'].includes(value));
    const emails = args.filter(value => value.startsWith('--email='));
    const email = emails[0]?.slice(8).trim().toLowerCase();
    if (modes.length > 1 || emails.length > 1 || args.some(value => !['--check', '--once', '--watch'].includes(value) && !value.startsWith('--email=')) || (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw new Error('Use --check, --once ou --watch e, opcionalmente, --email=destinatario@example.com.');
    if (process.env.VERCEL) throw new Error('Execute o envio localmente, no PC com acesso ao relay do MEC.');
    const mode = modes[0] || '--check';
    const host = process.env.MEC_RELAY_HOST || 'relaysistemas.mec.gov.br';
    const port = Number(process.env.MEC_RELAY_PORT || 25);
    const tls = process.env.MEC_RELAY_TLS || 'auto';
    if (!Number.isInteger(port) || port < 1 || port > 65535 || !['auto', 'required', 'off'].includes(tls)) throw new Error('Porta ou modo TLS inválido.');
    const smtp = createSmtpTransport({ host, port, tls, caFile: process.env.MEC_RELAY_CA_FILE, python: process.env.PYTHON || 'python3', localHostname: process.env.PUBLIC_ORIGIN ? new URL(process.env.PUBLIC_ORIGIN).hostname : hostname() });
    if (mode === '--check') {
      const result = await smtp({ mode: 'check' });
      console.log(`Conexão SMTP e NOOP concluídos. STARTTLS: ${result.starttls ? 'ativo' : 'não utilizado'}. Nenhum e-mail enviado. O relay ainda precisa autorizar a retransmissão a partir do IP deste PC.`);
    } else {
      const siteUrl = process.env.PUBLIC_ORIGIN;
      const from = process.env.REGISTRATION_EMAIL_FROM;
      const replyTo = process.env.REGISTRATION_EMAIL_REPLY_TO;
      if (!siteUrl || !from || /[\r\n]/.test(from) || !/^[^<>\s@]+@[^<>\s@]+\.[^<>\s@]+$/.test(from.match(/<([^<>]+)>$/)?.[1] || from) || (replyTo && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(replyTo))) throw new Error('Configure PUBLIC_ORIGIN e REGISTRATION_EMAIL_FROM em .env.email.local; confira também o Reply-To, se informado.');
      const base = new URL(siteUrl);
      if (base.protocol !== 'https:' || base.username || base.password) throw new Error('PUBLIC_ORIGIN precisa usar HTTPS, sem credenciais.');
      const store = createSupabaseStore({ url: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL, key: process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY });
      const journal = await openJournal(process.env.MEC_RELAY_STATE_DIR ? resolve(process.env.MEC_RELAY_STATE_DIR) : fileURLToPath(new URL('../.data/', import.meta.url)));
      let stopping = false;
      let wake;
      const warned = new Set();
      const stop = () => { stopping = true; wake?.(); };
      process.on('SIGINT', stop); process.on('SIGTERM', stop);
      try {
        do {
          let checkingRelay = false;
          try {
            const count = await processBatch({ store, journal, email, shouldStop: () => stopping,
              skipUnknown: mode === '--watch',
              onUnknown: protocol => {
                if (warned.has(protocol)) return;
                warned.add(protocol);
                console.warn(`Envio retido para conferência: ${protocol}. Os demais e-mails serão processados. Consulte npm run registrations:mec:journal -- --status.`);
              },
              checkConnection: async () => { checkingRelay = true; await smtp({ mode: 'check' }); checkingRelay = false; },
              messageIdFor: row => emailMessageId(row.protocol, confirmationEmailVersion, base.hostname),
              send: row => smtp({ mode: 'send', from, to: row.email, replyTo, messageDomain: base.hostname, messageKey: row.protocol + '/' + confirmationEmailVersion, ...confirmationEmail({ registration: row, siteUrl }) }) });
            console.log(`${new Date().toISOString()}: ${count} e-mails aceitos ou sincronizados; ${journal.unresolved().length} envio(s) retido(s) para conferência. Nenhum dado pessoal exibido.`);
          } catch (error) {
            if (mode !== '--watch' || !checkingRelay) throw error;
            console.error(`${error.message} Falha na checagem antes do envio; nova tentativa em 30 segundos.`);
          }
          if (mode !== '--watch' || stopping) break;
          await new Promise(resolve => { const timer = setTimeout(resolve, 30000); wake = () => { clearTimeout(timer); resolve(); }; if (stopping) wake(); });
        } while (!stopping);
      } finally { process.off('SIGINT', stop); process.off('SIGTERM', stop); await journal.close(); }
    }
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
