import { LazyMotionProvider } from '@components/common/LazyMotionProvider';
import { Dialog, DialogPortal } from '@components/ui/dialog';
import { Icon } from '@components/ui/icon';
import { animation } from '@constants/design-tokens';
import { useMediaQuery } from '@hooks/useMediaQuery';
import { useMotionLevel } from '@hooks/useMotionLevel';
import { usePagefind } from '@hooks/usePagefind';
import { useTranslation } from '@hooks/useTranslation';
import { nextActiveIndex } from '@lib/commands';
import { batchSize, type SearchResult } from '@lib/pagefind';
import { isEntryCompleted } from '@lib/reading-history';
import { countActiveFilters, type SearchFiltersState, sortFacetEntries } from '@lib/search-helpers';
import { rememberSearch } from '@lib/search-position';
import { useStore } from '@nanostores/react';
import { $isAnyModalOpen, $isSearchOpen, $searchRequest, closeModal, openModal } from '@store/modal';
import { $readingHistory, initReadingHistory } from '@store/reading-history';
import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { getLocaleLabel, localeList, localizedPath } from '@/i18n';
import { Excerpt, ResultDetails, SearchPreview } from './SearchPreview';
import './search-dialog.css';

const emptyFilters: SearchFiltersState = { category: null, tag: null, language: null };

export default function SearchDialogContent() {
  const reduced = useMotionLevel() === 'reduced';
  const open = useStore($isSearchOpen);
  return (
    <LazyMotionProvider>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!value) closeModal();
        }}
      >
        <DialogPortal forceMount>
          <AnimatePresence>
            {open && (
              <m.div
                className="finder-backdrop"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.16 }}
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeModal();
                }}
              >
                <Finder />
              </m.div>
            )}
          </AnimatePresence>
        </DialogPortal>
      </Dialog>
    </LazyMotionProvider>
  );
}

