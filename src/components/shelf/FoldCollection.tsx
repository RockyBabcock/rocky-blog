import { useTranslation } from '@hooks/useTranslation';
import type { ReadingPlate } from '@lib/content/reading-plate';
import { foldStorageKey, readFoldIds } from '@lib/folds';
import type { FoldReference } from '@lib/markdown/fold-index';
import { useEffect, useRef, useState } from 'react';
import { getLocaleLabel } from '@/i18n';
import './fold-collection.css';

export type CatalogItem = ReadingPlate & { sections: Record<string, string>; folds: FoldReference[] };

function markedPages(catalog: CatalogItem[]) {
  try {
    return catalog.flatMap((item) => {
      if (item.protected || !item.folds.length) return [];
      const ids = readFoldIds(localStorage.getItem(foldStorageKey(item.locale, item.slug)));
      if (!ids.size) return [];
      const lines = item.folds.filter(([id]) => ids.has(id));
      return lines.length ? [{ item, lines }] : [];
    });
  } catch {
    return [];
  }
}

export default function FoldCollection({ catalog, locale }: { catalog: CatalogItem[]; locale: string }) {
  const { t } = useTranslation(locale);
  const root = useRef<HTMLElement>(null);
  const [pages, setPages] = useState(() => markedPages(catalog));
  const [expanded, setExpanded] = useState<boolean>();
  const [query, setQuery] = useState('');
  const count = pages.reduce((n, page) => n + page.lines.length, 0);
  // Keep the continuation spread in reach for readers with a large collection.
  const open = expanded ?? (count > 0 && count <= 3);
  const needle = count > 3 && query.trim().toLocaleLowerCase(locale);
  const filtered = !needle
    ? pages
    : pages.flatMap(({ item, lines }) => {
        if (item.title.toLocaleLowerCase(locale).includes(needle)) return [{ item, lines }];
        const matches = lines.filter(([, section, opening]) =>
          [item.sections[section], opening].some((value) => value?.toLocaleLowerCase(locale).includes(needle)),
        );
        return matches.length ? [{ item, lines: matches }] : [];
      });

  useEffect(() => {
    const update = () => setPages(markedPages(catalog));
    const sync = (e: StorageEvent) => {
      if (!e.key || e.key.startsWith(foldStorageKey(locale, ''))) update();
    };
    window.addEventListener('pageshow', update);
    window.addEventListener('storage', sync);
    // Astro can restore the hash before this client-only content mounts.
    const reveal = () => {
      if (location.hash !== '#passages') return;
      setExpanded(true);
      root.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
      root.current?.querySelector('button')?.focus({ preventScroll: true });
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => {
      window.removeEventListener('hashchange', reveal);
      window.removeEventListener('pageshow', update);
      window.removeEventListener('storage', sync);
    };
  }, [catalog, locale]);

  return (
    <section id="passages" ref={root} aria-labelledby="passages-title">
      <h2>
        <button type="button" onClick={() => setExpanded(!open)} aria-expanded={open} aria-controls="passages-list">
          <svg aria-hidden="true" width="36" height="38" viewBox="0 0 36 38" fill="none" stroke="currentColor">
            <path d="M8 6H3v29h24v-3M8 2h16l8 8v21H8z" />
            <path d="M24 2v8h8" fill="currentColor" />
            <path d="M12 23h16m-12 0a4 4 0 1 1 8 0m-10 3h12" />
          </svg>
          <span id="passages-title">{t('folds.collection')}</span>
          <small>{count ? t('folds.count', { count }) : t('folds.how')}</small>
          <span className="crease-toggle" aria-hidden="true" />
        </button>
      </h2>
      <div id="passages-list" hidden={!open}>
        {!count && <p>{t('folds.guide')}</p>}
        {count > 3 && (
          <input
            type="search"
            aria-label={t('folds.search')}
            placeholder={t('folds.search')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        )}
        {!!count && !filtered.length && <p role="status">{t('folds.noMatch')}</p>}
        {open &&
          filtered.map(({ item, lines }) => (
            <div className="crease-sheet" key={item.slug}>
              <div className="crease-source">
                <img src={item.thumb} decoding="async" alt="" width="160" height="108" loading="lazy" />
                <div>
                  <small>
                    {item.category} · {item.publishedAt}
                    {item.original !== locale && ` · ${getLocaleLabel(item.original)}`}
                  </small>
                  <h3>
                    <a href={item.url} lang={item.original}>
                      {item.title}
                    </a>
                  </h3>
                </div>
              </div>
              <ol>
                {lines.map(([id, section, opening]) => (
                  <li key={id}>
                    <a href={`${item.url}#${id}`} lang={item.original}>
                      <span>
                        {section && item.sections[section] && <small>{item.sections[section]}</small>}
                        {opening}
                      </span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          ))}
      </div>
    </section>
  );
}
