import { useCallback, useEffect, useState } from 'react';
import { toSection, type Section } from './sections';

export interface Route {
  id?: string;
  section: Section;
}

/** `#/<unit-id>/<section>`; the unit id may contain slashes. */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const last = toSection(parts[parts.length - 1]);
  if (last) parts.pop();
  return { id: parts.length ? parts.join('/') : undefined, section: last ?? 'overview' };
}

export const toHash = ({ id, section }: Route) =>
  id ? `#/${id.split('/').map(encodeURIComponent).join('/')}/${section}` : '#/';

export function useRoute(): [Route, (next: Route, replace?: boolean) => void] {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(location.hash));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((next: Route, replace = false) => {
    const hash = toHash(next);
    if (hash === location.hash) return;
    if (replace) history.replaceState(null, '', hash);
    else history.pushState(null, '', hash);
    setRoute(next);
  }, []);
  return [route, go];
}
