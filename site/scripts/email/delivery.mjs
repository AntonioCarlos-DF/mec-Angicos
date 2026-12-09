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
      if (!/^ANG-[A-F0-9]{32}$/.test(row.protocol) || !['sending', 'accepted'].includes(row.state) || (row.state === 'accepted' && Number.isNaN(Date.parse(row.acceptedAt)))) throw new Error('Diário de envio inválido.');
      states.set(row.protocol, row);
    }
    const journal = await open(filename, 'a', 0o600);
    return {
      get: protocol => states.get(protocol),
      async record(row) { await journal.writeFile(JSON.stringify(row) + '\n'); await journal.sync(); states.set(row.protocol, row); },
      async close() { try { await journal.close(); } finally { await lock.close(); await unlink(lockPath); } },
    };
  } catch (error) {
    await lock.close(); await unlink(lockPath);
    throw error;
  }
}

export async function processBatch({ store, journal, send, email, shouldStop = () => false }) {
  const rows = await store.pendingEmails(email);
  let count = 0;
  for (const row of rows) {
    if (shouldStop()) break;
    let receipt = journal.get(row.protocol);
    if (receipt?.state === 'sending') throw new Error('Há um envio com resultado desconhecido no diário. Confira o relay antes de liberar nova tentativa.');
    if (!receipt) {
      // Persiste antes do SMTP: queda ou timeout nunca provoca reenvio cego.
      await journal.record({ protocol: row.protocol, state: 'sending' });
      await send(row);
      receipt = { protocol: row.protocol, state: 'accepted', acceptedAt: new Date().toISOString() };
      await journal.record(receipt);
    }
    await store.recordEmail(row.protocol, receipt.acceptedAt);
    count++;
  }
  return count;
}
