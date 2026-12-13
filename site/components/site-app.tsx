import { useEffect, useLayoutEffect, useState } from 'react';
import EventSite from './event-site';
import { mountSiteNavigation, pageFromUrl, type SiteRoute } from './site-navigation';
import { eventTitle, pageTitles, pageCanonicalUrl } from '../content/pages';

export default function SiteApp() {
  const [route, setRoute] = useState<SiteRoute>(() => {
    const url = window.location.href;
    return { page: pageFromUrl(new URL(url)) || 'inicio', url, kind: 'initial' };
  });
  useEffect(() => mountSiteNavigation(setRoute), []);
  useLayoutEffect(() => {
    document.title = route.page === 'inicio' ? eventTitle : `${pageTitles[route.page]} | ${eventTitle}`;
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', pageCanonicalUrl(route.page));
    const frame = requestAnimationFrame(() => {
      let id = new URL(route.url).hash.slice(1);
      try { id = decodeURIComponent(id); } catch { /* Um fragmento inválido não impede a navegação. */ }
      const target = id ? document.getElementById(id) : null;
      if (route.kind === 'pop') {
        window.scrollTo({ left: route.scroll?.x || 0, top: route.scroll?.y || 0, behavior: 'instant' as ScrollBehavior });
      } else if (target) {
        target.closest('details')?.setAttribute('open', '');
        target.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
      } else if (route.kind === 'push') {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
      if (route.kind === 'push' || route.kind === 'hash') {
        const focus = target || document.querySelector<HTMLElement>('main h1, main');
        focus?.setAttribute('tabindex', '-1');
        focus?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [route]);
  return <EventSite page={route.page} />;
}
