import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { pageFromUrl, staticPageRoute, pageHref } from '../components/site-navigation.ts';
import { sitePages, eventTitle } from '../content/pages.ts';
import { participants, participantPhotos } from '../content/participants.ts';

const root = new URL('../', import.meta.url);

test('páginas de Angicos aceitam acesso direto, links portáteis e URLs HTML canônicas', () => {
  for (const path of ['/participantes', '/participantes.html', '/palestrantes', '/documento-orientador', '/documento-orientador.html', '/inscricoes', '/inscricoes/', '/inscricoes.html']) {
    assert.equal(pageFromUrl(new URL(path, 'https://example.test')), null);
    assert.equal(staticPageRoute(new URL(path, 'https://example.test')), null);
  }
  assert.equal(pageFromUrl(new URL('https://example.test/?pagina=inscricoes')), null);
  assert.equal(pageFromUrl(new URL('file:///tmp/index.html?pagina=inscricoes')), null);
  for (const page of sitePages) {
    const path = page === 'inicio' ? '/' : `/${page}`;
    assert.equal(pageFromUrl(new URL(path, 'https://example.test')), page);
    assert.equal(pageFromUrl(new URL(pageHref(page, '', true), 'file:///tmp/index.html')), page);
    assert.equal(staticPageRoute(new URL(path, 'https://example.test')).file, page === 'inicio' ? 'index.html' : `${page}.html`);
    if (page !== 'inicio') assert.equal(staticPageRoute(new URL(`/${page}.html?origem=link`, 'https://example.test')).redirect, `/${page}?origem=link`);
  }
});

test('páginas e integrações do evento anterior não fazem parte da nova aplicação', async () => {
  for (const path of ['/guia-ouro-preto', '/trabalhos', '/ebooks', '/palestrantes', '/totem']) {
    assert.equal(pageFromUrl(new URL(path, 'https://example.test')), null);
    assert.equal(staticPageRoute(new URL(path, 'https://example.test')), null);
  }
  for (const name of ['api', 'server', 'preview.html']) {
    await assert.rejects(access(new URL(name, root)), { code: 'ENOENT' });
  }
  const files = ['index.html', 'content/event.ts', 'components/event-site.tsx', 'package.json', 'package-lock.json', 'vite.config.ts'];
  for (const name of files) {
    const content = await readFile(new URL(name, root), 'utf8');
    assert.doesNotMatch(content, /h2e|ouro.preto|ufop|seminarioh2e|hip.hop.educacao/i, name);
  }
});

test('a programação preserva os três dias, as sessões de GT e os locais do flyer', async () => {
  const program = JSON.parse(await readFile(new URL('content/program.json', root), 'utf8'));
  assert.deepEqual(program.map(day => day.id), ['2026-12-17', '2026-12-18', '2026-12-19']);
  const activities = program.flatMap(day => day.activities);
  assert.equal(activities.length, 23);
  assert.equal(new Set(activities.map(a => a.id)).size, activities.length);
  assert.equal(activities.filter(a => /Sessão [123] de discussão/.test(a.title)).length, 3);
  assert.equal(activities.find(a => a.id === 'dia-19-7').title, 'Cerimônia de encerramento');
  assert.ok(activities.every(a => a.location && !a.locationPending));
  assert.equal(activities.find(a => a.id === 'dia-17-1').location, 'Auditório do Memorial Paulo Freire');
  assert.ok(activities.filter(a => ['Almoço', 'Jantar'].includes(a.title)).every(a => a.location === 'Centro de Convivência e Restaurante Universitário'));
  for (const id of ['dia-17-5', 'dia-19-6']) {
    assert.equal(activities.find(a => a.id === id).location, 'Centro de Convivência');
  }
  for (const id of ['dia-18-2', 'dia-18-3', 'dia-18-5', 'dia-19-2', 'dia-19-3']) {
    assert.equal(activities.find(a => a.id === id).location, 'Locais dos GTs da UFERSA');
  }
  const documentary = activities.find(a => a.id === 'dia-18-6');
  assert.equal(documentary.title, 'Exibição do documentário: “A SECADI voltou”');
  assert.equal(documentary.time, '17h às 18h');
  assert.equal(documentary.location, 'Ginásio Poliesportivo da UFERSA');
  assert.equal(activities.filter(a => /exibição do documentário/i.test(a.title)).length, 1);
  assert.equal(activities.find(a => a.id === 'dia-18-8').time, '20h');
  assert.equal(activities.find(a => a.id === 'dia-19-3').time, '11h às 12h30');
  assert.ok(activities.every(a => a.participants.every(p => !/ - cargo$/.test(p))));
});

test('participantes vêm da programação de Angicos e seus retratos precisam de arquivo e crédito', async () => {
  const program = JSON.parse(await readFile(new URL('content/program.json', root), 'utf8'));
  const activityIds = new Set(program.flatMap(day => day.activities.map(activity => activity.id)));
  assert.ok(participants.length > 0);
  assert.equal(new Set(participants.map(person => person.id)).size, participants.length);
  assert.equal(participants.filter(person => person.name === 'Zara Figueiredo').length, 1);
  assert.ok(participants.every(person => person.activities.length && person.activities.every(activity => activityIds.has(activity.id))));
  for (const [name, photo] of Object.entries(participantPhotos)) {
    assert.ok(participants.some(person => person.name === name), name);
    assert.match(photo.src, /^\/images\/angicos\/participantes\/[a-z0-9-]+\.(?:webp|png|jpe?g|avif)$/);
    assert.ok(photo.credit.trim());
    assert.ok(photo.width > 0 && photo.height > 0);
    await access(new URL('public' + photo.src, root));
  }
});

test('a identidade pública contém apenas os materiais de Angicos e seus arquivos estão presentes', async () => {
  const images = await readdir(new URL('public/images', root));
  assert.deepEqual(images, ['angicos']);
  const names = await readdir(new URL('public/images/angicos', root));
  assert.equal(names.filter(name => /^ElementosAngicos-\d+\.svg$/.test(name)).length, 16);
  for (const name of ['regua-logos.png', 'regua-logos-transparente.png']) await access(new URL(`public/images/angicos/${name}`, root));
  const html = await readFile(new URL('index.html', root), 'utf8');
  assert.ok(html.includes(`<title>${eventTitle}</title>`));
});

test('documentos de trabalho internos não são publicados e apenas o documento configurado pode ser disponibilizado', async () => {
  const files = await readdir(fileURLToPath(new URL('public', root)), { recursive: true });
  const participation = JSON.parse(await readFile(new URL('content/participation.json', root), 'utf8'));
  assert.ok(files.every(name => !/\.(md|docx?|zip)$/i.test(name)));
  const pdfs = files.filter(name => /\.pdf$/i.test(name));
  assert.deepEqual(pdfs, participation.document ? [participation.document.url.replace(/^\//, '')] : []);
});
