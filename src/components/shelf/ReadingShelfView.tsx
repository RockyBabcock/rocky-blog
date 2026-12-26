import { Icon } from '@components/ui/icon';
import { useIsMounted } from '@hooks/useIsMounted';
import { useTranslation } from '@hooks/useTranslation';
import { isShortRead } from '@lib/collection-controls';
import { formatLocalizedDate } from '@lib/date';
import { isEntryCompleted } from '@lib/reading-history';
import {
  countShelfStatuses,
  enrichSavedArticles,
  filterAndSortSavedArticles,
  type ShelfFilterStatus,
  type ShelfSortOrder,
} from '@lib/saved-articles';
import { showToast } from '@lib/toast';
import { useStore } from '@nanostores/react';
import { $readingHistory, initReadingHistory } from '@store/reading-history';
import {
  $savedArticles,
  $savedArticlesHydrated,
  $savedArticlesStorageAvailable,
  clearAllSavedArticles,
  initSavedArticles,
  removeSavedArticleItem,
} from '@store/saved-articles';
import { useEffect, useMemo, useState } from 'react';
import { getLocaleLabel, localizedPath } from '@/i18n';
import FoldCollection, { type CatalogItem } from './FoldCollection';
import ReadingFolio, { type FolioItem } from './ReadingFolio';
import './reading-shelf.css';

const tabs = ['all', 'to-read', 'in-progress', 'completed'] as const;
const initial = {
  status: 'all' as ShelfFilterStatus,
  query: '',
  sort: 'saved-desc' as ShelfSortOrder,
  layout: 'grid' as 'grid' | 'list',
  quick: false,
};
// Retain filters for this history entry only. Search text stays out of the URL and local storage.
let returnView: { page: string; filters: typeof initial } | undefined;
const pageKey = () => `${window.location.pathname}@${window.history.state?.index}`;

