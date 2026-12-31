import { readingLineAt } from '@lib/toc';

export const READING_LINE = 112;

/** Match the directory's sweep at the very bottom, where the last stop cannot reach the usual line. */
export function currentReadingStop(stops: HTMLElement[]) {
  const line = readingLineAt(scrollY, innerHeight, document.documentElement.scrollHeight - innerHeight, READING_LINE) - scrollY;
  return stops.findLastIndex((stop) => stop.getBoundingClientRect().top <= line);
}

/** Move the keyboard's next Tab stop into the text without initiating a second scroll. */
export function focusReadingTarget(target: HTMLElement) {
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

/** Keep the same point within the visible block through a synchronous layout change.
 * Geometry only, never store text or move focus. */
export function preserveReadingPosition(change: () => void): void {
  const content = document.querySelector('[data-reading-post] article.prose > .custom-content');
  const bounds = content?.getBoundingClientRect();
  if (!content || !bounds || bounds.bottom <= READING_LINE) {
    change();
    return;
  }
  if (bounds.top > READING_LINE) {
    change();
    const top = content.getBoundingClientRect().top;
    if (top < READING_LINE) window.scrollBy({ top: top - READING_LINE, behavior: 'instant' });
    return;
  }

  const block = Array.from(content.children).find((child) => {
    const rect = child.getBoundingClientRect();
    return rect.height > 0 && rect.bottom > READING_LINE;
  });
  const before = block?.getBoundingClientRect();
  change();
  if (!before || !block?.isConnected) return;
  const after = block.getBoundingClientRect();
  // Pin the first line of a heading even if it wraps. Never scale the gap before a block.
  const offset = READING_LINE - before.top;
  const inside = offset < 0 || block.matches('h1,h2,h3,h4,h5,h6') ? offset : (offset * after.height) / before.height;
  const delta = after.top + inside - READING_LINE;
  if (Math.abs(delta) >= 0.5) window.scrollBy({ top: delta, behavior: 'instant' });
}
