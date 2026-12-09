import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { confirmationEmail } from './email/confirmation-email.mjs';
import { openJournal, processBatch } from './email/delivery.mjs';
import { createSupabaseStore, projectUrl } from './email/supabase-store.mjs';

const registration = { protocol: 'ANG-' + 'A'.repeat(32), full_name: 'Pessoa <Teste>', email: 'pessoa@example.test', institution: 'Organização <Teste>', slot: 1, waitlist_position: null, gt_first: 12, gt_second: 2, gt_third: 3 };
const siteUrl = 'https://seminario-angicos.vercel.app';

test('e-mail de Angicos distingue confirmação e espera, preserva identidade e escapa dados', () => {
  const confirmed = confirmationEmail({ registration, siteUrl });
  assert.match(confirmed.subject, /Inscrição confirmada/);
  assert.match(confirmed.html, /Pessoa &lt;Teste&gt;/);
  assert.match(confirmed.text, /17 a 19 de dezembro de 2026/);
  assert.match(confirmed.text, /Organização: Organização <Teste>/);
  assert.match(confirmed.html, /Organização &lt;Teste&gt;/);
  assert.match(confirmed.text, /1ª opção: GT 12/);
  assert.match(confirmed.text, /2ª opção: GT 2/);
  assert.match(confirmed.html, /https:\/\/seminario-angicos.vercel.app\/programacao/);
  assert.doesNotMatch(confirmed.html, /h2e|ouro preto|seminariohiphop/i);
  assert.equal(confirmed.attachments[0].content_type, 'image/png');
  assert.equal(Buffer.from(confirmed.attachments[0].content, 'base64').subarray(1, 4).toString(), 'PNG');
  const waiting = confirmationEmail({ registration: { ...registration, slot: null, waitlist_position: 2 }, siteUrl });
  assert.match(waiting.subject, /fila de espera/);
  assert.match(waiting.text, /posição 2/);
  assert.match(waiting.text, /depende da liberação de vaga/);
  assert.doesNotMatch(waiting.text, /vaga.*confirmada|vaga garantida/i);
  const legacy = confirmationEmail({ registration: { ...registration, gt_first: null }, siteUrl });
  assert.match(legacy.text, /não informadas na inscrição original/);
  assert.doesNotThrow(() => confirmationEmail({registration: {...registration, institution: ''}, siteUrl}));
});

test('diário persistente sincroniza envio aceito após falha no banco sem reenviar', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'angicos-mail-test-'));
  let journal;
  let sends = 0;
  const store = { pendingEmails: async () => [registration], recordEmail: async () => { throw new Error('banco indisponível'); } };
  try {
    journal = await openJournal(directory);
    await assert.rejects(processBatch({ store, journal, send: async () => { sends++; } }), /banco indisponível/);
    await journal.close(); journal = await openJournal(directory);
    let recorded;
    store.recordEmail = async (protocol, acceptedAt) => { recorded = { protocol, acceptedAt }; };
    assert.equal(await processBatch({ store, journal, send: async () => { sends++; } }), 1);
    assert.equal(sends, 1);
    assert.equal(recorded.protocol, registration.protocol);
    assert.ok(!Number.isNaN(Date.parse(recorded.acceptedAt)));
    assert.doesNotMatch(await readFile(join(directory, 'angicos-relay-journal.jsonl'), 'utf8'), /pessoa@example|Pessoa/);
  } finally { await journal?.close(); await rm(directory, { recursive: true, force: true }); }
});

test('falha ambígua no SMTP bloqueia reenvio automático e lock impede dois processos', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'angicos-mail-test-'));
  let journal;
  let sends = 0;
  let recorded = false;
  const store = { pendingEmails: async () => [registration], recordEmail: async () => { recorded = true; } };
  try {
    journal = await openJournal(directory);
    await assert.rejects(openJournal(directory), /lock de envio/);
    await assert.rejects(processBatch({ store, journal, send: async () => { sends++; throw new Error('timeout'); } }), /timeout/);
    await journal.close(); journal = await openJournal(directory);
    await assert.rejects(processBatch({ store, journal, send: async () => { sends++; } }), /resultado desconhecido/);
    assert.equal(sends, 1); assert.equal(recorded, false);
  } finally { await journal?.close(); await rm(directory, { recursive: true, force: true }); }
});