export default function ReadingShelfView({ locale, catalog }: { locale: string; catalog: CatalogItem[] }) {
  const { t } = useTranslation(locale);
  const mounted = useIsMounted();
  const saved = useStore($savedArticles);
  const loaded = useStore($savedArticlesHydrated);
  const available = useStore($savedArticlesStorageAvailable);
  const entries = useStore($readingHistory);
  const ready = mounted && loaded;
  const [filters, setFilters] = useState(initial);
  const { status, query, sort, layout, quick } = filters;
  const [confirming, setConfirming] = useState(false);
  const [sampling, setSampling] = useState(false);
  const update = (patch: Partial<typeof initial>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    setConfirming(false);
    returnView = { page: pageKey(), filters: next };
  };
  useEffect(() => {
    if (returnView?.page === pageKey()) setFilters(returnView.filters);
    initSavedArticles();
    initReadingHistory();
  }, []);
  const lookup = useMemo(() => new Map(catalog.map((item) => [item.slug, item])), [catalog]);
  const all = useMemo(
    () =>
      enrichSavedArticles(
        saved.map((item) => {
          const plate = lookup.get(item.slug);
          return {
            ...item,
            category: plate?.category ?? item.category,
            description: item.locale === locale ? (plate?.description ?? item.description) : item.description,
            title: plate && item.locale === locale ? plate.title : item.title,
            publishedAt: plate?.publishedAt ?? item.publishedAt,
            readingTime: plate?.readingTime ?? item.readingTime,
          };
        }),
        entries,
      ),
    [saved, lookup, locale, entries],
  );
  const counts = countShelfStatuses(all);
  const visible = filterAndSortSavedArticles(all, { status, query, sort, locale }).filter(
    (item) => !quick || isShortRead(lookup.get(item.slug)?.minutes),
  );
  const labels = {
    all: t('shelf.filterAll'),
    'to-read': t('shelf.filterToRead'),
    'in-progress': t('shelf.filterInProgress'),
    completed: t('shelf.filterCompleted'),
  };
  const ongoing: FolioItem[] = [];
  for (const entry of entries) {
    if (entry.locale !== locale || entry.scrollY <= 40 || isEntryCompleted(entry)) continue;
    const item = lookup.get(entry.slug);
    if (!item || item.protected) continue;
    ongoing.push({
      ...item,
      section: entry.anchor && Object.hasOwn(item.sections, entry.anchor.id) ? item.sections[entry.anchor.id] : undefined,
    });
    if (ongoing.length === 3) break;
  }
  const waiting = all
    .flatMap((entry) => {
      const item = lookup.get(entry.slug);
      return entry.locale === locale && entry.status === 'to-read' && item && !item.protected ? [item] : [];
    })
    .slice(0, 3);
  // Keep the sample strip in place when a first-time visitor saves a story.
  useEffect(() => {
    if (ready && !ongoing.length && !waiting.length) setSampling(true);
  }, [ready, ongoing.length, waiting.length]);
  const kind = ongoing.length ? 'resume' : !sampling && waiting.length ? 'waiting' : 'sample';
  const plates = ongoing.length
    ? ongoing
    : !sampling && waiting.length
      ? waiting
      : catalog.filter((item) => !item.protected).slice(0, 3);
  const reset = () => update({ status: 'all', query: '', quick: false });
  return (
    <div data-reading-shelf className="reading-collection">
      <header className="collection-heading">
        <div>
          <small>{t('shelf.kicker')}</small>
          <h1>{t('shelf.title')}</h1>
        </div>
        <p>{t('shelf.subtitle')}</p>
        {ready && <b>{t('shelf.countLabel', { count: counts.all })}</b>}
      </header>
      {ready && !available && <p role="alert">{t('bookmark.storageUnavailable')}</p>}
      {!ready ? (
        <div className="collection-loading" role="status" aria-busy="true">
          {t('shelf.loading')}
        </div>
      ) : (
        <>
          {available && <FoldCollection locale={locale} catalog={catalog} />}
          <ReadingFolio key={kind} locale={locale} items={plates} kind={kind} />
          {counts.all === 0 ? (
            <section className="shelf-message" data-shelf-empty>
              <h2>{t('shelf.emptyTitle')}</h2>
              <p>{t('shelf.emptyHint')}</p>
              <a href={`${localizedPath('/', locale)}#home-content`}>{t('shelf.emptyExploreLatest')} ↗</a>
              <a href={localizedPath('/archives', locale)}>{t('shelf.emptyBrowseArchives')} ↗</a>
            </section>
          ) : (
            <>
              <div className="collection-tools">
                <fieldset className="collection-tabs" aria-label={t('shelf.title')}>
                  {tabs.map((tab) => (
                    <button
                      type="button"
                      key={tab}
                      data-shelf-tab={tab}
                      aria-pressed={status === tab}
                      onClick={() => update({ status: tab })}
                    >
                      {labels[tab]} <small>{counts[tab]}</small>
                    </button>
                  ))}
                </fieldset>
                <div className="collection-controls">
                  <div className="collection-query">
                    <Icon icon="ri:search-line" aria-hidden="true" />
                    <input
                      type="search"
                      value={query}
                      data-shelf-search
                      placeholder={t('shelf.searchPlaceholder')}
                      aria-label={t('shelf.searchPlaceholder')}
                      onChange={(e) => update({ query: e.target.value })}
                    />
                  </div>
                  <button type="button" data-shelf-quick aria-pressed={quick} onClick={() => update({ quick: !quick })}>
                    <Icon icon="ri:time-line" aria-hidden="true" />
                    {t('folio.brief')}
                    {quick && ' ✓'}
                  </button>
                  <select
                    value={sort}
                    data-shelf-sort
                    aria-label={t('folio.sort')}
                    onChange={(e) => update({ sort: e.target.value as ShelfSortOrder })}
                  >
                    <option value="saved-desc">{t('shelf.sortNewest')}</option>
                    <option value="saved-asc">{t('shelf.sortOldest')}</option>
                    <option value="read-desc">{t('folio.newestRead')}</option>
                    <option value="title-asc">{t('shelf.sortTitle')}</option>
                  </select>
                  <div className="collection-layout">
                    {(['grid', 'list'] as const).map((mode) => (
                      <button
                        type="button"
                        data-shelf-layout={mode}
                        key={mode}
                        aria-label={mode === 'grid' ? t('shelf.layoutGrid') : t('shelf.layoutList')}
                        aria-pressed={layout === mode}
                        onClick={() => update({ layout: mode })}
                      >
                        <Icon icon={mode === 'grid' ? 'ri:layout-grid-line' : 'ri:list-check-2'} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {!visible.length && (
                <div data-shelf-no-matches className="shelf-message" role="status">
                  <p>{query.trim() ? t('shelf.noSearchResults') : t('shelf.noFilterMatches')}</p>
                  <button type="button" onClick={reset}>
                    {t('shelf.resetFilters')}
                  </button>
                </div>
              )}
              <ul data-shelf-list data-layout={layout}>
                {visible.map((item, i) => {
                  const plate = lookup.get(item.slug);
                  const started = item.status === 'in-progress' && item.scrollY > 40;
                  const url = item.url + (started ? '?resume=1' : '');
                  const label = started
                    ? t('shelf.continueReading')
                    : item.status === 'completed'
                      ? t('shelf.readAgain')
                      : t('shelf.openArticle');
                  return (
                    <li data-shelf-card key={`${item.locale}:${item.slug}`}>
                      <figure>
                        <a
                          href={url}
                          data-photo-key={item.slug}
                          tabIndex={-1}
                          aria-label={`${String(i + 1).padStart(2, '0')} ${item.title}`}
                        >
                          {plate ? (
                            <img src={plate.cover} alt="" width="800" height="500" decoding="async" loading="lazy" />
                          ) : (
                            <Icon icon="ri:book-mark-line" aria-hidden="true" />
                          )}
                          <b>{String(i + 1).padStart(2, '0')}</b>
                        </a>
                        {plate?.photographer && (
                          <figcaption>
                            <a href={plate.source} target="_blank" rel="noopener noreferrer">
                              © {plate.photographer} ↗
                            </a>
                          </figcaption>
                        )}
                      </figure>
                      <div className="collection-copy">
                        <div className="collection-meta">
                          <span>{item.category}</span>
                          <span>{item.readingTime}</span>
                          {item.locale !== locale && <span>{t('folio.edition', { name: getLocaleLabel(item.locale) })}</span>}
                          {item.publishedAt && <span>{item.publishedAt}</span>}
                        </div>
                        <h2>
                          <a href={url}>{item.title}</a>
                        </h2>
                        {item.description && <p>{item.description}</p>}
                        <div className="collection-status">
                          <span>
                            {item.status === 'in-progress'
                              ? t('series.statusInProgress', { percent: item.progress })
                              : labels[item.status]}
                          </span>
                          <span>{t('shelf.savedOn', { date: formatLocalizedDate(new Date(item.savedAt), locale) })}</span>
                        </div>
                        <div className="collection-rule">
                          <i style={{ width: `${item.progress}%` }} />
                        </div>
                        <div className="collection-actions">
                          <a href={url}>{label} ↗</a>
                          <button
                            type="button"
                            data-shelf-remove
                            aria-label={`${t('shelf.remove')} · ${item.title}`}
                            onClick={() => {
                              removeSavedArticleItem(item.slug, item.locale);
                              void showToast('success', t('bookmark.toastRemoved'));
                            }}
                          >
                            <Icon icon="ri:bookmark-fill" aria-hidden="true" />
                            {t('shelf.remove')}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="collection-bottom">
                <a href={localizedPath('/archives', locale)}>{t('shelf.emptyBrowseArchives')} ↗</a>
                {!confirming ? (
                  <button type="button" data-shelf-clear-trigger onClick={() => setConfirming(true)}>
                    {t('shelf.clearAll')}
                  </button>
                ) : (
                  <fieldset aria-label={t('shelf.clearConfirmTitle')}>
                    <span>{t('shelf.clearConfirmTitle')}</span>
                    <button type="button" onClick={() => setConfirming(false)}>
                      {t('shelf.clearCancel')}
                    </button>
                    <button
                      type="button"
                      data-shelf-clear-confirm
                      onClick={() => {
                        clearAllSavedArticles();
                        reset();
                        void showToast('success', t('shelf.cleared'));
                      }}
                    >
                      {t('shelf.clearConfirmAction')}
                    </button>
                  </fieldset>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
