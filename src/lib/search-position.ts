import { openModal } from '@store/modal';
import type { SearchFiltersState } from './search-helpers';
import { showSearchTrail } from './search-trail';

export interface SearchPosition {
  query: string;
  filters: SearchFiltersState;
  active: number;
  limit: number;
  scroll: number;
  previewScroll: number;
  openFilters: boolean;
  expanded: boolean;
}

// Only retain the last departure in memory, never in URLs or reader preferences.
let departure: { url: string; index: number; position: SearchPosition } | undefined;
let pending: AbortController | undefined;
export function rememberSearch(position: SearchPosition, link: HTMLAnchorElement) {
  pending?.abort();
  const destination = new URL(link.href);
  const samePath = destination.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '');
  if (!samePath || destination.search !== location.search) {
    departure = { url: location.href, index: history.state?.index, position };
    // A Back changes location before the outgoing page stops hydrating.
    document.addEventListener('astro:after-swap', restoreSearch);
  }
  if (!position.query.trim() || destination.searchParams.has('resume')) return;
  pending = new AbortController();
  const { signal } = pending;
  const arrive = () => {
    if (!signal.aborted && location.pathname.replace(/\/$/, '') === destination.pathname.replace(/\/$/, '')) {
      showSearchTrail(position, destination.hash);
    }
  };
  if (samePath && destination.search === location.search) {
    // Same-page anchors can skip Astro's document swap.
    requestAnimationFrame(arrive);
  }
  document.addEventListener('astro:after-swap', arrive, { once: true, signal });
}

function restoreSearch() {
  if (departure?.url !== location.href || departure.index !== history.state?.index) return;
  const { position } = departure;
  departure = undefined;
  document.removeEventListener('astro:after-swap', restoreSearch);
  openModal('search', { query: position.query, position });
}
