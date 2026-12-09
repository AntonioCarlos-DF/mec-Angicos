import { sitePages } from "../content/pages.ts";
export { sitePages } from "../content/pages.ts";
export type SitePage = typeof sitePages[number];
export type SiteRoute = { page: SitePage; url: string; kind: 'initial' | 'push' | 'pop' | 'hash'; scroll?: { x: number; y: number } };

export function pageHref(page: SitePage, anchor = '', portable = typeof window !== 'undefined' && window.location.protocol === 'file:') {
  const path = portable ? (page === 'inicio' ? '?' : `?pagina=${page}`) : page === 'inicio' ? '/' : `/${page}`;
  return path + (anchor ? `#${anchor}` : '');
}

// Usado pelo servidor local e Vite para entregar os mesmos arquivos da Vercel.
export function staticPageRoute(url: URL) {
  const path = url.pathname.replace(/\/$/, '');
  if (!path || path === '/index.html') return { file: 'index.html', redirect: path ? '/' + url.search + url.hash : null };
  const page = sitePages.find(page => page !== 'inicio' && (path === `/${page}` || path === `/${page}.html`));
  if (!page) return null;
  return { file: `${page}.html`, redirect: path === `/${page}.html` ? `/${page}${url.search}${url.hash}` : null };
}

export function pageFromUrl(url: URL): SitePage | null {
  const portable = url.protocol === 'file:';
  if (!portable && !['http:', 'https:'].includes(url.protocol)) return null;
  const query = url.searchParams.get('pagina');
  if (portable) return query ? sitePages.find(page => page === query) || null : 'inicio';
  const path = url.pathname.replace(/\/$/, '');
  if (['', '/index.html', '/preview.html'].includes(path) && query) return sitePages.find(page => page === query) || null;
  if (path === '/preview.html') return 'inicio';
  if (!path || path === '/index.html') return 'inicio';
  return sitePages.find(page => page !== 'inicio' && (path === `/${page}.html` || path === `/${page}`)) || null;
}

// A navegação preserva o histórico, as âncoras e a posição de rolagem entre páginas.
export function mountSiteNavigation(onNavigate: (route: SiteRoute) => void, doc: Document = document, win: Window = window) {
  const previousRestoration = win.history.scrollRestoration;
  win.history.scrollRestoration = 'manual';
  const prefix = Math.random().toString(36).slice(2);
  let sequence = 0;
  const newEntry = () => `${prefix}-${++sequence}`;
  const storedEntry = () => typeof win.history.state?.angicosEntry === 'string' ? win.history.state.angicosEntry as string : null;
  let entry = storedEntry() || newEntry();
  if (!storedEntry()) {
    try { win.history.replaceState({ ...win.history.state, angicosEntry: entry }, ''); } catch { /* Links nativos continuam disponíveis. */ }
  }
  const positions = new Map<string, { x: number; y: number }>();
  let lastUrl = win.location.href;
  const saveScroll = () => {
    if (win.location.href === lastUrl) positions.set(entry, { x: win.scrollX, y: win.scrollY });
  };
  const click = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target as Element | null;
    const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!anchor || anchor.hasAttribute('download') || anchor.hasAttribute('data-native-navigation') || (anchor.target && anchor.target !== '_self')) return;
    const current = new URL(win.location.href);
    const next = new URL(anchor.href, current);
    if (next.origin !== current.origin || next.protocol !== current.protocol || (current.protocol === 'file:' && next.pathname !== current.pathname)) return;
    const page = pageFromUrl(next);
    if (!page) return;
    const sameDocument = next.pathname === current.pathname && next.search === current.search;
    saveScroll();
    try {
      if (next.href !== current.href) {
        win.history.replaceState({ ...win.history.state, angicosEntry: entry, angicosScroll: positions.get(entry) }, '');
        const nextEntry = newEntry();
        win.history.pushState({ angicosEntry: nextEntry, angicosScroll: { x: 0, y: 0 } }, '', next.href);
        entry = nextEntry;
      }
    } catch { return; } // Um navegador sem History API ainda pode seguir o link normalmente.
    event.preventDefault();
    lastUrl = next.href;
    // Fragmentos nativos também podem emitir popstate. Controlar o clique evita
    // restaurar a posição do histórico antes de chegar à seção escolhida.
    onNavigate({ page, url: next.href, kind: sameDocument && (next.hash || current.hash) ? 'hash' : 'push' });
  };
  const pop = () => {
    const next = new URL(win.location.href);
    const previous = new URL(lastUrl);
    const nextEntry = storedEntry();
    // location.hash também cria uma entrada e pode emitir popstate. O estado
    // herdado identifica essa mudança como âncora, sem restaurar outra rolagem.
    if (next.href !== lastUrl && next.pathname === previous.pathname && next.search === previous.search && next.hash !== previous.hash && (!nextEntry || nextEntry === entry)) {
      hash();
      return;
    }
    entry = nextEntry || newEntry();
    const page = pageFromUrl(next);
    lastUrl = win.location.href;
    if (page) onNavigate({ page, url: win.location.href, kind: 'pop', scroll: positions.get(entry) || win.history.state?.angicosScroll || { x: 0, y: 0 } });
  };
  const hash = () => {
    if (win.location.href === lastUrl) return;
    entry = newEntry();
    try { win.history.replaceState({ ...win.history.state, angicosEntry: entry, angicosScroll: { x: 0, y: 0 } }, ''); } catch { /* Fragmento ainda pode ser seguido. */ }
    lastUrl = win.location.href;
    const page = pageFromUrl(new URL(win.location.href));
    if (page) onNavigate({ page, url: win.location.href, kind: 'hash' });
  };
  doc.addEventListener('click', click);
  win.addEventListener('popstate', pop);
  win.addEventListener('hashchange', hash);
  win.addEventListener('scroll', saveScroll, { passive: true });
  return () => {
    doc.removeEventListener('click', click);
    win.removeEventListener('popstate', pop);
    win.removeEventListener('hashchange', hash);
    win.removeEventListener('scroll', saveScroll);
    win.history.scrollRestoration = previousRestoration;
  };
}
