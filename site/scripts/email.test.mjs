import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { confirmationEmail, confirmationEmailVersion } from './email/confirmation-email.mjs';
import { openJournal, processBatch } from './email/delivery.mjs';
import { createSupabaseStore, projectUrl } from './email/supabase-store.mjs';
import { createSmtpTransport } from './email/smtp.mjs';
import { emailMessageId } from './email/message-id.mjs';

const registration = { protocol: 'ANG-' + 'A'.repeat(32), full_name: 'Pessoa <Teste>', email: 'pessoa@example.test', institution: 'Organização <Teste>', slot: 1, waitlist_position: null, gt_first: 12, gt_second: 2, gt_third: 3 };
const siteUrl = 'https://seminarioeducacaopopular.mec.gov.br';

test('e-mail de Angicos distingue confirmação e espera, preserva identidade e escapa dados', () => {
  const confirmed = confirmationEmail({ registration, siteUrl });
  assert.match(confirmed.subject, /Inscrição confirmada/);
  assert.match(confirmed.html, /Pessoa &lt;Teste&gt;/);
  assert.match(confirmed.text, /17 a 19 de dezembro de 2026/);
  assert.match(confirmed.text, /Organização: Organização <Teste>/);
  assert.match(confirmed.html, /Organização &lt;Teste&gt;/);
  assert.match(confirmed.text, /1ª opção: GT 12/);
  assert.match(confirmed.text, /2ª opção: GT 2/);
  assert.match(confirmed.html, /https:\/\/seminarioeducacaopopular.mec.gov.br\/programacao/);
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
    const originalId = emailMessageId(registration.protocol, confirmationEmailVersion, 'seminario-angicos.vercel.app');
    await assert.rejects(processBatch({ store, journal, messageIdFor: () => originalId, send: async () => { sends++; throw new Error('timeout'); } }), /timeout/);
    await journal.close(); journal = await openJournal(directory);
    await assert.rejects(processBatch({ store, journal, messageIdFor: () => emailMessageId(registration.protocol, confirmationEmailVersion, new URL(siteUrl).hostname), send: async () => { sends++; } }), /resultado desconhecido/);
    assert.equal(journal.get(registration.protocol).messageId, originalId);
    assert.equal(sends, 1); assert.equal(recorded, false);
  } finally { await journal?.close(); await rm(directory, { recursive: true, force: true }); }
});

test('recusa comprovada persiste no diário e permite nova tentativa após reiniciar', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'angicos-mail-test-'));
  let journal;
  let recorded = 0;
  let sends = 0;
  const store = { pendingEmails: async () => [registration], recordEmail: async () => { recorded++; } };
  try {
    journal = await openJournal(directory);
    await assert.rejects(processBatch({ store, journal, send: async () => {
      throw Object.assign(new Error('recipient_refused'), { delivery: 'not_accepted' });
    } }), /recipient_refused/);
    assert.equal(recorded, 0);
    await journal.close(); journal = await openJournal(directory);
    assert.equal(journal.get(registration.protocol).state, 'not_accepted');
    assert.equal(await processBatch({ store, journal, send: async () => { sends++; } }), 1);
    assert.equal(sends, 1);
    assert.equal(recorded, 1);
    assert.equal(journal.get(registration.protocol).state, 'accepted');
  } finally { await journal?.close(); await rm(directory, { recursive: true, force: true }); }
});

test('watch retém resultados desconhecidos e processa os demais sem duplicar aceitos', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'angicos-mail-test-'));
  let journal;
  const accepted = { ...registration, protocol: 'ANG-' + 'B'.repeat(32) };
  const pending = { ...registration, protocol: 'ANG-' + 'C'.repeat(32) };
  const another = { ...registration, protocol: 'ANG-' + 'D'.repeat(32) };
  const sent = [];
  const recorded = [];
  const held = [];
  let checks = 0;
  try {
    journal = await openJournal(directory);
    await journal.record({ protocol: registration.protocol, state: 'sending' });
    await journal.record({ protocol: accepted.protocol, state: 'accepted', acceptedAt: '2026-12-12T15:00:00Z' });
    const store = {
      pendingEmails: async (email, excluded) => {
        assert.equal(email, undefined);
        assert.deepEqual(excluded, [registration.protocol]);
        // Inclui o retido para conferir a proteção adicional em memória.
        return [registration, accepted, pending, another];
      },
      recordEmail: async protocol => { recorded.push(protocol); },
    };
    const count = await processBatch({ store, journal, skipUnknown: true,
      onUnknown: protocol => held.push(protocol), checkConnection: async () => { checks++; },
      send: async row => { sent.push(row.protocol); } });
    assert.equal(count, 3);
    assert.equal(checks, 1);
    assert.deepEqual(held, [registration.protocol]);
    assert.deepEqual(sent, [pending.protocol, another.protocol]);
    assert.deepEqual(recorded, [accepted.protocol, pending.protocol, another.protocol]);
    assert.equal(journal.get(registration.protocol).state, 'sending');
  } finally { await journal?.close(); await rm(directory, { recursive: true, force: true }); }
});

