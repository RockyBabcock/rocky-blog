import SaveArticleButton from '@components/post/SaveArticleButton';
import { Icon } from '@components/ui/icon';
import { useIsMounted } from '@hooks/useIsMounted';
import { useTranslation } from '@hooks/useTranslation';
import type { ReadingPlate } from '@lib/content/reading-plate';
import { isEntryCompleted } from '@lib/reading-history';
import { useStore } from '@nanostores/react';
import { $readingHistory, initReadingHistory } from '@store/reading-history';
import { useEffect, useRef, useState } from 'react';
import { getLocaleLabel, localizedPath } from '@/i18n';
import './reading-folio.css';

export type FolioItem = ReadingPlate & { reason?: string; section?: string };
type Kind = 'follow' | 'resume' | 'waiting' | 'sample';
const contours = Array.from({ length: 17 }, (_, i) => ({
  offset: i * 5,
  curve: `M-30 120 Q70 ${58 + i * 3} 158 87 T300 ${65 + i * 2} Q344 28 375 78 T533 20`,
}));
const number = (n: number) => String(n).padStart(2, '0');

/** Each spread is a real article. A reader controls every change of plate. */
export default function ReadingFolio({ items, locale, kind }: { items: FolioItem[]; locale: string; kind: Kind }) {
  const { t } = useTranslation(locale);
  const mounted = useIsMounted();
  const entries = useStore($readingHistory);
  const [selected, setSelected] = useState('');
  const [reverse, setReverse] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const over = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const strip = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const historyKey = `folio-${kind}`;
  const stop = () => clearTimeout(over.current);
  useEffect(() => {
    initReadingHistory();
    setSelected(window.history.state?.[historyKey] ?? '');
    return () => clearTimeout(over.current);
  }, [historyKey]);
  const index = Math.max(
    0,
    items.findIndex((item) => item.slug === selected),
  );
  const item = items[index];
  if (!item) return null;
  const record = mounted && entries.find((entry) => entry.slug === item.slug && entry.locale === item.locale);
  const done = record && isEntryCompleted(record);
  const resume = record && !done && record.scrollY > 40;
  const url = item.url + (resume ? '?resume=1' : '');
  const label = resume ? t('shelf.continueReading') : done ? t('shelf.readAgain') : t('shelf.openArticle');
  const select = (i: number, focus = false) => {
    stop();
    const next = (i + items.length) % items.length;
    if (next !== index) {
      setReverse(i < index);
      setSelected(items[next].slug);
      window.history.replaceState({ ...window.history.state, [historyKey]: items[next].slug }, '');
    }
    if (focus) strip.current?.querySelectorAll<HTMLButtonElement>('[data-plate-select]')[next]?.focus({ preventScroll: true });
  };
  const heading = t(`folio.${kind}` as const);
  return (
    <section
      ref={root}
      className="reading-folio"
      aria-label={heading}
      data-folio={kind}
      data-turned={Boolean(selected)}
      data-direction={reverse ? 'prev' : 'next'}
    >
      <header className="folio-head">
        <h2>
          <svg width="28" height="20" viewBox="0 0 28 20" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M1 14h26M5 17h18M7 14a7 7 0 0 1 14 0M14 2v3M4 5l2 2M24 5l-2 2" />
          </svg>
          {heading}
        </h2>
        {kind === 'follow' && <a href={localizedPath('/shelf', locale)}>{t('shelf.title')} ↗</a>}
        <span className="folio-count" aria-hidden="true">
          {number(index + 1)} <i>/</i> {number(items.length)}
        </span>
      </header>
      <div
        className="folio-stage"
        onTouchStart={(e) => {
          const point = e.touches[0];
          touch.current = e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
        }}
        onTouchCancel={() => {
          touch.current = null;
        }}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          if (!start || items.length < 2) return;
          const dx = e.changedTouches[0].clientX - start.x;
          const dy = e.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.6) select(index + (dx < 0 ? 1 : -1));
        }}
      >
        <div className="folio-print">
          <a data-photo-key={item.slug} tabIndex={-1} aria-label={item.title} href={url}>
            {items.map((plate, i) => (
              <img
                key={plate.slug}
                src={plate.cover}
                alt=""
                width="800"
                height="540"
                decoding="async"
                loading="lazy"
                data-current={i === index}
              />
            ))}
          </a>
          {item.photographer && (
            <a className="folio-credit" href={item.source} target="_blank" rel="noopener noreferrer">
              © {item.photographer} ↗
            </a>
          )}
        </div>
        <div className="folio-leaf">
          <svg className="folio-relief" viewBox="0 0 500 190" aria-hidden="true" fill="none" stroke="currentColor">
            <circle cx="400" cy="67" r="28" fill="currentColor" stroke="none" />
            {contours.map(({ offset, curve }) => (
              <path key={offset} transform={`translate(0 ${offset})`} d={curve} />
            ))}
          </svg>
          <div className="folio-caption">
            <span>{item.reason || item.category || t('folio.recent')}</span>
            <SaveArticleButton
              slug={item.slug}
              locale={item.locale}
              uiLocale={locale}
              title={item.title}
              url={item.url}
              category={item.category}
              description={item.description}
              cover={item.cover}
              publishedAt={item.publishedAt}
              readingTime={item.readingTime}
            />
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {item.title}
          </span>
          <div className="folio-type">
            {items.map((plate, i) => (
              <div key={plate.slug} data-current={i === index}>
                <h3>
                  <a href={i === index ? url : plate.url} lang={plate.original}>
                    {plate.title}
                  </a>
                </h3>
                <p lang={plate.original}>{plate.description}</p>
                <div className="folio-meta">
                  <span>{plate.publishedAt}</span>
                  <span>
                    {i === index && resume
                      ? t('folio.remaining', { time: Math.max(1, Math.ceil((plate.minutes * (100 - record.progress)) / 100)) })
                      : plate.readingTime}
                  </span>
                  {plate.original !== locale && <span>{getLocaleLabel(plate.original)}</span>}
                </div>
                {plate.section && <div className="folio-section">{t('folio.section', { name: plate.section })}</div>}
              </div>
            ))}
          </div>
          <div className="folio-foot">
            <a data-folio-open href={url}>
              {label}
              <span aria-hidden="true">↗</span>
            </a>
            {record && record.progress > 0 && (
              <span>
                {done ? '✓ ' : ''}
                {record.progress}%
              </span>
            )}
          </div>
          {record && <div className="folio-gauge" style={{ width: `${record.progress}%` }} />}
        </div>
      </div>
      {items.length > 1 && (
        <div className="folio-strip" ref={strip}>
          <button type="button" data-folio-step="-1" aria-label={t('folio.previous')} onClick={() => select(index - 1)}>
            <Icon icon="ri:arrow-left-s-line" aria-hidden="true" />
          </button>
          {items.map((slide, i) => (
            <button
              type="button"
              key={slide.slug}
              data-plate-select={slide.slug}
              aria-label={t('folio.select', { title: `${number(i + 1)} ${slide.title}` })}
              aria-pressed={index === i}
              onClick={() => select(i)}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse' && !root.current?.querySelector(':focus-visible')) {
                  stop();
                  over.current = setTimeout(() => select(i), 170);
                }
              }}
              onPointerLeave={stop}
              onBlur={stop}
              onKeyDown={(e) => {
                const go = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: items.length - 1 }[e.key];
                if (go !== undefined) {
                  e.preventDefault();
                  select(go, true);
                }
              }}
            >
              <img src={slide.thumb} alt="" width="72" height="48" loading="lazy" decoding="async" />
              <span aria-hidden="true" data-number={number(i + 1)} />
              <strong lang={slide.original}>{slide.title}</strong>
            </button>
          ))}
          <button type="button" data-folio-step="1" aria-label={t('folio.next')} onClick={() => select(index + 1)}>
            <Icon icon="ri:arrow-right-s-line" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