test('processo local consulta apenas Angicos e confirma atualização de um único envio', async () => {
  const calls = [];
  const client = createClient(projectUrl, 'sb_secret_test', { auth: { persistSession: false }, global: { fetch: async (url, options) => {
    calls.push({ url: new URL(url), options });
    return new Response(JSON.stringify(options.method === 'PATCH' ? [{ protocol: registration.protocol }] : [registration]), { headers: { 'Content-Type': 'application/json' } });
  } } });
  const store = createSupabaseStore({ client });
  assert.deepEqual(await store.pendingEmails('pessoa@example.test'), [registration]);
  assert.equal(calls[0].url.pathname, '/rest/v1/angicos_registrations');
  assert.equal(calls[0].url.searchParams.get('email_status'), 'neq.sent');
  assert.equal(calls[0].url.searchParams.get('email'), 'eq.pessoa@example.test');
  await store.recordEmail(registration.protocol, '2026-12-09T12:00:00Z');
  assert.equal(calls[1].url.searchParams.get('protocol'), 'eq.' + registration.protocol);
  assert.equal(JSON.parse(calls[1].options.body).email_status, 'sent');
  assert.throws(() => createSupabaseStore({ url: projectUrl, key: 'sb_publishable_wrong' }), /SUPABASE_SECRET_KEY/);
  assert.throws(() => createSupabaseStore({ url: 'https://outro.example.test', key: 'sb_secret_test' }), /projeto Supabase de Angicos/);
});

test('transporte Python monta MIME com identidade própria e check não envia mensagem', () => {
  const filename = fileURLToPath(new URL('./email/mec-smtp.py', import.meta.url));
  const script = `import importlib.util, json, sys
from unittest.mock import MagicMock, patch
spec=importlib.util.spec_from_file_location('smtp_transport', sys.argv[1])
m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
data=json.load(sys.stdin)
msg=m.message(data)
assert msg['Message-ID'].startswith('<angicos.')
assert msg['Message-ID'].endswith('@seminario-angicos.vercel.app>')
assert msg['From']=='Angicos <teste@example.test>'
assert len(msg.get_payload()[1].get_payload())==2
assert 'text/plain' in msg.as_string()
with patch.object(m.smtplib,'SMTP') as cls:
 smtp=MagicMock(); cls.return_value.__enter__.return_value=smtp
 smtp.noop.return_value=(250,b'OK'); smtp.has_extn.return_value=False
 m.run(dict(data,mode='check',host='relay.example.test',port=25,tls='off',localHostname='seminario-angicos.vercel.app'))
 smtp.send_message.assert_not_called(); smtp.noop.assert_called_once()
print('MIME e check SMTP validados sem rede')`;
  const content = confirmationEmail({ registration, siteUrl });
  const result = execFileSync('python3', ['-c', script, filename], { timeout: 10000, input: JSON.stringify({ ...content, from: 'Angicos <teste@example.test>', to: registration.email, messageKey: registration.protocol, messageDomain: 'seminario-angicos.vercel.app' }), encoding: 'utf8' });
  assert.match(result, /sem rede/);
});

test('comando local impede envios sem remetente e oferece ajuda sem exigir credenciais', () => {
  const filename = fileURLToPath(new URL('./send-mec-confirmations.mjs', import.meta.url));
  assert.match(execFileSync(process.execPath, [filename, '--help'], { encoding: 'utf8', timeout: 10000 }), /sem enviar/);
  assert.throws(() => execFileSync(process.execPath, [filename, '--once'], { timeout: 10000, env: { ...process.env, VERCEL: '', PUBLIC_ORIGIN: siteUrl, REGISTRATION_EMAIL_FROM: '', SUPABASE_SECRET_KEY: '' }, stdio: 'pipe' }), error => /REGISTRATION_EMAIL_FROM/.test(error.stderr.toString()));
});
