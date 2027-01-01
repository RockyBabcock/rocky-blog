import { Icon } from '@components/ui/icon';
import { useIsMounted } from '@hooks/useIsMounted';
import { useTranslation } from '@hooks/useTranslation';
import { getRelativeTimeToken, isEntryCompleted } from '@lib/reading-history';
import { enrichSavedArticles } from '@lib/saved-articles';
import { computeSeriesProgress, type SeriesRouteItem } from '@lib/series-progress';
import { showToast } from '@lib/toast';
import { useStore } from '@nanostores/react';
import { $isReadingOpen } from '@store/modal';
import { $readingHistory, clearAllReadingHistory, initReadingHistory, removeReadingItem } from '@store/reading-history';
import { $savedArticles, initSavedArticles, removeSavedArticleItem } from '@store/saved-articles';
import { useEffect, useMemo, useRef, useState } from 'react';
import { localizedPath } from '@/i18n';
import ReadingLandscape from './ReadingLandscape';

export interface RailSeriesInfo {
  slug: string;
  title: string;
  href: string;
  items: SeriesRouteItem[];
}

interface RightRailWidgetsProps {
  locale: string;
  seriesList: RailSeriesInfo[];
}

export default function RightRailWidgets({ locale, seriesList }: RightRailWidgetsProps) {
  const { t } = useTranslation(locale);
  const isMounted = useIsMounted();
  const [showHistory, setShowHistory] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const readingOpen = useStore($isReadingOpen);
  const history = useStore($readingHistory);
  useEffect(() => {
    if (!readingOpen) setConfirmClear(false);
  }, [readingOpen]);
  const savedArticles = useStore($savedArticles);
  const [activeSeriesSlug, setActiveSeriesSlug] = useState(seriesList[0]?.slug ?? '');

  useEffect(() => {
    initReadingHistory();
    initSavedArticles();
  }, []);

  const localHistory = isMounted ? history.filter((item) => /^\/[^/\\]/.test(item.url)) : [];
  const visibleHistory = localHistory.slice(0, showHistory ? localHistory.length : 3);
  const lead = localHistory.find((item) => !isEntryCompleted(item) && item.scrollY > 40) ?? localHistory[0];
  const resume = useRef<HTMLAnchorElement>(null);
  function focusAfterRemoval(button: HTMLButtonElement) {
    const row = button.closest('li');
    const next = row?.nextElementSibling ?? row?.previousElementSibling;
    const target = next?.querySelector('button') ?? row?.closest('section')?.querySelector('h3 a') ?? resume.current;
    if (target instanceof HTMLElement) target.focus();
  }
  const readingHref = (item: (typeof history)[number]) =>
    !isEntryCompleted(item) && item.scrollY > 40 ? `${item.url}?resume=1` : item.url;
  const action = (item: (typeof history)[number]) =>
    isEntryCompleted(item) ? t('shelf.readAgain') : item.scrollY > 40 ? t('history.continueReading') : t('series.startReading');
  const enrichedSaved = useMemo(
    () => (isMounted ? enrichSavedArticles(savedArticles, history) : []),
    [savedArticles, history, isMounted],
  );
  const recentSaved = enrichedSaved.filter((item) => /^\/[^/\\]/.test(item.url)).slice(0, 2);

  const activeSeries = useMemo(
    () => seriesList.find((s) => s.slug === activeSeriesSlug) ?? seriesList[0] ?? null,
    [seriesList, activeSeriesSlug],
  );
  const seriesSummary = useMemo(
    () => (activeSeries ? computeSeriesProgress(activeSeries.items, isMounted ? history : []) : null),
    [activeSeries, history, isMounted],
  );

  const shelfHref = localizedPath('/shelf', locale);

  const handleClearAll = async () => {
    setConfirmClear(false);
    resume.current?.focus();
    clearAllReadingHistory();
    await showToast('success', t('history.cleared'));
  };

  return (
    <div className="rail-panel">
      <a className="reading-lead" ref={resume} href={lead ? readingHref(lead) : `${localizedPath('/', locale)}#home-content`}>
        <ReadingLandscape progress={lead?.progress} />
        <span className="reading-call">
          {lead && <strong>{lead.title}</strong>}
          <span>
            {lead ? action(lead) : t('home.railStartExplore')} <span className="journal-arrow" aria-hidden="true" />
          </span>
          {lead && (
            <b>
              {lead.progress}
              <small>%</small>
            </b>
          )}
        </span>
      </a>
      <section className="rail-section" aria-label={t('shelf.railTitle')} data-rail-reading-shelf>
        <div className="rail-card-title">
          <h3>
            <a href={shelfHref} title={t('shelf.railOpenShelf')}>
              <Icon icon="ri:bookmark-3-line" aria-hidden="true" />
              {t('shelf.railTitle')} {enrichedSaved.length > 0 && <small>{enrichedSaved.length}</small>}{' '}
              <span className="journal-arrow" aria-hidden="true" />
            </a>
          </h3>
          <a href={`${shelfHref}#passages`}>
            {t('folds.collection')} <span className="journal-arrow" aria-hidden="true" />
          </a>
        </div>
        {recentSaved.length > 0 ? (
          <ul>
            {recentSaved.map((item) => (
              <li key={`${item.locale}:${item.slug}`}>
                <a href={item.status === 'in-progress' && item.scrollY > 40 ? `${item.url}?resume=1` : item.url}>
                  <strong>{item.title}</strong>
                  <small>
                    {item.status === 'completed'
                      ? t('shelf.filterCompleted')
                      : item.status === 'in-progress'
                        ? t('history.progress', { percent: item.progress })
                        : t('shelf.filterToRead')}
                  </small>
                </a>
                <button
                  type="button"
                  onClick={(event) => {
                    focusAfterRemoval(event.currentTarget);
                    removeSavedArticleItem(item.slug, item.locale);
                  }}
                  aria-label={`${t('shelf.remove')} · ${item.title}`}
                >
                  <Icon icon="ri:bookmark-fill" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t('shelf.railEmpty')}</p>
        )}
      </section>

      <section className="rail-section" aria-label={t('history.title')} data-rail-reading-history>
        <div className="rail-card-title">
          <h3>
            <Icon icon="ri:history-line" aria-hidden="true" />
            {t('history.title')}
          </h3>
          {visibleHistory.length > 0 && (
            <button
              type="button"
              data-clear-history
              aria-expanded={confirmClear}
              onClick={() => setConfirmClear(!confirmClear)}
            >
              {confirmClear ? t('shelf.clearCancel') : t('history.clearAll')}
            </button>
          )}
        </div>
        {confirmClear && visibleHistory.length > 0 && (
          <button type="button" className="confirm-history" onClick={() => void handleClearAll()}>
            {t('shelf.clearConfirmAction')} · {t('history.title')}
          </button>
        )}
        {visibleHistory.length > 0 ? (
          <ul>
            {visibleHistory.map((item) => {
              const token = getRelativeTimeToken(item.lastReadAt);
              const time = token.count !== undefined ? t(token.key, { count: token.count }) : t(token.key);
              return (
                <li key={item.slug}>
                  <a href={readingHref(item)}>
                    <strong>{item.title}</strong>
                    <small>
                      <span>
                        {isEntryCompleted(item) ? t('history.completed') : t('history.progress', { percent: item.progress })} ·{' '}
                        {time}
                      </span>
                      <span>
                        {action(item)} <span className="journal-arrow" aria-hidden="true" />
                      </span>
                    </small>
                    <i aria-hidden="true" style={{ width: `${item.progress}%` }} />
                  </a>
                  <button
                    type="button"
                    onClick={(event) => {
                      setConfirmClear(false);
                      focusAfterRemoval(event.currentTarget);
                      removeReadingItem(item.slug);
                    }}
                    aria-label={`${t('history.removeItem')} · ${item.title}`}
                  >
                    <Icon icon="ri:close-line" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p>{t('home.railHistoryEmptyHint')}</p>
        )}
        {localHistory.length > 3 && (
          <button
            type="button"
            className="history-more"
            aria-expanded={showHistory}
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? t('common.collapse') : `${t('series.viewAll')} (${localHistory.length})`}
            <span aria-hidden="true">{showHistory ? '−' : '+'}</span>
          </button>
        )}
      </section>

      {activeSeries && seriesSummary && (
        <section className="rail-section rail-series" aria-label={t('series.progressTitle')}>
          <div className="rail-card-title">
            <h3>
              <Icon icon="ri:book-2-line" aria-hidden="true" />
              {activeSeries.title}
            </h3>
            <span>{seriesSummary.percent}%</span>
          </div>
          {seriesList.length > 1 && (
            <fieldset className="rail-series-options" aria-label={t('home.seriesSection')}>
              {seriesList.map((series) => (
                <button
                  key={series.slug}
                  type="button"
                  aria-pressed={series.slug === activeSeries.slug}
                  onClick={() => setActiveSeriesSlug(series.slug)}
                >
                  {series.title}
                </button>
              ))}
            </fieldset>
          )}
          <div className="rail-route" aria-hidden="true">
            <i style={{ width: `${seriesSummary.percent}%` }} />
          </div>
          <div className="rail-issue">
            <span>{t('series.completedCount', { read: seriesSummary.completedCount, total: seriesSummary.total })}</span>
            <a href={seriesSummary.recommendedItem?.href ?? activeSeries.href}>
              {seriesSummary.hasStarted ? t('series.continueReading') : t('series.startReading')}{' '}
              <span className="journal-arrow" aria-hidden="true" />
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
