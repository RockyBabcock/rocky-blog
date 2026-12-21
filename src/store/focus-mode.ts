/**
 * Focus Reading Mode Store
 *
 * Manages distraction-free article reading state (`html.focus-mode`),
 * automatically resets when navigating away from post pages, and stays
 * strictly synchronized with reader typography settings and reduced motion.
 */

import { atom } from 'nanostores';

export const $isFocusMode = atom(false);

function syncDocumentClass(active: boolean): void {
  if (typeof document === 'undefined') return;
  // The cover shrinks and line breaks change. Keep the same paragraph at the reading line.
  const content = document.querySelector('[data-reading-post] article.prose > .custom-content');
  const line = 112;
  const beforeArticle = content && content.getBoundingClientRect().top > line;
  const block =
    content && content.getBoundingClientRect().top <= line && content.getBoundingClientRect().bottom > line
      ? Array.from(content.children).find((child) => child.getBoundingClientRect().bottom > line)
      : null;
  const before = block?.getBoundingClientRect();
  document.documentElement.classList.toggle('focus-mode', active);
  if (beforeArticle && content.getBoundingClientRect().top < line) {
    window.scrollBy({ top: content.getBoundingClientRect().top - line, behavior: 'instant' });
  } else if (before && block && before.height) {
    const after = block.getBoundingClientRect();
    const ratio = (line - before.top) / before.height;
    window.scrollBy({ top: after.top + ratio * after.height - line, behavior: 'instant' });
  }
}

export function setFocusMode(active: boolean): void {
  $isFocusMode.set(active);
  syncDocumentClass(active);
}

export function toggleFocusMode(): void {
  setFocusMode(!$isFocusMode.get());
}

export function exitFocusMode(): void {
  if ($isFocusMode.get()) {
    setFocusMode(false);
  }
}
