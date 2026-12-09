import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { staticPageRoute } from './components/site-navigation';

function pageMiddleware(development: boolean) {
  return (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    if (!['GET', 'HEAD'].includes(request.method || 'GET')) { next(); return; }
    const url = new URL(request.url || '/', 'http://localhost');
    const route = staticPageRoute(url);
    if (!route) { next(); return; }
    if (route.redirect) { response.writeHead(308, { Location: route.redirect }); response.end(); return; }
    request.url = `/${development ? 'index.html' : route.file}${url.search}`;
    next();
  };
}
export default defineConfig({
  plugins: [{
    name: 'angicos-pages',
    configureServer(server) { server.middlewares.use(pageMiddleware(true)); },
    configurePreviewServer(server) { server.middlewares.use(pageMiddleware(false)); },
  }],
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  esbuild: { jsx: 'automatic' },
});
