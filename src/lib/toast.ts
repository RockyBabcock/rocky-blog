/**
 * On-demand toast dispatcher backed by a lazily mounted Sonner host.
 *
 * Avoids downloading and hydrating Sonner on every initial page load when no
 * toast is triggered, while guaranteeing the first toast renders reliably once
 * the lazy `<Toaster />` mounts.
 */

import { atom } from 'nanostores';

export type ToastKind = 'success' | 'error' | 'info' | 'warning';

export const $toasterRequested = atom(false);
export const $toasterReady = atom(false);

function waitForToasterReady(timeoutMs = 1500): Promise<void> {
  if ($toasterReady.get()) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      unsub();
      resolve();
    }, timeoutMs);
    const unsub = $toasterReady.subscribe((ready) => {
      if (!ready) return;
      window.clearTimeout(timer);
      unsub();
      // Yield one microtask/frame so Sonner registers its DOM subscriber before toast() fires.
      requestAnimationFrame(() => resolve());
    });
  });
}

export async function showToast(kind: ToastKind, message: string): Promise<void> {
  if (typeof window === 'undefined' || !message) return;
  $toasterRequested.set(true);
  try {
    const [{ toast }] = await Promise.all([import('sonner'), waitForToasterReady()]);
    toast[kind](message);
  } catch {
    // Non-fatal: callers keep aria-live or silent fallback
  }
}