test('checagem de conexão falha sem criar envio desconhecido e respeita encerramento', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'angicos-mail-test-'));
  let journal;
  let sends = 0;
  let stopping = false;
  const store = { pendingEmails: async () => [registration], recordEmail: async () => assert.fail('não houve envio') };
  try {
    journal = await openJournal(directory);
    await assert.rejects(processBatch({ store, journal,
      checkConnection: async () => { throw new Error('relay indisponível'); },
      send: async () => { sends++; } }), /relay indisponível/);
    await journal.close(); journal = await openJournal(directory);
    assert.equal(journal.get(registration.protocol), undefined);
    assert.equal(await processBatch({ store, journal, shouldStop: () => stopping,
      checkConnection: async () => { stopping = true; }, send: async () => { sends++; } }), 0);
    assert.equal(journal.get(registration.protocol), undefined);
    assert.equal(sends, 0);
  } finally { await journal?.close(); await rm(directory, { recursive: true, force: true }); }
});

test('transporte Node preserva recusa comprovada e trata resposta antiga como ambígua', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'angicos-mail-test-'));
  const python = join(directory, 'fake-python');
  try {
    for (const delivery of ['not_accepted', undefined]) {
      await writeFile(python, `#!${process.execPath}\nprocess.stdin.resume(); process.stdin.on('end', () => { console.log(${JSON.stringify(JSON.stringify({ ok: false, kind: 'recipient_refused', delivery }))}); process.exitCode = 1; });`, { mode: 0o700 });
      const smtp = createSmtpTransport({ python, host: 'unused', port: 25, tls: 'off', localHostname: 'test' });
      await assert.rejects(smtp({ mode: 'send' }), error => error.delivery === (delivery || 'unknown') && /recipient_refused/.test(error.message));
    }
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('comando de diário diagnostica e resolve somente envios desconhecidos sem enviar', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'angicos-mail-test-'));
  const filename = fileURLToPath(new URL('./email-journal.mjs', import.meta.url));
  const run = args => execFileSync(process.execPath, [filename, ...args], { encoding: 'utf8', timeout: 10000,
    env: { ...process.env, MEC_RELAY_STATE_DIR: directory, PUBLIC_ORIGIN: siteUrl }, stdio: 'pipe' });
  const other = 'ANG-' + 'B'.repeat(32);
  try {
    const journal = await openJournal(directory);
    const originalId = emailMessageId(registration.protocol, confirmationEmailVersion, 'seminario-angicos.vercel.app');
    await journal.record({ protocol: registration.protocol, state: 'sending', messageId: originalId });
    await journal.record({ protocol: other, state: 'sending' });
    await journal.close();
    const before = await readFile(join(directory, 'angicos-relay-journal.jsonl'), 'utf8');
    const status = run(['--status']);
    assert.match(status, /2 envio\(s\)/);
    assert.match(status, /Message-ID.*<angicos\.[a-f0-9]{64}@seminarioeducacaopopular.mec.gov.br>/);
    assert.ok(status.includes(`Message-ID registrado para consulta no relay: ${originalId}`));
    assert.match(status, /Message-ID estimado com a configuração atual/);
    assert.equal(await readFile(join(directory, 'angicos-relay-journal.jsonl'), 'utf8'), before);
    assert.throws(() => run([`--resolve=${registration.protocol}`]), /Use --status/);
    assert.throws(() => run([`--resolve=${registration.protocol}`, '--accepted-at=inválido']), /Use --status/);
    run([`--resolve=${registration.protocol}`, '--accepted-at=2026-12-12T15:00:00Z']);
    assert.throws(() => run([`--resolve=${registration.protocol}`, '--not-accepted']), /não tem envio/);
    run([`--resolve=${other}`, '--not-accepted']);
    assert.match(run(['--status']), /0 envio\(s\)/);
    const reopened = await openJournal(directory);
    try {
      let sends = 0;
      let acceptedAt;
      await processBatch({ journal: reopened, store: { pendingEmails: async () => [registration], recordEmail: async (_, date) => { acceptedAt = date; } }, send: async () => { sends++; } });
      assert.equal(sends, 0);
      assert.equal(acceptedAt, '2026-12-12T15:00:00.000Z');
      assert.equal(reopened.get(other).state, 'not_accepted');
    } finally { await reopened.close(); }
    assert.ok((await readFile(join(directory, 'angicos-relay-journal.jsonl'), 'utf8')).startsWith(before));
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test('processo local consulta apenas Angicos e confirma atualização de um único envio', async () => {
  const calls = [];
  const client = createClient(projectUrl, 'sb_secret_test', { auth: { persistSession: false }, global: { fetch: async (url, options) => {
    calls.push({ url: new URL(url), options });
    return new Response(JSON.stringify(options.method === 'PATCH' ? [{ protocol: registration.protocol }] : [registration]), { headers: { 'Content-Type': 'application/json' } });
  } } });
  const store = createSupabaseStore({ client });
  const excluded = 'ANG-' + 'B'.repeat(32);
  assert.deepEqual(await store.pendingEmails('pessoa@example.test', [excluded]), [registration]);
  assert.equal(calls[0].url.pathname, '/rest/v1/angicos_registrations');
  assert.equal(calls[0].url.searchParams.get('email_status'), 'neq.sent');
  assert.equal(calls[0].url.searchParams.get('email'), 'eq.pessoa@example.test');
  assert.equal(calls[0].url.searchParams.get('protocol'), `not.in.(${excluded})`);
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
assert str(msg['Message-ID'])==data['expectedMessageId']
assert msg['Message-ID'].startswith('<angicos.')
assert msg['Message-ID'].endswith('@seminarioeducacaopopular.mec.gov.br>')
assert msg['From']=='Angicos <teste@example.test>'
assert len(msg.get_payload()[1].get_payload())==2
assert 'text/plain' in msg.as_string()
with patch.object(m.smtplib,'SMTP') as cls:
 smtp=MagicMock(); cls.return_value.__enter__.return_value=smtp
 smtp.noop.return_value=(250,b'OK'); smtp.has_extn.return_value=False
 m.run(dict(data,mode='check',host='relay.example.test',port=25,tls='off',localHostname='seminarioeducacaopopular.mec.gov.br'))
 smtp.send_message.assert_not_called(); smtp.noop.assert_called_once()
send_data=dict(data,mode='send',host='relay.example.test',port=25,tls='off',localHostname='seminarioeducacaopopular.mec.gov.br')
for failure, expected in [
 (m.smtplib.SMTPRecipientsRefused({'pessoa@example.test':(550,b'refused')}),'not_accepted'),
 (m.smtplib.SMTPSenderRefused(550,b'refused','sender@example.test'),'not_accepted'),
 (m.smtplib.SMTPDataError(451,b'refused'),'not_accepted'),
 (TimeoutError('timeout'),'unknown'),
 (m.smtplib.SMTPServerDisconnected('lost connection'),'unknown')]:
 with patch.object(m.smtplib,'SMTP') as cls:
  smtp=MagicMock(); cls.return_value.__enter__.return_value=smtp
  smtp.send_message.side_effect=failure
  try:
   m.run(send_data)
   raise AssertionError('expected SMTP failure')
  except type(failure) as exc:
   assert exc.delivery==expected, (type(exc).__name__,exc.delivery)
with patch.object(m.smtplib,'SMTP',side_effect=TimeoutError('connect timeout')):
 try:
  m.run(send_data)
  raise AssertionError('expected connection failure')
 except TimeoutError as exc:
  assert exc.delivery=='not_accepted'
with patch.object(m.smtplib,'SMTP') as cls:
 smtp=MagicMock(); cls.return_value.__enter__.return_value=smtp
 cls.return_value.__exit__.side_effect=m.smtplib.SMTPResponseException(421,b'QUIT failed')
 assert m.run(send_data)['ok'] is True
 smtp.send_message.assert_called_once()
print('MIME e check SMTP validados sem rede')`;
  const content = confirmationEmail({ registration, siteUrl });
  const result = execFileSync('python3', ['-c', script, filename], { timeout: 10000, input: JSON.stringify({ ...content, from: 'Angicos <teste@example.test>', to: registration.email, messageKey: registration.protocol + '/' + confirmationEmailVersion, messageDomain: 'seminarioeducacaopopular.mec.gov.br', expectedMessageId: emailMessageId(registration.protocol, confirmationEmailVersion, 'seminarioeducacaopopular.mec.gov.br') }), encoding: 'utf8' });
  assert.match(result, /sem rede/);
});

test('comando local impede envios sem remetente e oferece ajuda sem exigir credenciais', () => {
  const filename = fileURLToPath(new URL('./send-mec-confirmations.mjs', import.meta.url));
  assert.match(execFileSync(process.execPath, [filename, '--help'], { encoding: 'utf8', timeout: 10000 }), /sem enviar/);
  assert.throws(() => execFileSync(process.execPath, [filename, '--once'], { timeout: 10000, env: { ...process.env, VERCEL: '', PUBLIC_ORIGIN: siteUrl, REGISTRATION_EMAIL_FROM: '', SUPABASE_SECRET_KEY: '' }, stdio: 'pipe' }), error => /REGISTRATION_EMAIL_FROM/.test(error.stderr.toString()));
});
