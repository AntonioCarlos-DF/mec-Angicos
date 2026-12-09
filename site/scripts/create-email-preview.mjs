import { mkdir, writeFile } from 'node:fs/promises';
import { confirmationEmail } from './email/confirmation-email.mjs';

const directory = new URL('../.data/', import.meta.url);
await mkdir(directory, { recursive: true, mode: 0o700 });
for (const waiting of [false, true]) {
  const content = confirmationEmail({ siteUrl: process.env.PUBLIC_ORIGIN || 'https://example.invalid', registration: {
    protocol: 'ANG-' + 'A'.repeat(32), full_name: 'Participante de demonstração', institution: 'Organização de demonstração', slot: waiting ? null : 1,
    waitlist_position: waiting ? 1 : null, gt_first: 1, gt_second: 2, gt_third: 3,
  } });
  let html = content.html;
  for (const item of content.attachments) html = html.replaceAll('cid:' + item.content_id, `data:${item.content_type};base64,${item.content}`);
  await writeFile(new URL(`email-preview-${waiting ? 'espera' : 'confirmado'}.html`, directory), html, { mode: 0o600 });
}
console.log('Prévias geradas em .data/email-preview-confirmado.html e .data/email-preview-espera.html. Nenhum e-mail enviado.');
