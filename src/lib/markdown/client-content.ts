import type { ClientDirective } from 'astro';

declare module 'astro' {
  interface AstroClientDirectives {
    'client:content'?: boolean | string;
  }
}

const DEFAULT_CONTENT_SELECTOR =
  'pre, .note-block:not(.no-icon), .encrypted-post[data-cipher], .encrypted-block[data-cipher], details.collapse-block';

// Astro considers an island hydrated when React has scheduled its first render.
// Immediate Back and Forward can unmount a new root on either side of the trip,
// including the idle controls on a collection page. Share a bounded idle window
// between those roots. The network request can proceed throughout.
let finishBatch: (() => void) | undefined;
function protectInitialMount() {
  finishBatch?.();
  const controller = new AbortController();
  let finish: () => void;
  const ready = new Promise<void>((resolve) => {
    finish = () => {
      controller.abort();
      resolve();
      finishBatch = undefined;
    };
    finishBatch = finish;
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(finish);
      controller.signal.addEventListener('abort', () => window.cancelIdleCallback(id), { once: true });
    } else {
      const id = window.setTimeout(finish, 32);
      controller.signal.addEventListener('abort', () => window.clearTimeout(id), { once: true });
    }
    document.addEventListener('astro:before-swap', finish, { once: true, signal: controller.signal });
  });
  document.addEventListener(
    'astro:before-preparation',
    (event) => {
      if (event.navigationType !== 'traverse') return;
      const load = event.loader;
      event.loader = async () => {
        // Start the deadline at traversal. On a busy mobile CPU the very
        // first render can still be in progress after several hundred ms.
        // Normally the idle callback wins before the fetch completes.
        const timeout = window.setTimeout(finish, 1000);
        try {
          await Promise.all([load(), ready]);
        } finally {
          window.clearTimeout(timeout);
        }
      };
    },
    { signal: controller.signal },
  );
}

/** Share the navigation guard between idle UI, visible introductions and nearby content tools. */
const contentDirective: ClientDirective = (load, options, island) => {
  const self = options.value === ':scope';
  const idle = options.value === ':idle';
  let container = self || idle ? null : island.previousElementSibling;
  // Astro emits directive, renderer scripts, and sibling content islands between the content and this island.
  while (container?.matches('script, style, astro-island')) container = container.previousElementSibling;
  const selector = typeof options.value === 'string' && options.value.trim() ? options.value : DEFAULT_CONTENT_SELECTOR;
  const targets = self ? island.children : container?.matches('.custom-content') ? container.querySelectorAll(selector) : null;
  if (targets?.length === 0) return;

  let observer: IntersectionObserver | undefined;
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  let pending: AbortSignal | undefined;
  let requested = false;
  let loading = false;
  function cleanup() {
    lifecycle.abort();
    observer?.disconnect();
  }
  async function hydrate() {
    if (loading || signal.aborted || pending) return;
    loading = true;
    try {
      const arrival = (document.body as HTMLElement & { coverArrival?: Promise<void> })?.coverArrival;
      const start = await load();
      // Astro reports hydration before React commits. An immediate Back during
      // the cover transition must be able to discard these still-idle roots.
      if (arrival) await arrival.catch(() => {});
      // An immediate Back can start another navigation while the chunk is in flight.
      // Mounting now would unmount a partially hydrated React root at the swap.
      if (signal.aborted || pending || !island.isConnected) return;
      await start();
      cleanup();
      protectInitialMount();
    } catch (error) {
      cleanup();
      console.error('Content enhancement failed to load:', error);
    } finally {
      loading = false;
    }
  }
  function requestHydration() {
    requested = true;
    observer?.disconnect();
    void hydrate();
  }

  document.addEventListener(
    'astro:before-preparation',
    (event) => {
      const navigation = event.signal;
      pending = navigation;
      const resume = () => {
        if (pending !== navigation || signal.aborted) return;
        pending = undefined;
        if (requested) void hydrate();
      };
      // If the reader stays on this page the same controls must remain usable.
      navigation.addEventListener('abort', () => queueMicrotask(resume), { once: true, signal });
      queueMicrotask(() => {
        if (event.defaultPrevented || navigation.aborted) resume();
      });
    },
    { signal },
  );
  document.addEventListener('astro:before-swap', cleanup, { signal });

  // A requestIdleCallback can fire between navigation start and swap, even on a fast local Back.
  if (idle) {
    if (typeof window.requestIdleCallback === 'function') {
      // A busy page must still respond to a saved search or a click made before hydration.
      const id = window.requestIdleCallback(requestHydration, { timeout: 500 });
      signal.addEventListener('abort', () => window.cancelIdleCallback(id), { once: true });
    } else {
      const id = window.setTimeout(requestHydration, 200);
      signal.addEventListener('abort', () => window.clearTimeout(id), { once: true });
    }
    return;
  }

  if (!targets || !('IntersectionObserver' in window)) {
    requestHydration();
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) requestHydration();
    },
    { rootMargin: self ? '0px' : '800px' },
  );
  for (const target of targets) observer.observe(target);
};

export default contentDirective;
