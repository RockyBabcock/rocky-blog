import { batchSize, type Facets, findPages, loadIndex, readHits, type SearchResult } from '@lib/pagefind';
import type { SearchFiltersState } from '@lib/search-helpers';
import { useEffect, useState } from 'react';

interface Matches {
  items: SearchResult[];
  total: number;
}

export function usePagefind(locale: string, query: string, filters: SearchFiltersState, limit: number) {
  const [next, setNext] = useState<(start: number) => Promise<void>>();
  const [facets, setFacets] = useState<Facets>({});
  const [matches, setMatches] = useState<Matches>({ items: [], total: 0 });
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [more, setMore] = useState(false);
  const [extra, setExtra] = useState(0);
  const [failure, setFailure] = useState(false);

  useEffect(() => {
    let live = true;
    const index = loadIndex(locale);
    const failed = () => {
      if (live) setStatus('error');
    };
    setStatus('loading');
    setFailure(false);
    setExtra(0);
    setMore(false);
    index.then(({ facets }) => {
      if (live) setFacets(facets);
    }, failed);
    const timer = setTimeout(
      async () => {
        try {
          const { api } = await index;
          if (!live) return;
          const hits = await findPages(api, query, filters, locale);
          if (!live) return;
          const items = await readHits(hits, 0, limit);
          if (!live) return;
          setMatches({ items, total: hits.length });
          setStatus('ready');
          setNext(() => async (start: number) => {
            setMore(true);
            setFailure(false);
            try {
              const batch = await readHits(hits, start, batchSize);
              if (live) {
                setMatches((old) => ({ ...old, items: [...old.items, ...batch] }));
                setExtra(start);
              }
            } catch {
              if (live) setFailure(true);
            } finally {
              if (live) setMore(false);
            }
          });
        } catch {
          failed();
        }
      },
      query ? 110 : 0,
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [locale, query, filters, limit]);
  return {
    facets,
    status,
    ...matches,
    more,
    extra,
    failure,
    loadMore: () => {
      if (status === 'ready' && !more) void next?.(matches.items.length);
    },
  };
}
