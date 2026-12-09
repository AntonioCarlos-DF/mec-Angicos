import { readFileSync } from 'node:fs';
import groups from '../../content/groups.json' with { type: 'json' };
import { eventTitle } from '../../content/pages.ts';

export const confirmationEmailVersion = 'angicos-v1';
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function confirmationEmail({ registration, siteUrl }) {
  const base = new URL(siteUrl);
  if (base.protocol !== 'https:' || base.username || base.password) throw new Error('PUBLIC_ORIGIN precisa usar HTTPS.');
  const waiting = registration.slot === null;
  if (waiting ? !Number.isInteger(registration.waitlist_position) || registration.waitlist_position < 1 : !Number.isInteger(registration.slot) || registration.slot < 1 || registration.slot > 100) throw new Error('Situação da inscrição inválida.');
  const heading = waiting ? 'Inscrição na fila de espera' : 'Inscrição confirmada';
  const situation = waiting
    ? `Sua inscrição está na fila de espera, na posição ${registration.waitlist_position}. A participação depende da liberação de vaga e da confirmação pela organização.`
    : 'Sua vaga no seminário está confirmada.';
  const choices = [registration.gt_first, registration.gt_second, registration.gt_third];
  const preferences = choices.every(gt => groups.some(group => group.number === gt))
    ? choices.map((gt, index) => `${index + 1}ª opção: GT ${gt} — ${groups.find(group => group.number === gt).title}`)
    : ['Preferências de GT não informadas na inscrição original.'];
  const program = new URL('/programacao', base).href;
  const information = new URL('/informacoes', base).href;
  const organization = registration.institution?.trim();
  const text = `Olá, ${registration.full_name}!\n\n${situation}\n\n${eventTitle}\n17 a 19 de dezembro de 2026 · Angicos/RN\n\nProtocolo: ${registration.protocol}${organization ? `\nOrganização: ${organization}` : ''}\n\nPreferências de GT\n${preferences.join('\n')}\n\nProgramação: ${program}\nInformações: ${information}\n\nGuarde este e-mail e seu protocolo.\n\nEste é um e-mail automático. Por favor, não responda a esta mensagem.`;
  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(heading)} — Angicos</title></head>
<body style="margin:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#252525">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff">
<tr><td align="center" bgcolor="#a81916" style="padding:28px;background:#a81916"><img src="cid:angicos-assinatura" width="300" alt="${escape(eventTitle)}" style="display:block;width:100%;max-width:300px;height:auto;border:0"></td></tr>
<tr><td style="padding:28px"><h1 style="color:#a81916;font-size:26px;line-height:1.25;margin:0 0 24px">${escape(heading)}</h1>
<p style="line-height:1.6">Olá, <strong>${escape(registration.full_name)}</strong>!</p><p style="line-height:1.6">${escape(situation)}</p>
<p style="line-height:1.6"><strong>${escape(eventTitle)}</strong><br>17 a 19 de dezembro de 2026<br>Angicos · Rio Grande do Norte</p>
<p style="padding:16px;border:1px solid #a81916;line-height:1.6;overflow-wrap:anywhere;word-break:break-all"><strong>Protocolo</strong><br>${escape(registration.protocol)}</p>
${organization ? `<p style="line-height:1.6"><strong>Organização:</strong> ${escape(organization)}</p>` : ''}
<h2 style="font-size:18px">Preferências de GT</h2>${preferences.map(preference => `<p style="line-height:1.6">${escape(preference)}</p>`).join('')}
<p style="line-height:1.6"><a href="${escape(program)}" style="color:#a81916">Consultar programação</a><br><a href="${escape(information)}" style="color:#a81916">Informações do evento</a></p>
<p style="line-height:1.6;font-size:14px">Guarde este e-mail e seu protocolo.</p>
<p style="line-height:1.6;font-size:13px;color:#555">Este é um e-mail automático. Por favor, não responda a esta mensagem.</p></td></tr>
<tr><td bgcolor="#a81916" style="padding:20px 28px;color:#fff;line-height:1.6">Angicos · Educação Popular<br>17 a 19 de dezembro de 2026</td></tr>
</table></td></tr></table></body></html>`;
  return {
    subject: `${heading} — Seminário de Educação Popular em Angicos`, text, html,
    attachments: [{ filename: 'assinatura-angicos.png', content_id: 'angicos-assinatura', content_type: 'image/png', content: readFileSync(new URL('./assets/assinatura-angicos.png', import.meta.url)).toString('base64') }],
  };
}
