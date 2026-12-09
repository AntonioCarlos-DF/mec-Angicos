import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { staticPageRoute } from './components/site-navigation';

function pageMiddleware(development: boolean, staticRoot: string) {
  return async (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    if (!['GET', 'HEAD'].includes(request.method || 'GET')) { next(); return; }
    const url = new URL(request.url || '/', 'http://localhost');
    const route = staticPageRoute(url);
    if (!route) {
      const isDocument = request.headers.accept?.includes('text/html') || !extname(url.pathname);
      if (!isDocument || (development && /^\/(?:@|__)/.test(url.pathname)) || url.pathname.startsWith('/api/')) { next(); return; }
      try {
        const filename = resolve(staticRoot, '.' + decodeURIComponent(url.pathname));
        if (filename.startsWith(staticRoot + '/') && (await stat(filename)).isFile()) { next(); return; }
      } catch { /* Caminho desconhecido: responde com a página 404. */ }
      try {
        const html = await readFile(resolve(staticRoot, '404.html'));
        response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(request.method === 'HEAD' ? undefined : html);
      } catch { next(); }
      return;
    }
    if (route.redirect) { response.writeHead(308, { Location: route.redirect }); response.end(); return; }
    request.url = `/${development ? 'index.html' : route.file}${url.search}`;
    next();
  };
}
export default defineConfig({
  plugins: [{
    name: 'angicos-pages',
    configureServer(server) { server.middlewares.use(pageMiddleware(true, server.config.publicDir)); },
    configurePreviewServer(server) { server.middlewares.use(pageMiddleware(false, resolve(server.config.root, server.config.build.outDir))); },
  }],
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  esbuild: { jsx: 'automatic' },
});
