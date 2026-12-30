import assert from 'node:assert/strict';
import { it, type TestContext } from 'node:test';
import { setImmediate as flush } from 'node:timers/promises';
import contentDirective from './client-content';

function idleFixture(t: TestContext, coverArrival?: Promise<void>, article = false) {
  const doc = Object.assign(new EventTarget(), { body: { coverArrival }, querySelector: () => (article ? {} : null) });
  const navigation = new AbortController();
  const chunk = Promise.withResolvers<() => Promise<void>>();
  let idle: (() => void) | undefined;
  let loads = 0;
  let mounts = 0;
  const browser = {
    setTimeout,
    clearTimeout,
    requestIdleCallback(request: () => void) {
      idle = request;
      return 1;
    },
    cancelIdleCallback() {
      idle = undefined;
    },
  };
  Object.assign(globalThis, { document: doc, window: browser });
  t.after(() => {
    Reflect.deleteProperty(globalThis, 'document');
    Reflect.deleteProperty(globalThis, 'window');
  });
  contentDirective(
    () => {
      loads++;
      return chunk.promise;
    },
    { name: 'FloatingGroup', value: ':idle' },
    { isConnected: true } as HTMLElement,
  );
  return {
    run: () => idle?.(),
    leave: () => doc.dispatchEvent(Object.assign(new Event('astro:before-preparation'), { signal: navigation.signal })),
    prepare(navigationType: string, loader: () => Promise<void>) {
      const event = Object.assign(new Event('astro:before-preparation'), { signal: navigation.signal, navigationType, loader });
      doc.dispatchEvent(event);
      return event.loader();
    },
    swap: () => doc.dispatchEvent(new Event('astro:before-swap')),
    cancel: () => navigation.abort(),
    finish: () =>
      chunk.resolve(async () => {
        mounts++;
      }),
    counts: () => [loads, mounts],
  };
}

it('does not start idle work on an outgoing page', async (t) => {
  const ui = idleFixture(t);
  ui.leave();
  ui.run();
  ui.swap();
  ui.finish();
  await flush();
  assert.deepEqual(ui.counts(), [0, 0]);
});

it('drops a late chunk after a page swap', async (t) => {
  const ui = idleFixture(t);
  ui.run();
  ui.leave();
  ui.swap();
  ui.finish();
  await flush();
  assert.deepEqual(ui.counts(), [1, 0]);
});

it('resumes an idle control once when the reader stays on the original page', async (t) => {
  const ui = idleFixture(t);
  ui.leave();
  ui.run();
  ui.finish();
  ui.cancel();
  await flush();
  assert.deepEqual(ui.counts(), [1, 1]);
});

it('downloads during a cover transition, then mounts when the picture settles', async (t) => {
  const arrival = Promise.withResolvers<void>();
  const ui = idleFixture(t, arrival.promise);
  ui.run();
  ui.finish();
  await flush();
  assert.deepEqual(ui.counts(), [1, 0]);
  arrival.resolve();
  await flush();
  assert.deepEqual(ui.counts(), [1, 1]);
});

it('drops downloaded controls on Back before the cover settles', async (t) => {
  const arrival = Promise.withResolvers<void>();
  const ui = idleFixture(t, arrival.promise);
  ui.run();
  ui.finish();
  await flush();
  ui.leave();
  arrival.resolve();
  await flush();
  ui.swap();
  assert.deepEqual(ui.counts(), [1, 0]);
});

it('fetches during the first article commit and only coordinates an immediate history traversal', async (t) => {
  const ui = idleFixture(t, undefined, true);
  ui.run();
  ui.finish();
  await flush();
  let loads = 0;
  const fetchPage = async () => {
    loads++;
  };
  await ui.prepare('push', fetchPage);
  let swapped = false;
  const first = ui.prepare('traverse', fetchPage).then(() => {
    swapped = true;
  });
  await flush();
  assert.equal(loads, 2);
  assert.equal(swapped, false);
  ui.run();
  await first;
  assert.equal(swapped, true);
  await ui.prepare('traverse', fetchPage);
  assert.equal(loads, 3);
});
