/**
 * Post Reading Tracker — Lightweight client script mounted on post pages.
 *
 * Reads post metadata from `[data-reading-post]` attributes (never body text or decrypted content),
 * updates local reading history on visit and throttled scroll, and optionally restores saved
 * scroll position when returning via `?resume=1`.
 */

import { getScrollBehavior } from '@lib/motion-level';
import { calculateScrollProgress, isEntryCompleted, type ReadingAnchor } from '@lib/reading-history';
import { READING_LINE } from '@lib/reading-position';
import { $readingHistory, initReadingHistory, recordReadingEntry } from '@store/reading-history';

// Only direct, public headings are eligible. Decrypted blocks and embedded tools are never inspected.
function chapterPositions(article: Element) {
  return Array.from(article.querySelectorAll<HTMLElement>(':scope > .custom-content > :is(h2,h3)[id]'))
    .filter((heading) => heading.getClientRects().length)
    .map((heading) => ({ id: heading.id, top: heading.getBoundingClientRect().top + window.scrollY }));
}
function anchorAt(article: Element, end: number, y: number) {
  const line = y + READING_LINE;
  const sections = chapterPositions(article);
  const index = sections.findLastIndex((s) => s.top <= line);
  if (index < 0 || line >= end) return;
  const { id, top } = sections[index];
  const height = (sections[index + 1]?.top ?? end) - top;
  if (height > 0) return { id, fraction: (line - top) / height };
}
function resolveAnchor(article: Element, anchor: ReadingAnchor) {
  const sections = chapterPositions(article);
  const index = sections.findIndex((s) => s.id === anchor.id);
  if (index < 0) return;
  const start = sections[index].top;
  const end = sections[index + 1]?.top ?? article.getBoundingClientRect().bottom + window.scrollY;
  return Math.round(start + (end - start) * anchor.fraction - READING_LINE);
}

let cleanupCurrent: (() => void) | null = null;

function initTrackerForCurrentPost(): void {
  cleanupCurrent?.();
  cleanupCurrent = null;

  const marker = document.querySelector<HTMLElement>('[data-reading-post]');
  if (!marker) return;

  const slug = marker.dataset.postSlug ?? '';
  const title = marker.dataset.postTitle ?? '';
  const locale = marker.dataset.postLocale ?? 'zh';
  const category = marker.dataset.postCategory || undefined;
  const isEncrypted = marker.dataset.postEncrypted === 'true';
  if (!slug || !title) return;

  initReadingHistory();

  // Capture the return point before recording this visit. A normal visit offers
  // a choice. Only explicit shelf links restore automatically.
  const currentUrl = new URL(window.location.href);
  const existing = $readingHistory.get().find((entry) => entry.slug === slug && entry.locale === locale);
  const autoResume = currentUrl.searchParams.get('resume') === '1';
  const resume = marker.querySelector<HTMLButtonElement>('[data-resume-here]');
  const article = marker.querySelector('article.prose');
  const controller = new AbortController();
  const restore = () => {
    if (!existing || existing.scrollY <= 40) return;
    const position = article && !isEncrypted && existing.anchor ? resolveAnchor(article, existing.anchor) : undefined;
    window.scrollTo({ top: position ?? existing.scrollY, behavior: getScrollBehavior() });
  };
  if (autoResume) {
    currentUrl.searchParams.delete('resume');
    window.history.replaceState(window.history.state, '', `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
    requestAnimationFrame(() => {
      if (marker.isConnected && !controller.signal.aborted) restore();
    });
  } else if (resume && existing && !isEntryCompleted(existing) && existing.scrollY > 40 && !currentUrl.hash) {
    resume.hidden = false;
    const percent = resume.querySelector('span');
    if (percent) percent.textContent = `${existing.progress}%`;
    resume.addEventListener(
      'click',
      () => {
        restore();
        resume.hidden = true;
      },
      { signal: controller.signal },
    );
  }

  const cleanPathname = currentUrl.pathname;

  const saveSnapshot = () => {
    const scrollY = window.scrollY;
    // Recommended posts and the footer are outside the reading surface.
    const end = article ? article.getBoundingClientRect().bottom + scrollY : document.documentElement.scrollHeight;
    const progress = calculateScrollProgress(scrollY, end, window.innerHeight);
    const keep = scrollY <= 40 && existing && !isEntryCompleted(existing);
    const anchor = keep
      ? existing.anchor
      : article && !isEncrypted && scrollY > 40
        ? anchorAt(article, end, scrollY)
        : undefined;
    recordReadingEntry({
      slug,
      url: cleanPathname,
      title,
      locale,
      category,
      progress,
      // A quick glance at the cover should not erase an unfinished reading position.
      scrollY: keep ? existing.scrollY : scrollY,
      anchor,
      isEncrypted,
    });
  };

  // Record visit immediately (0% initially unless already scrolled or previously read)
  saveSnapshot();

  let timer: ReturnType<typeof setTimeout> | undefined;
  const onScroll = () => {
    if (timer) return;
    timer = setTimeout(() => {
      timer = undefined;
      saveSnapshot();
    }, 450);
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      saveSnapshot();
    }
  };

  // A quick navigation or opening the shelf must see the last scroll, even inside the throttle window.
  const flushPending = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = undefined;
    saveSnapshot();
  };
  const onShelfOpen = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest('[data-reading-button]')) flushPending();
  };
  document.addEventListener('astro:before-preparation', flushPending);
  document.addEventListener('click', onShelfOpen, true);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', saveSnapshot);

  cleanupCurrent = () => {
    controller.abort();
    if (timer) clearTimeout(timer);
    document.removeEventListener('astro:before-preparation', flushPending);
    document.removeEventListener('click', onShelfOpen, true);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', saveSnapshot);
  };
}

let installed = false;

export function setupPostReadingTracker(): void {
  if (typeof window === 'undefined' || installed) return;
  installed = true;

  if (document.readyState !== 'loading') {
    initTrackerForCurrentPost();
  }
  document.addEventListener('astro:page-load', initTrackerForCurrentPost);
  document.addEventListener('astro:before-swap', () => {
    cleanupCurrent?.();
    cleanupCurrent = null;
  });
}
