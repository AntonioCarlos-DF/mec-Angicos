import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { sitePages, pageTitles, eventTitle, pageCanonicalUrl } from '../content/pages.ts';
const dist = resolve(import.meta.dirname, '../dist');
const html = await readFile(resolve(dist, 'index.html'), 'utf8');
for (const page of sitePages.filter(page => page !== 'inicio')) {
  const output = html.replace(/<title>[^<]*<\/title>/, `<title>${pageTitles[page]} | ${eventTitle}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*("\s*\/?>)/, `$1${pageCanonicalUrl(page)}$2`);
  await writeFile(resolve(dist, `${page}.html`), output);
}
console.log('Páginas de Angicos geradas:', sitePages.join(', '));