function Finder() {
  const [request] = useState(() => $searchRequest.get());
  const position = request?.position;
  const { locale, t } = useTranslation();
  const level = useMotionLevel();
  const narrow = useMediaQuery('(max-width: 760px)');
  const entries = useStore($readingHistory);
  const [query, setQuery] = useState(request?.query ?? '');
  const [filters, setFilters] = useState(position?.filters ?? { ...emptyFilters, quick: request?.quick });
  const [openFilters, setOpenFilters] = useState(position?.openFilters ?? false);
  const [active, setActive] = useState(position?.active ?? 0);
  const [limit, setLimit] = useState(position?.limit ?? batchSize);
  const [announcement, announce] = useState('');
  const [expanded, setExpanded] = useState(position?.expanded ?? false);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLElement>(null);
  const restore = useRef(position);
  const edition = filters.language ?? locale;
  const term = query.trim();
  const { items, total, facets, status, loadMore, more, extra, failure } = usePagefind(edition, term, filters, limit);
  const filterCount = countActiveFilters(filters);
  const browsing = !term && !filters.category && !filters.tag && !filters.quick;
  const index = Math.min(active, items.length - 1);
  const current = status === 'error' ? undefined : items[index];
  const pending = status === 'loading';
  const facetOptions = (key: 'category' | 'tag') => sortFacetEntries(facets[key], Infinity);

  useEffect(() => {
    const trigger = document.activeElement;
    initReadingHistory();
    input.current?.focus({ preventScroll: true });
    return () => {
      if (trigger instanceof HTMLElement && trigger.isConnected && !$isAnyModalOpen.get())
        trigger.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (status !== 'ready' || !list.current) return;
    if (restore.current) {
      list.current.scrollTop = restore.current.scroll;
      if (preview.current) preview.current.scrollTop = restore.current.previewScroll;
      restore.current = undefined;
    } else if (extra) {
      list.current.querySelector<HTMLElement>(`[data-result-index="${extra}"]`)?.focus();
    } else list.current.scrollTop = 0;
  }, [status, extra]);

  // Mobile keyboards can shrink the visual viewport without changing 100dvh.
  useEffect(() => {
    const viewport = window.visualViewport;
    const panel = input.current?.closest<HTMLElement>('.finder');
    if (!narrow || !viewport || !panel) return;
    const resize = () => panel.style.setProperty('--finder-height', `${viewport.height}px`);
    resize();
    viewport.addEventListener('resize', resize);
    return () => {
      viewport.removeEventListener('resize', resize);
      panel.style.removeProperty('--finder-height');
    };
  }, [narrow]);

  function resetSelection() {
    restore.current = undefined;
    setActive(0);
    setExpanded(false);
    setLimit(batchSize);
  }
  function changeQuery(value: string) {
    if (value.trim() !== term) resetSelection();
    setQuery(value);
  }
  function refine(next: SearchFiltersState) {
    resetSelection();
    setFilters(next);
  }
  function chooseTag(tag: string) {
    refine({ ...filters, tag: tag === filters.tag ? null : tag });
    input.current?.focus({ preventScroll: true });
  }
  function clear() {
    changeQuery('');
    refine(emptyFilters);
    input.current?.focus();
  }
  function entryFor(item: SearchResult) {
    return entries.find((e) => e.locale === item.meta.locale && e.url.replace(/\/$/, '') === item.url.replace(/\/$/, ''));
  }
  function remember(event: React.MouseEvent) {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (!link || link.target || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
    if (link.origin === location.origin) {
      rememberSearch(
        {
          query,
          filters,
          limit: items.length || batchSize,
          active: Number(link.dataset.resultIndex ?? index),
          scroll: list.current?.scrollTop ?? 0,
          expanded,
          openFilters,
          previewScroll: preview.current?.scrollTop ?? 0,
        },
        link,
      );
    }
    closeModal();
  }
  function keyDown(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Tab') {
      const controls = Array.from(
        event.currentTarget.querySelectorAll<HTMLElement>('a[href],button,input,select,[tabindex]'),
      ).filter((el) => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') && el.getClientRects().length);
      const first = controls[0],
        last = controls.at(-1);
      if (first && last && document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
      return;
    }
    if (pending || !current || event.target !== input.current) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = nextActiveIndex(index, event.key === 'ArrowDown' ? 1 : -1, items.length);
      setActive(next);
      announce(items[next].meta.title);
      setExpanded(false);
      list.current?.querySelector(`[data-result-index="${next}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      list.current?.querySelector<HTMLAnchorElement>(`[data-result-index="${index}"]`)?.click();
    }
  }
  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label={t('search.dialogTitle')}
      onKeyDown={keyDown}
      onClickCapture={remember}
      data-search-dialog
      className="finder"
      initial={level === 'lively' ? { y: 14, opacity: 0 } : false}
      animate={{ y: 0, opacity: 1 }}
      transition={level === 'lively' ? animation.spring.popover : { duration: 0 }}
    >
      <div className="finder-input">
        <Icon icon="ri:search-line" className="size-5" aria-hidden="true" />
        <input
          ref={input}
          type="search"
          autoComplete="off"
          spellCheck={false}
          aria-controls="search-results"
          data-search-input
          value={query}
          onChange={(e) => changeQuery(e.target.value)}
          placeholder={t('search.placeholder')}
          aria-label={t('search.label')}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              changeQuery('');
              input.current?.focus();
            }}
            aria-label={t('search.clear')}
          >
            <Icon icon="ri:close-circle-line" className="size-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          data-search-filter-toggle
          aria-expanded={openFilters}
          onClick={() => setOpenFilters(!openFilters)}
          aria-label={t('search.filters')}
        >
          <Icon icon="ri:filter-3-line" className="size-4" aria-hidden="true" />
          <span>{t('search.filters')}</span>
          {filterCount > 0 && <b>{filterCount}</b>}
        </button>
        <button type="button" className="finder-close" aria-label={t('search.dialogClose')} onClick={closeModal}>
          <Icon icon="ri:close-line" className="size-5" aria-hidden="true" />
        </button>
      </div>
      {openFilters && (
        <div className="finder-filters">
          <label>
            {t('search.edition')}
            <select
              value={edition}
              data-search-facet="language"
              onChange={(e) =>
                refine({ ...emptyFilters, quick: filters.quick, language: e.target.value === locale ? null : e.target.value })
              }
            >
              {localeList.map((code) => (
                <option key={code} value={code}>
                  {getLocaleLabel(code)}
                </option>
              ))}
            </select>
          </label>
          {(['category', 'tag'] as const).map((key) => (
            <label key={key}>
              {key === 'category' ? t('search.filterCategory') : t('search.filterTag')}
              <select
                data-search-facet={key}
                value={filters[key] ?? ''}
                onChange={(e) => refine({ ...filters, [key]: e.target.value || null })}
              >
                <option value="">{t('search.all')}</option>
                {facetOptions(key).map(([name, count]) => (
                  <option key={name} value={name}>
                    {name} · {count}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
      <div className="finder-bar">
        <output data-search-count>
          {pending && items.length > 0 && t('common.loading')}
          {status === 'ready' && (browsing ? t('search.latest') : t('search.resultCount', { count: total }))}
        </output>
        <button
          className="finder-short"
          type="button"
          aria-pressed={!!filters.quick}
          data-search-quick
          onClick={() => refine({ ...filters, quick: !filters.quick })}
        >
          <Icon icon={filters.quick ? 'ri:check-line' : 'ri:time-line'} className="size-4" aria-hidden="true" />
          {t('browse.quick')}
        </button>
        {filters.category || filters.language || filters.tag ? (
          <div className="finder-refine">
            <span>
              {[filters.language && getLocaleLabel(edition), filters.category, filters.tag && `#${filters.tag}`]
                .filter(Boolean)
                .join(' · ')}
            </span>
            <button type="button" data-search-clear-filters onClick={() => refine(emptyFilters)}>
              {t('search.clearFilters')}
            </button>
          </div>
        ) : (
          <div className="finder-quick">
            {facetOptions('tag')
              .slice(0, 4)
              .map(([tag]) => (
                <button type="button" key={tag} onClick={() => refine({ ...filters, tag })}>
                  #{tag}
                </button>
              ))}
          </div>
        )}
      </div>
      <output className="sr-only">{announcement}</output>
      <div className="finder-spread" aria-busy={pending} inert={pending && items.length > 0}>
        <div ref={list} className="finder-list">
          <ol id="search-results" aria-label={t('search.dialogTitle')}>
            {status !== 'error' &&
              items.map((item, i) => {
                const selected = i === index;
                const entry = entryFor(item);
                return (
                  <li
                    key={item.url}
                    className="finder-row"
                    data-selected={selected}
                    onPointerMove={(e) => {
                      if (
                        !narrow &&
                        e.pointerType === 'mouse' &&
                        !selected &&
                        !e.buttons &&
                        !e.currentTarget.closest('.finder')?.querySelector('.finder-preview:focus-within')
                      )
                        setActive(i);
                    }}
                  >
                    <a
                      href={item.url}
                      data-result-index={i}
                      data-search-result
                      aria-current={selected ? 'true' : undefined}
                      id={`search-result-${i}`}
                      onFocus={() => {
                        if (!narrow) setActive(i);
                      }}
                    >
                      <span className="finder-serial" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <ResultDetails item={item} />
                        <strong>{item.meta.title || item.url}</strong>
                        {term && (
                          <p>
                            <Excerpt text={item.excerpt} />
                          </p>
                        )}
                        {entry && (entry.scrollY > 40 || isEntryCompleted(entry)) && (
                          <small>
                            {isEntryCompleted(entry)
                              ? t('history.completed')
                              : t('history.progress', { percent: entry.progress })}
                          </small>
                        )}
                      </div>
                    </a>
                    {narrow && (
                      <div className="finder-control">
                        <button
                          type="button"
                          className="finder-toggle"
                          aria-expanded={selected && expanded}
                          aria-label={`${t('search.preview')} · ${item.meta.title}`}
                          onClick={() => {
                            setActive(i);
                            setExpanded(!selected || !expanded);
                          }}
                        >
                          <span>{t('search.preview')}</span>
                          <span aria-hidden="true">＋</span>
                        </button>
                      </div>
                    )}
                    {narrow && selected && expanded && (
                      <div className="finder-inline">
                        <SearchPreview item={item} entry={entry} query={term} onTag={chooseTag} selectedTag={filters.tag} />
                      </div>
                    )}
                  </li>
                );
              })}
          </ol>
          {current && items.length < total && (
            <button type="button" className="finder-more" disabled={more} onClick={loadMore} data-search-more>
              {failure ? t('search.retry') : more ? t('common.loading') : t('search.loadMore')} · {items.length} / {total}
            </button>
          )}
        </div>
        {current ? (
          !narrow && (
            <aside ref={preview} className="finder-aside" key={current.url} aria-label={t('search.preview')}>
              <SearchPreview
                item={current}
                entry={entryFor(current)}
                query={term}
                onTag={chooseTag}
                selectedTag={filters.tag}
              />
            </aside>
          )
        ) : (
          <div className="finder-empty">
            <span className="sunrise-mark" aria-hidden="true" />
            {status === 'ready' ? (
              <>
                <strong>{t('search.noResults')}</strong>
                <p>{t('search.noMatchHint')}</p>
                <button type="button" onClick={clear}>
                  {t('browse.resetFilter')}
                </button>
              </>
            ) : (
              <output data-search-loading>{status === 'error' ? t('search.loadError') : t('common.loading')}</output>
            )}
            {status === 'error' && (
              <button type="button" onClick={() => refine({ ...filters })}>
                {t('search.retry')}
              </button>
            )}
            {(status === 'ready' || status === 'error') && (
              <nav className="finder-index" aria-label={t('browse.index')}>
                {(['categories', 'tags', 'archives'] as const).map((key) => (
                  <a href={localizedPath(`/${key}`, locale)} key={key}>
                    {t(`nav.${key}`)} <Icon icon="ri:arrow-right-up-line" aria-hidden="true" className="inline size-3.5" />
                  </a>
                ))}
              </nav>
            )}
          </div>
        )}
      </div>
      <div className="finder-foot">
        <button type="button" onClick={() => openModal('command')}>
          <Icon icon="ri:command-line" className="size-4" aria-hidden="true" />
          {t('search.openCommands')}
        </button>
        <span>
          ↑↓ {t('search.dialogSelect')}　↵ {t('search.dialogOpen')}　Esc {t('search.dialogClose')}
        </span>
      </div>
    </m.div>
  );
}
