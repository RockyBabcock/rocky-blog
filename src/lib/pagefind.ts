import { getHtmlLang } from '@/i18n';
import { buildPagefindFilters, type SearchFiltersState, type SearchSection } from './search-helpers';

export interface SearchResult {
  url: string;
  excerpt: string;
  meta: Record<string, string>;
  sub_results?: SearchSection[];
}

export type Facets = Record<string, Record<string, number>>;
interface Hit {
  data(): Promise<SearchResult>;
}
interface Index {
  init(): Promise<void>;
  filters(): Promise<Facets>;
  search(
    term: string | null,
    options: { filters?: Record<string, string[]>; sort?: Record<string, string> },
  ): Promise<{ results: Hit[] }>;
}

const indexes = new Map<string, Promise<{ api: Index; facets: Facets }>>();
let retries = 0;

async function createIndex(lang: string) {
  const path = `${import.meta.env.BASE_URL.replace(/\/?$/, '/')}pagefind/pagefind.js`;
  const url = retries ? `${path}?retry=${retries}` : path;
  const module: { createInstance(): Index } = await import(/* @vite-ignore */ url);
  // Pagefind 1.5 reads lang synchronously when constructing each independent
  // instance. Never leave a different language on the page across an await.
  const root = document.documentElement;
  const previous = root.lang;
  let api: Index;
  try {
    root.lang = lang;
    api = module.createInstance();
  } finally {
    root.lang = previous;
  }
  await api.init();
  return { api, facets: await api.filters() };
}

export function loadIndex(locale: string) {
  const lang = getHtmlLang(locale);
  const existing = indexes.get(lang);
  if (existing) return existing;
  const loading = createIndex(lang).catch((error) => {
    indexes.delete(lang);
    retries++;
    throw error;
  });
  indexes.set(lang, loading);
  return loading;
}

export async function findPages(api: Index, query: string, filters: SearchFiltersState, locale: string) {
  const selected = buildPagefindFilters(filters);
  // The initial spread browses actual published articles. Text search also
  // includes static pages such as About and retains Pagefind's relevance order.
  const options = query
    ? { filters: selected }
    : {
        filters: { language: [locale], ...selected },
        sort: { published: 'desc' },
      };
  const { results } = await api.search(query || null, options);
  return results;
}

export const batchSize = 8;

export function readHits(hits: Hit[], start: number, limit: number) {
  return Promise.all(hits.slice(start, start + limit).map((hit) => hit.data()));
}
