import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('SQL preserva inscrições existentes, protege dados e limita o total a 200 com 100 vagas confirmadas', async () => {
  const db = new PGlite();
  const migration = await readFile(new URL('../supabase/migrations/202612080001_angicos_registrations.sql', import.meta.url), 'utf8');
  const availability = async () => (await db.query('select public.angicos_registration_availability() as result')).rows[0].result;
  const input = (index) => [`Participante Teste ${index}`, `pessoa-${index}@example.test`, 'Organização Teste', 1, 2, 3, true, randomUUID()];
  const register = async (data) => (await db.query('select public.angicos_register($1, $2, $3, $4::integer, $5::integer, $6::integer, $7, $8::uuid) as result', data)).rows[0].result;
  try {
    await db.exec('create role anon; create role authenticated; create role service_role bypassrls;');
    await db.exec(migration);
    await db.exec(migration);
    const legacyInput = ['Participante Existente', 'existente@example.test', 'Organização existente', true, randomUUID()];
    const legacyReceipt = (await db.query('select public.angicos_register($1, $2, $3, $4, $5::uuid) as result', legacyInput)).rows[0].result;
    const files = (await readdir(new URL('../supabase/migrations/', import.meta.url))).filter(name => name.endsWith('.sql')).sort();
    for (const file of files.slice(1)) {
      if (file.endsWith('_angicos_registration_total_limit.sql')) continue;
      await db.exec(await readFile(new URL('../supabase/migrations/' + file, import.meta.url), 'utf8'));
    }
    const preserved = (await db.query('select protocol, created_at as "createdAt", slot, gt_first, institution from public.angicos_registrations where request_key=$1', [legacyInput[4]])).rows[0];
    assert.equal(preserved.protocol, legacyReceipt.protocol);
    assert.equal(new Date(preserved.createdAt).getTime(), Date.parse(legacyReceipt.createdAt));
    assert.equal(preserved.slot, 1);
    assert.equal(preserved.gt_first, null);
    assert.equal(preserved.institution, 'Organização existente');
    await db.query("update public.angicos_registrations set email_status='sent' where request_key=$1", [legacyInput[4]]);
    assert.equal((await db.query("select relrowsecurity from pg_class where oid = 'public.angicos_registrations'::regclass")).rows[0].relrowsecurity, true);
    await db.exec('set role anon;');
    assert.deepEqual(await availability(), { capacity: 100, remaining: 99, open: true, waitlistOpen: true });
    await assert.rejects(db.query('select * from public.angicos_registrations'), { code: '42501' });
    await assert.rejects(db.query('delete from public.angicos_registrations'), { code: '42501' });
    await assert.rejects(db.query("insert into public.angicos_registrations (request_key, slot, full_name, email, consent_at) values (gen_random_uuid(), 1, 'Tentativa', 'teste@example.test', now())"), { code: '42501' });
    const first = input(1);
    const receipt = await register(first);
    assert.equal(receipt.status, 'confirmed');
    assert.equal(receipt.waitlistPosition, null);
    assert.equal(receipt.organization, 'Organização Teste');
    assert.deepEqual(receipt.gtChoices, [1, 2, 3]);
    assert.match(receipt.protocol, /^ANG-[A-F0-9]{32}$/);
    assert.ok(!Number.isNaN(Date.parse(receipt.createdAt)));
    assert.deepEqual(await register(first), receipt);
    assert.equal((await availability()).remaining, 98);
    await assert.rejects(register([first[0], first[1].toUpperCase(), first[2], 1, 2, 3, true, randomUUID()]), /ANGICOS_DUPLICATE/);
    await assert.rejects(register(['Outro nome', ...first.slice(1)]), /ANGICOS_REQUEST_REUSED/);
    await assert.rejects(register(['A', ...input(2).slice(1)]), /ANGICOS_INVALID_NAME/);
    const invalidEmail = input(2); invalidEmail[1] = 'invalido';
    await assert.rejects(register(invalidEmail), /ANGICOS_INVALID_EMAIL/);
    const noConsent = input(2); noConsent[6] = false;
    await assert.rejects(register(noConsent), /ANGICOS_CONSENT_REQUIRED/);
    for (const choices of [[null,2,3], [1,null,3], [1,2,null], [0,2,3], [1,2,13], [1,1,2]]) {
      await assert.rejects(register([...input(2).slice(0,3), ...choices, true, randomUUID()]), /ANGICOS_INVALID_GT/);
    }
    const changedPreferences = [...first]; changedPreferences[3] = 4;
    await assert.rejects(register(changedPreferences), /ANGICOS_REQUEST_REUSED/);
    for (const organization of [null, '', '  ', 'x'.repeat(201), 'Nome\nInválido']) {
      const invalid = input(2); invalid[2] = organization;
      await assert.rejects(register(invalid), /ANGICOS_INVALID_ORGANIZATION/);
    }
    const changedOrganization = [...first]; changedOrganization[2] = 'Outra organização';
    await assert.rejects(register(changedOrganization), /ANGICOS_REQUEST_REUSED/);
    for (let index = 2; index <= 99; index++) await register(input(index));
    assert.deepEqual(await availability(), { capacity: 100, remaining: 0, open: true, waitlistOpen: true });
    const waitingInput = input(101);
    const waiting = await register(waitingInput);
    assert.equal(waiting.status, 'waitlisted');
    assert.equal(waiting.waitlistPosition, 1);
    assert.deepEqual(await register(waitingInput), waiting);
    await assert.rejects(register([waitingInput[0], waitingInput[1].toUpperCase(), waitingInput[2], 1, 2, 3, true, randomUUID()]), /ANGICOS_DUPLICATE/);
    await assert.rejects(register(['Outro nome', ...waitingInput.slice(1)]), /ANGICOS_REQUEST_REUSED/);
    const secondWaiting = await register(input(102));
    assert.equal(secondWaiting.status, 'waitlisted');
    assert.equal(secondWaiting.waitlistPosition, 2);
    assert.deepEqual(await availability(), { capacity: 100, remaining: 0, open: true, waitlistOpen: true });
    assert.deepEqual(await register(first), receipt);
    await db.exec('reset role;');
    assert.equal((await db.query('select count(slot)::int as count from public.angicos_registrations')).rows[0].count, 100);
    await assert.rejects(db.query("insert into public.angicos_registrations (request_key, slot, full_name, email, consent_at) values (gen_random_uuid(), 101, 'Tentativa administrativa', 'limite@example.test', now())"), { code: '23514' });
    assert.equal((await db.query('select count(*)::int as count from public.angicos_registrations')).rows[0].count, 102);
    await assert.rejects(db.query("insert into public.angicos_registrations (request_key, full_name, email, consent_at) values (gen_random_uuid(), 'Sem situação', 'sem-situacao@example.test', now())"), { code: '23514' });
    await assert.rejects(db.query("update public.angicos_registrations set waitlist_position = 3 where slot = 1"), { code: '23514' });
    await assert.rejects(db.query("update public.angicos_registrations set waitlist_position = 0 where waitlist_position = 1"), { code: '23514' });
    await assert.rejects(db.query("update public.angicos_registrations set waitlist_position = 1 where waitlist_position = 2"), { code: '23505' });
    await assert.rejects(db.query("insert into public.angicos_registrations (request_key,slot,full_name,email,consent_at) values (gen_random_uuid(), 1,'Sem GT','sem-gt@example.test',now())"), { code: '23514' });
    await assert.rejects(db.query('select public.angicos_register($1,$2,$3,$4,$5::uuid)', legacyInput), { code: '42883' });
    await assert.rejects(db.query("update public.angicos_registrations set institution = '' where request_key=$1", [first[7]]), { code: '23514' });
    assert.equal((await db.query("select has_table_privilege('authenticated', 'public.angicos_registrations', 'select') as allowed")).rows[0].allowed, false);

    const beforeLimit = (await db.query('select * from public.angicos_registrations order by protocol')).rows;
    const limitMigration = files.find(file => file.endsWith('_angicos_registration_total_limit.sql'));
    assert.ok(limitMigration);
    await db.exec(await readFile(new URL('../supabase/migrations/' + limitMigration, import.meta.url), 'utf8'));
    assert.deepEqual((await db.query('select * from public.angicos_registrations order by protocol')).rows, beforeLimit);
    await db.exec('set role anon;');
    for (let index = 103; index <= 199; index++) await register(input(index));
    assert.deepEqual(await availability(), { capacity: 100, remaining: 0, open: true, waitlistOpen: true });
    const lastInput = input(200);
    const last = await register(lastInput);
    assert.equal(last.status, 'waitlisted');
    assert.equal(last.waitlistPosition, 100);
    assert.deepEqual(await availability(), { capacity: 100, remaining: 0, open: false, waitlistOpen: false });
    await assert.rejects(register(input(201)), /ANGICOS_CLOSED/);
    assert.deepEqual(await register(lastInput), last);
    assert.deepEqual(await register(first), receipt);
    assert.deepEqual(await register(waitingInput), waiting);
    await assert.rejects(register([first[0], first[1], first[2], 1, 2, 3, true, randomUUID()]), /ANGICOS_DUPLICATE/);
    await assert.rejects(db.query('select * from public.angicos_registrations'), { code: '42501' });
    await db.exec('reset role;');
    assert.deepEqual((await db.query('select count(*)::int as total, count(slot)::int as confirmed, count(waitlist_position)::int as waitlisted from public.angicos_registrations')).rows[0], { total: 200, confirmed: 100, waitlisted: 100 });
  } finally { await db.close(); }
});
