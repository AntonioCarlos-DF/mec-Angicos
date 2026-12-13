import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openJournal } from './email/delivery.mjs';
import { confirmationEmailVersion } from './email/confirmation-email.mjs';
import { emailMessageId } from './email/message-id.mjs';

const help = 'Use --status (sem enviar), ou --resolve=ANG-… com --not-accepted (relay confirmou que não aceitou) ou --accepted-at=DATA_ISO (relay confirmou aceitação). Resolva somente após consultar o relay. Nenhum e-mail é enviado por este comando.';

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--help') { console.log(help); return; }
  const status = args.length === 1 && args[0] === '--status';
  const protocol = args.find(arg => arg.startsWith('--resolve='))?.slice(10);
  const acceptedAt = args.find(arg => arg.startsWith('--accepted-at='))?.slice(14);
  const notAccepted = args.includes('--not-accepted');
  if (!status && (args.length !== 2 || !/^ANG-[A-F0-9]{32}$/.test(protocol) ||
    (notAccepted ? acceptedAt !== undefined : !acceptedAt || Number.isNaN(Date.parse(acceptedAt))) ||
    args.some(arg => !arg.startsWith('--resolve=') && !arg.startsWith('--accepted-at=') && arg !== '--not-accepted'))) throw new Error(help);
  const journal = await openJournal(process.env.MEC_RELAY_STATE_DIR ? resolve(process.env.MEC_RELAY_STATE_DIR) : fileURLToPath(new URL('../.data/', import.meta.url)));
  try {
    if (status) {
      const rows = journal.unresolved();
      console.log(`${rows.length} envio(s) com resultado desconhecido. Nenhum e-mail enviado.`);
      for (const row of rows) {
        console.log(`Protocolo: ${row.protocol}; tentativa: ${row.attemptedAt || 'data não registrada na versão anterior'}`);
        if (row.messageId) {
          console.log(`Message-ID registrado para consulta no relay: ${row.messageId}`);
        } else if (process.env.PUBLIC_ORIGIN) {
          console.log(`Message-ID estimado com a configuração atual: ${emailMessageId(row.protocol, confirmationEmailVersion, new URL(process.env.PUBLIC_ORIGIN).hostname)}`);
          console.log('Tentativa antiga sem Message-ID registrado: confira o domínio e a versão do e-mail usados na época.');
        }
      }
    } else {
      if (journal.get(protocol)?.state !== 'sending') throw new Error('O protocolo informado não tem envio com resultado desconhecido.');
      await journal.record({ protocol, state: notAccepted ? 'not_accepted' : 'accepted',
        ...(notAccepted ? {} : { acceptedAt: new Date(acceptedAt).toISOString() }),
        resolvedAt: new Date().toISOString(), source: 'relay_checked_manually' });
      console.log(notAccepted ? 'Recusa confirmada registrada. A próxima execução poderá tentar este envio novamente.' : 'Aceitação confirmada registrada. A próxima execução sincronizará o banco sem reenviar.');
    }
  } finally { await journal.close(); }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
