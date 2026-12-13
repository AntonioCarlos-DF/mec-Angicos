import { mkdir, open, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { hostname } from 'node:os';

export async function openJournal(directory) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const lockPath = join(directory, 'angicos-relay.lock');
  let lock;
  try { lock = await open(lockPath, 'wx', 0o600); }
  catch { throw new Error('Já existe um processo ou lock de envio. Confira angicos-relay.lock antes de iniciar outro.'); }
  try {
    await lock.writeFile(JSON.stringify({ pid: process.pid, host: hostname() }));
    const filename = join(directory, 'angicos-relay-journal.jsonl');
    let text = '';
    try { text = await readFile(filename, 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    const states = new Map();
    for (const line of text.split('\n').filter(Boolean)) {
      const row = JSON.parse(line);
      if (!/^ANG-[A-F0-9]{32}$/.test(row.protocol) || !['sending', 'accepted', 'not_accepted'].includes(row.state) || (row.state === 'accepted' && Number.isNaN(Date.parse(row.acceptedAt)))) throw new Error('Diário de envio inválido.');
      states.set(row.protocol, row);
    }
    const journal = await open(filename, 'a', 0o600);
    return {
      get: protocol => states.get(protocol),
      unresolved: () => [...states.values()].filter(row => row.state === 'sending'),
      async record(row) { await journal.writeFile(JSON.stringify(row) + '\n'); await journal.sync(); states.set(row.protocol, row); },
      async close() { try { await journal.close(); } finally { await lock.close(); await unlink(lockPath); } },
    };
  } catch (error) {
    await lock.close(); await unlink(lockPath);
    throw error;
  }
}

export async function processBatch({ store, journal, send, email, messageIdFor, skipUnknown = false, onUnknown, checkConnection, shouldStop = () => false }) {
  const unresolved = skipUnknown ? journal.unresolved() : [];
  for (const row of unresolved) onUnknown?.(row.protocol);
  const rows = await store.pendingEmails(email, unresolved.map(row => row.protocol));
  let count = 0;
  let connectionChecked = false;
  for (const row of rows) {
    if (shouldStop()) break;
    let receipt = journal.get(row.protocol);
    if (receipt?.state === 'sending') {
      if (skipUnknown) continue;
      throw new Error(`Há um envio com resultado desconhecido no diário: ${row.protocol}. Execute npm run registrations:mec:journal -- --status e confira o relay antes de liberar nova tentativa.`);
    }
    if (!receipt || receipt.state === 'not_accepted') {
      if (!connectionChecked && checkConnection) { await checkConnection(); connectionChecked = true; }
      if (shouldStop()) break;
      // Persiste antes do SMTP: queda ou timeout nunca provoca reenvio cego.
      await journal.record({ protocol: row.protocol, state: 'sending', attemptedAt: new Date().toISOString(),
        ...(messageIdFor ? { messageId: messageIdFor(row) } : {}) });
      try { await send(row); }
      catch (error) {
        if (error.delivery === 'not_accepted') await journal.record({ protocol: row.protocol, state: 'not_accepted', failedAt: new Date().toISOString() });
        throw error;
      }
      receipt = { protocol: row.protocol, state: 'accepted', acceptedAt: new Date().toISOString() };
      await journal.record(receipt);
    }
    await store.recordEmail(row.protocol, receipt.acceptedAt);
    count++;
  }
  return count;
}
