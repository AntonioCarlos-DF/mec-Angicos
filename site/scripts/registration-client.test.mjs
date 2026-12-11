import test from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import { loadRegistrationAvailability, registerParticipant } from '../lib/registration-client.ts';

function clientWithResponse(data, status = 200) {
  const calls = [];
  const client = createClient('https://project.example.test', 'sb_publishable_test', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: async (url, options) => { calls.push({ url: String(url), options }); return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } }); } },
  });
  return { client, calls };
}

test('cliente usa RPCs do Supabase e envia os campos esperados sem expor a tabela', async () => {
  const input = { fullName: 'Pessoa Teste', email: 'pessoa@example.test', organization: 'Organização Teste', gtChoices: [1, 2, 3], consent: true, requestId: randomUUID() };
  const status = clientWithResponse({ capacity: 100, remaining: 73, open: true, waitlistOpen: true });
  assert.deepEqual(await loadRegistrationAvailability(AbortSignal.timeout(1000), status.client), { capacity: 100, remaining: 73, open: true, waitlistOpen: true });
  assert.match(status.calls[0].url, /\/rest\/v1\/rpc\/angicos_registration_availability$/);
  const receipt = { protocol: 'ANG-' + 'A'.repeat(32), createdAt: '2026-12-08T12:00:00+00:00', status: 'confirmed', waitlistPosition: null, organization: 'Organização Teste', gtChoices: [1, 2, 3] };
  const success = clientWithResponse(receipt);
  assert.deepEqual(await registerParticipant(input, AbortSignal.timeout(1000), success.client), receipt);
  assert.match(success.calls[0].url, /\/rest\/v1\/rpc\/angicos_register$/);
  assert.deepEqual(JSON.parse(success.calls[0].options.body), { p_full_name: input.fullName, p_email: input.email, p_organization: input.organization, p_gt_first: 1, p_gt_second: 2, p_gt_third: 3, p_consent: true, p_request_id: input.requestId });
});

test('duplicidade, indisponibilidade e respostas inválidas não produzem confirmações falsas', async () => {
  const input = { fullName: 'Pessoa Teste', email: 'pessoa@example.test', organization: 'Organização Teste', gtChoices: [1, 2, 3], consent: true, requestId: randomUUID() };
  for (const code of ['DUPLICATE', 'REQUEST_REUSED', 'CONSENT_REQUIRED', 'INVALID_GT', 'INVALID_ORGANIZATION', 'CLOSED']) {
    const service = clientWithResponse({ code: 'P0001', message: `ANGICOS_${code}` }, 400);
    await assert.rejects(registerParticipant(input, AbortSignal.timeout(1000), service.client), { code });
  }
  const missingSchema = clientWithResponse({ code: 'PGRST202', message: 'missing function' }, 404);
  await assert.rejects(loadRegistrationAvailability(AbortSignal.timeout(1000), missingSchema.client), { code: 'UNAVAILABLE' });
  const invalid = clientWithResponse({ capacity: 100, remaining: 101, open: true });
  await assert.rejects(loadRegistrationAvailability(AbortSignal.timeout(1000), invalid.client), { code: 'UNAVAILABLE' });
  const malformed = clientWithResponse({ protocol: 'INVALID', createdAt: 'invalid' });
  await assert.rejects(registerParticipant(input, AbortSignal.timeout(1000), malformed.client), { code: 'UNAVAILABLE' });
  for (const placement of [{}, { status: 'confirmed', waitlistPosition: 1 }, { status: 'waitlisted', waitlistPosition: null }, { status: 'waitlisted', waitlistPosition: 0 }, { status: 'waitlisted', waitlistPosition: 1.5 }]) {
    const invalidReceipt = clientWithResponse({ protocol: 'ANG-' + 'A'.repeat(32), createdAt: '2026-12-08T12:00:00Z', organization: 'Organização Teste', gtChoices: [1, 2, 3], ...placement });
    await assert.rejects(registerParticipant(input, AbortSignal.timeout(1000), invalidReceipt.client), { code: 'UNAVAILABLE' });
  }
});

test('cliente mantém as inscrições abertas sem vagas e distingue a fila de espera', async () => {
  const input = { fullName: 'Pessoa Teste', email: 'pessoa@example.test', organization: 'Organização Teste', gtChoices: [1, 2, 3], consent: true, requestId: randomUUID() };
  const availability = { capacity: 100, remaining: 0, open: true, waitlistOpen: true };
  const service = clientWithResponse(availability);
  assert.deepEqual(await loadRegistrationAvailability(AbortSignal.timeout(1000), service.client), availability);
  const receipt = { protocol: 'ANG-' + 'B'.repeat(32), createdAt: '2026-12-08T12:00:00Z', status: 'waitlisted', waitlistPosition: 1, organization: 'Organização Teste', gtChoices: [1, 2, 3] };
  assert.deepEqual(await registerParticipant(input, AbortSignal.timeout(1000), clientWithResponse(receipt).client), receipt);
  const contradictory = clientWithResponse({ ...availability, waitlistOpen: false });
  await assert.rejects(loadRegistrationAvailability(AbortSignal.timeout(1000), contradictory.client), { code: 'UNAVAILABLE' });
  const closed = { capacity: 100, remaining: 0, open: false, waitlistOpen: false };
  assert.deepEqual(await loadRegistrationAvailability(AbortSignal.timeout(1000), clientWithResponse(closed).client), closed);
  await assert.rejects(registerParticipant(input, AbortSignal.timeout(1000), clientWithResponse({ message: 'ANGICOS_CLOSED' }, 400).client), { code: 'CLOSED', message: 'Inscrições encerradas.' });
});


test('três preferências obrigatórias e diferentes são validadas antes do envio', async () => {
  for (const gtChoices of [[], [1, 2], [1, 1, 2], [0, 2, 3], [1, 2, 13], [1, 2, null], ['1', 2, 3]]) {
    const service = clientWithResponse({});
    await assert.rejects(registerParticipant({ fullName: 'Pessoa Teste', email: 'pessoa@example.test', organization: 'Organização Teste', gtChoices, consent: true, requestId: randomUUID() }, AbortSignal.timeout(1000), service.client), { code: 'INVALID_GT' });
    assert.equal(service.calls.length, 0);
  }
});


test('organização é obrigatória e não aceita conteúdo vazio ou maior que o limite', async () => {
  for (const organization of ['', '   ', null, 'x'.repeat(201), 'Organização\nInválida']) {
    const service = clientWithResponse({});
    await assert.rejects(registerParticipant({ fullName: 'Pessoa Teste', email: 'pessoa@example.test', organization, gtChoices: [1,2,3], consent: true, requestId: randomUUID() }, AbortSignal.timeout(1000), service.client), { code: 'INVALID_ORGANIZATION' });
    assert.equal(service.calls.length, 0);
  }
});
