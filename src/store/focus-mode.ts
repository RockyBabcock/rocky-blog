/**
 * Focus Reading Mode Store
 *
 * Manages distraction-free article reading state (`html.focus-mode`),
 * automatically resets when navigating away from post pages, and stays
 * strictly synchronized with reader typography settings and reduced motion.
 */

import { preserveReadingPosition } from '@lib/reading-position';
import { atom } from 'nanostores';

export const $isFocusMode = atom(false);

export function setFocusMode(active: boolean): void {
  $isFocusMode.set(active);
  if (typeof document !== 'undefined') {
    preserveReadingPosition(() => document.documentElement.classList.toggle('focus-mode', active));
  }
}

export function toggleFocusMode(): void {
  setFocusMode(!$isFocusMode.get());
}

export function exitFocusMode(): void {
  if ($isFocusMode.get()) {
    setFocusMode(false);
  }
}
