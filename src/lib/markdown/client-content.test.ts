import assert from 'node:assert/strict';
import { it, type TestContext } from 'node:test';
import { setImmediate as flush } from 'node:timers/promises';
import contentDirective from './client-content';

function idleFixture(t: TestContext) {
  const doc = new EventTarget();
  const navigation = new AbortController();
  const chunk = Promise.withResolvers<() => Promise<void>>();
  let idle: (() => void) | undefined;
  let loads = 0;
  let mounts = 0;
  const browser = {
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
