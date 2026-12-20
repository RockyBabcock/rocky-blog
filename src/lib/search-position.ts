import { openModal } from '@store/modal';
import type { SearchFiltersState } from './search-helpers';

export interface SearchPosition {
  query: string;
  filters: SearchFiltersState;
  active: number;
  limit: number;
  scroll: number;
  expanded: boolean;
}

// Only keep the last departure in memory. Neither the URL nor persisted reader
// preferences should contain a visitor's full-text query.
let departure: { url: string; index: number; position: SearchPosition } | undefined;
export function rememberSearch(position: SearchPosition) {
  departure = { url: location.href, index: history.state?.index, position };
  // Back changes location before the outgoing page stops hydrating. Wait for
  // the new document before reopening, independently of either React host.
  document.addEventListener('astro:after-swap', restoreSearch);
}

function restoreSearch() {
  if (departure?.url !== location.href || departure.index !== history.state?.index) return;
  const { position } = departure;
  departure = undefined;
  document.removeEventListener('astro:after-swap', restoreSearch);
  openModal('search', { query: position.query, position });
}
