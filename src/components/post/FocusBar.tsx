import { Icon } from '@components/ui/icon';
import { useTranslation } from '@hooks/useTranslation';
import { ridgeline } from '@lib/brand';
import { getScrollBehavior } from '@lib/motion-level';
import { calculateScrollProgress } from '@lib/reading-history';
import { readingStops, stopTitle } from '@lib/reading-landmarks';
import { exitFocusMode } from '@store/focus-mode';
import { toggleSettings } from '@store/modal';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const number = (value: number) => String(value).padStart(2, '0');

/** Only mounted in focus mode. Read real section boundaries after typography changes. */
export function FocusBar({ locale }: { locale: string }) {
  const { t } = useTranslation(locale);
  const [sections, setSections] = useState<HTMLElement[]>([]);
  const [index, setIndex] = useState(-1);
  const [percent, setPercent] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const surface = document.querySelector<HTMLElement>('[data-reading-post]');
  const minutes = Number(surface?.dataset.minutes);
  useLayoutEffect(() => {
    const article = surface?.querySelector('article.prose');
    if (!article) return;
    const chapters = readingStops(article);
    setSections(chapters);
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = article.getBoundingClientRect();
      const y = window.scrollY;
      const progress = calculateScrollProgress(y, rect.bottom + y, window.innerHeight);
      setIndex(chapters.findLastIndex((heading) => heading.getBoundingClientRect().top <= 112));
      setPercent(progress);
    };
    update();
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(article);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [surface]);
  useEffect(() => {
    if (!open) {
      setPreview(null);
      return;
    }
    const dismiss = (e: Event) => {
      if (e.target instanceof Node && !bar.current?.contains(e.target)) setOpen(false);
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);
  const go = (i: number) => {
    const heading = sections[i];
    if (!heading) return;
    if (open) trigger.current?.focus({ preventScroll: true });
    setOpen(false);
    heading.scrollIntoView({ block: 'start', behavior: getScrollBehavior() });
  };
  const previewChapter = (heading: HTMLElement) => {
    const article = heading.closest('article');
    if (!article) return;
    const offset = window.scrollY + heading.getBoundingClientRect().top - 112;
    setPreview(calculateScrollProgress(offset, window.scrollY + article.getBoundingClientRect().bottom, window.innerHeight));
  };
  const position = (preview ?? percent) / 100;
  const labels = useMemo(() => sections.map(stopTitle), [sections]);
  const current = labels[index] || surface?.dataset.postTitle;
  const indexTitle = t(sections[0]?.tagName === 'P' ? 'toc.passages' : 'toc.title');
  return (
    <nav data-focus-bar ref={bar} aria-label={t('focus.active')}>
      <div className="focus-line">
        {sections.length > 0 ? (
          <>
            <button
              type="button"
              ref={trigger}
              data-focus-index
              aria-expanded={open}
              aria-controls="focus-index"
              onClick={() => setOpen(!open)}
              title={indexTitle}
            >
              <span className="sunrise-mark" aria-hidden="true" />
              <small aria-hidden="true">{index < 0 ? indexTitle : `${number(index + 1)} / ${number(sections.length)}`}</small>
              <span className="focus-current">{current}</span>
              <Icon icon="ri:arrow-down-s-line" aria-hidden="true" />
              <span className="sr-only">{indexTitle}</span>
            </button>
            <div id="focus-index" hidden={!open}>
              <div className="focus-horizon">
                <strong>{indexTitle}</strong>
                <svg
                  viewBox="0 -18 540 104"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                >
                  <circle
                    r="17"
                    fill="var(--focus-accent)"
                    stroke="none"
                    style={{ transform: `translate(${22 + position * 496}px, ${50 - 49 * Math.sin(Math.PI * position)}px)` }}
                  />
                  <path d={ridgeline.outline} fill="var(--focus-paper)" />
                  <path d={ridgeline.shadows} opacity="0.75" />
                  <path d={ridgeline.foothills} opacity="0.54" />
                </svg>
              </div>
              <ol>
                {sections.map((heading, i) => (
                  <li key={heading.id}>
                    <button
                      type="button"
                      onPointerEnter={() => previewChapter(heading)}
                      onPointerLeave={() => setPreview(null)}
                      onFocus={() => previewChapter(heading)}
                      onBlur={() => setPreview(null)}
                      aria-current={index === i ? 'location' : undefined}
                      onClick={() => go(i)}
                    >
                      <small>{number(i + 1)}</small>
                      {labels[i]}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </>
        ) : (
          <span className="focus-current">{current}</span>
        )}
        <span className="focus-time">
          {minutes > 0 &&
            percent < 100 &&
            t('folio.remaining', { time: Math.max(1, Math.ceil((minutes * (100 - percent)) / 100)) })}
        </span>
        <small className="focus-percent">{percent}%</small>
        {surface?.querySelector('[data-fold-target]') && (
          <button
            type="button"
            data-fold-show
            aria-haspopup="dialog"
            aria-label={t('folds.title')}
            title={t('folds.title')}
            onClick={() => setOpen(false)}
          >
            <Icon icon="ri:sticky-note-line" aria-hidden="true" />
          </button>
        )}
        {sections.length > 0 && (
          <>
            <button
              type="button"
              data-focus-step="-1"
              disabled={index <= 0}
              aria-label={t('focus.prev')}
              title={t('focus.prev')}
              onClick={() => go(index - 1)}
            >
              <Icon icon="ri:arrow-left-s-line" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-focus-step="1"
              disabled={index === sections.length - 1}
              aria-label={t('focus.next')}
              title={t('focus.next')}
              onClick={() => go(index + 1)}
            >
              <Icon icon="ri:arrow-right-s-line" aria-hidden="true" />
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            toggleSettings();
          }}
          aria-label={t('floating.settings')}
          title={t('floating.settings')}
        >
          <Icon icon="ri:font-size-2" aria-hidden="true" />
        </button>
        <button
          type="button"
          data-focus-exit
          onClick={exitFocusMode}
          aria-label={t('focus.exit')}
          title={t('focus.shortcutHint')}
        >
          <Icon icon="ri:fullscreen-exit-line" aria-hidden="true" />
          <span>{t('focus.exit')}</span>
        </button>
        <i style={{ transform: `scaleX(${percent / 100})` }} aria-hidden="true" />
      </div>
    </nav>
  );
}
