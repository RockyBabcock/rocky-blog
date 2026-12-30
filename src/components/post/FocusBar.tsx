import { Icon } from '@components/ui/icon';
import { useTranslation } from '@hooks/useTranslation';
import { ridgeline } from '@lib/brand';
import { getScrollBehavior } from '@lib/motion-level';
import { calculateScrollProgress } from '@lib/reading-history';
import { readingStops, stopPreview, stopTitle } from '@lib/reading-landmarks';
import { READING_LINE } from '@lib/reading-position';
import { useStore } from '@nanostores/react';
import { exitFocusMode } from '@store/focus-mode';
import { $isSettingsOpen, toggleSettings } from '@store/modal';
import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const number = (value: number) => String(value).padStart(2, '0');

/** Only mounted in focus mode. Read real section boundaries after typography changes. */
export function FocusBar({ locale }: { locale: string }) {
  const { t } = useTranslation(locale);
  const settingsOpen = useStore($isSettingsOpen);
  const surface = document.querySelector<HTMLElement>('[data-reading-post]');
  const article = surface?.querySelector('article.prose');
  const sections = useMemo(() => (article ? readingStops(article) : []), [article]);
  const labels = useMemo(() => sections.map(stopTitle), [sections]);
  const [index, setIndex] = useState(-1);
  const [percent, setPercent] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const directory = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const keyboardOpen = useRef(false);
  const minutes = Number(surface?.dataset.minutes);
  const passages = sections[0]?.tagName === 'P';
  const indexTitle = t(passages ? 'toc.passages' : 'toc.title');
  const current = labels[index] || surface?.dataset.postTitle;
  // The same public landmarks and exclusions as the end-of-article navigator.
  const excerpts = useMemo(() => (open ? sections.map(stopPreview) : []), [open, sections]);
  const selected = preview ?? Math.max(0, index);

  useLayoutEffect(() => {
    const nav = bar.current;
    const active = document.activeElement;
    const from =
      active instanceof HTMLElement && active !== document.body && !active.closest('[role="menu"],[role="dialog"]')
        ? active
        : surface?.querySelector<HTMLElement>('[data-focus-toggle]');
    (trigger.current ?? nav?.querySelector<HTMLElement>('[data-focus-exit]'))?.focus({ preventScroll: true });
    return () => {
      if (from?.isConnected && nav?.contains(document.activeElement)) from.focus({ preventScroll: true });
    };
  }, [surface]);

  useLayoutEffect(() => {
    if (!article) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = article.getBoundingClientRect();
      const y = window.scrollY;
      const progress = calculateScrollProgress(y, rect.bottom + y, window.innerHeight);
      setIndex(sections.findLastIndex((heading) => heading.getBoundingClientRect().top <= READING_LINE));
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
  }, [article, sections]);

  useLayoutEffect(() => {
    if (!open) return;
    const row = list.current?.querySelector<HTMLButtonElement>('button[aria-current]') ?? list.current?.querySelector('button');
    if (keyboardOpen.current) row?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (e: Event) => {
      if (e.target instanceof Node && !directory.current?.contains(e.target)) setOpen(false);
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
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

  const reveal = (keyboard: boolean) => {
    keyboardOpen.current = keyboard;
    setPreview(null);
    setOpen(true);
  };
  const navigate = (event: ReactKeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const { key } = event;
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return;
    if (!open && (key === 'Home' || key === 'End')) return;
    event.preventDefault();
    if (!open) return reveal(true);
    const rows = Array.from(list.current?.querySelectorAll('button') ?? []);
    const focused = event.target instanceof HTMLButtonElement ? rows.indexOf(event.target) : -1;
    const next = focused < 0 ? Math.max(0, index) : focused + (key === 'ArrowUp' ? -1 : 1);
    const target = key === 'Home' ? 0 : key === 'End' ? rows.length - 1 : Math.max(0, Math.min(rows.length - 1, next));
    rows[target]?.focus({ preventScroll: true });
    rows[target]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };
  const go = (i: number) => {
    const heading = sections[i];
    if (!heading) return;
    if (open) trigger.current?.focus({ preventScroll: true });
    setOpen(false);
    heading.scrollIntoView({ block: 'start', behavior: getScrollBehavior() });
  };

  // The engraved sun follows the selected stop. The progress rule always tracks the page.
  const position = (selected + 0.5) / Math.max(1, sections.length);
  const excerpt = excerpts[selected];
  return (
    <nav data-focus-bar ref={bar} aria-label={t('focus.active')}>
      <div className="focus-line">
        <div className="focus-chapters">
          {sections.length > 0 ? (
            <>
              <div className="focus-directory" ref={directory}>
                <button
                  type="button"
                  ref={trigger}
                  data-focus-index
                  aria-expanded={open}
                  onKeyDown={navigate}
                  aria-controls="focus-index"
                  onClick={(e) => (open ? setOpen(false) : reveal(e.detail === 0))}
                  title={indexTitle}
                >
                  <span className="sunrise-mark" aria-hidden="true" />
                  {index >= 0 && (
                    <small aria-hidden="true">
                      {number(index + 1)}
                      <span> / {number(sections.length)}</span>
                    </small>
                  )}
                  <span className="focus-current">{current}</span>
                  <Icon icon="ri:arrow-down-s-line" aria-hidden="true" />
                  <span className="sr-only">{indexTitle}</span>
                </button>
                <div id="focus-index" hidden={!open}>
                  {open && (
                    <>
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
                            style={{
                              transform: `translate(${22 + position * 496}px, ${50 - 49 * Math.sin(Math.PI * position)}px)`,
                            }}
                          />
                          <path d={ridgeline.outline} fill="var(--focus-paper)" />
                          <path d={ridgeline.shadows} opacity="0.75" />
                          <path d={ridgeline.foothills} opacity="0.54" />
                        </svg>
                      </div>
                      <ol ref={list}>
                        {sections.map((heading, i) => (
                          <li key={heading.id}>
                            <button
                              type="button"
                              onPointerEnter={(e) => {
                                if (e.pointerType !== 'touch') setPreview(i);
                              }}
                              onKeyDown={navigate}
                              onFocus={() => setPreview(i)}
                              aria-current={index === i ? 'location' : undefined}
                              data-previewing={i === selected ? '' : undefined}
                              onClick={() => go(i)}
                            >
                              <small>{number(i + 1)}</small>
                              <span>
                                {labels[i]}
                                {!passages && excerpts[i] && <span className="focus-sample">{excerpts[i]}</span>}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ol>
                      <div className="focus-excerpt" aria-live="polite" aria-atomic="true">
                        <small>
                          {number(selected + 1)} / {number(sections.length)}
                        </small>
                        <span>{excerpt ? t('focus.preview') : indexTitle}</span>
                        <p>{excerpt || labels[selected]}</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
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
          ) : (
            <span className="focus-current">{current}</span>
          )}
        </div>
        <div className="focus-tools">
          <small className="focus-percent">{percent}%</small>
          <span className="focus-time">
            {minutes > 0 &&
              percent < 100 &&
              t('folio.remaining', { time: Math.max(1, Math.ceil((minutes * (100 - percent)) / 100)) })}
          </span>
          {surface?.dataset.postEncrypted === 'false' &&
            surface.querySelector('[data-fold-tool]') &&
            article?.querySelector('[data-fold-target]') && (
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
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              toggleSettings();
            }}
            data-settings-toggle
            aria-expanded={settingsOpen}
            aria-haspopup="dialog"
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
        </div>
        <i style={{ transform: `scaleX(${percent / 100})` }} aria-hidden="true" />
      </div>
    </nav>
  );
}
