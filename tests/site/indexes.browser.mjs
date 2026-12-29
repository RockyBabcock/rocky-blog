// Run against the production HTML and Pagefind bundle. Derive the expected
// intersections and calendar negatives from the published rows, not snapshots.
import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
const center = (item) => item.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));

async function open(width, javaScriptEnabled = true) {
  const touch = width < 500;
  const page = await browser.newPage({
    viewport: { width, height: 850 },
    isMobile: touch,
    hasTouch: touch,
    javaScriptEnabled,
    colorScheme: touch ? 'dark' : 'light',
    reducedMotion: touch ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(9500);
  page.on('pageerror', (error) => errors.push(error.message));
  await serveDist(page);
  return page;
}
async function visit(page, path) {
  await page.goto(origin + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
}

async function album(page, touch) {
  await visit(page, '/categories/');
  const groups = page.locator('[data-section-pick]');
  const selected = page.locator('[data-section-sheet]:visible');
  const frame = selected.locator('.album-frame');
  const proofs = page.locator('[data-proof]:visible');
  const active = async (index) => {
    await expect(selected).toHaveCount(1);
    await expect(proofs.nth(index)).toHaveAttribute('aria-pressed', 'true');
    const slug = await proofs.nth(index).getAttribute('data-proof');
    await expect(selected).toHaveAttribute('data-section-sheet', slug);
    await expect(frame).toHaveAttribute('data-photo-key', slug);
    await expect(selected.locator('.index-credit')).toHaveAttribute('href', /^https:/);
    await expect(page.locator('.section-note p')).toHaveText(await selected.getAttribute('data-summary'));
    const below = await selected.evaluate(
      (el) =>
        el.querySelector('.section-caption').getBoundingClientRect().top -
        el.querySelector('.album-frame').getBoundingClientRect().bottom,
    );
    expect(below).toBeGreaterThan(0);
  };
  await active(0);
  if (touch) await groups.nth(1).tap();
  else await groups.nth(1).hover();
  await expect(groups.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await active(0);
  await groups.first().click();
  await active(0);
  await center(frame);
  // A stationary mouse over the next row must not change the selected article as the page scrolls.
  await expect(page.locator('.departing-print')).toHaveCount(0);
  await expect(groups.first()).toHaveAttribute('aria-pressed', 'true');
  const rect = await frame.boundingBox();
  const y = rect.y + rect.height / 2;
  const point = (i) => rect.x + rect.width * (0.8 - i * 0.06);
  if (touch) {
    const cdp = await page.context().newCDPSession(page);
    for (let i = 0; i <= 10; i++)
      await cdp.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x: point(i), y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    expect(await selected.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  } else {
    await page.evaluate(() => {
      document.documentElement.dataset.motion = 'lively';
    });
    await page.mouse.move(point(0), y);
    await page.mouse.down();
    await page.mouse.move(point(10), y, { steps: 10 });
    await expect(page.locator('[data-dragging]')).toBeVisible();
    await page.mouse.up();
  }
  await active(1);
  await proofs.nth(1).press('ArrowRight');
  await active(2);
  await expect(proofs.nth(2)).toBeFocused();
  await page.locator('[data-step="-1"]').click();
  await active(1);
  await expect(page.locator('.departing-print')).toHaveCount(0);
  const link = selected.locator('.album-link');
  const url = new URL(await link.getAttribute('href'), origin).href;
  await link.click();
  await page.waitForURL(url);
  await page.goBack();
  await active(1);
}
async function slowCover(page) {
  const gallery = page.locator('[data-section-sheet]:visible');
  const photos = page.locator('[data-proof]:visible');
  // Different posts can share a gallery image. A decoded cover won't issue a request to stall.
  const index = await photos.evaluateAll((buttons) => {
    const loaded = new Set([...document.images].map((img) => img.getAttribute('src')));
    return buttons.findIndex((button) => {
      const sheet = document.querySelector(`[data-section-sheet="${CSS.escape(button.dataset.proof)}"] img`);
      return sheet && !loaded.has(sheet.dataset.cover);
    });
  });
  expect(index).toBeGreaterThan(0);
  const target = photos.nth(index);
  const slug = await target.getAttribute('data-proof');
  const source = await page.locator(`[data-section-sheet="${slug}"] img`).first().getAttribute('data-cover');
  const thumb = await target.locator('img').getAttribute('src');
  expect(source).not.toBe(thumb);
  let release;
  const stalled = new Promise((resolve) => {
    release = resolve;
  });
  const url = new URL(source, origin).href;
  await page.route(url, async (route) => {
    await stalled;
    await route.abort();
  });
  const requested = page.waitForRequest(url);
  await target.click();
  await requested;
  const current = gallery.locator('img:not(.departing-print)');
  await expect(current).toHaveAttribute('src', thumb);
  await current.evaluate((img) => img.decode());
  await photos.first().click();
  const first = await photos.first().getAttribute('data-proof');
  const failed = page.waitForEvent('requestfailed', (req) => req.url() === url);
  release();
  await failed;
  await expect(gallery).toHaveAttribute('data-section-sheet', first);
  await expect(page.locator('.departing-print')).toHaveCount(0);
  await page.unroute(url);
  await target.click();
  await expect(current).toHaveAttribute('src', source);
  await current.evaluate((img) => img.decode());
}

async function tags(page) {
  await visit(page, '/tags/');
  const main = page.locator('[data-tag="astro"] button');
  await main.click();
  const co = page.locator('[data-pair]:visible').first();
  const other = await co.getAttribute('data-pair');
  const rows = page.locator('[data-keys]');
  const keys = await rows.evaluateAll((els) => els.map((el) => JSON.parse(el.dataset.keys)));
  const count = keys.filter((set) => set.includes('astro') && set.includes(other)).length;
  expect(count).toBeGreaterThan(0);
  await co.click();
  await expect(page.locator('.tag-result:visible')).toHaveCount(count);
  const link = page.locator('.tag-result:visible').first();
  const url = new URL(await link.getAttribute('href'), origin).href;
  await link.click();
  await page.waitForURL(url);
  await page.goBack();
  await expect(main).toHaveAttribute('aria-pressed', 'true');
  await expect(co).toHaveAttribute('aria-pressed', 'true');
  await co.click();
  await expect(page.locator('.tag-result:visible')).toHaveCount(keys.filter((set) => set.includes('astro')).length);
  const input = page.locator('[data-tag-filter]');
  const one = page.locator('.single-tag[data-tag="mermaid"]');
  await input.fill('MerMaiD');
  await expect(one).toBeVisible();
  await expect(page.locator('.tag-singletons summary')).toContainText(/\D1$/);
  await expect(page.locator('.tag-result:visible')).toHaveAttribute('href', await one.getAttribute('href'));
  const query = '"窗外的红狐狸乘着白鹤"';
  await input.fill(query);
  await expect(page.locator('[data-tag-empty]')).toBeVisible();
  await page.locator('[data-tag-search]').click();
  await expect(page.locator('[data-search-input]')).toHaveValue(query);
  await expect(page.locator('.finder-index a')).toHaveCount(3);
  await page.locator('.finder-index a').last().click();
  await expect(page.locator('[data-archive]')).toBeVisible();
  await expect(page.locator('[data-search-input]')).toBeHidden();
}
async function calendar(page) {
  const link = page.locator('[data-slide-link]');
  const shown = page.locator('.archive-calendar-grid a[data-month][href]');
  const matches = async () => {
    const expected = await page.locator('.timeline-month-group').evaluateAll((groups) =>
      groups.flatMap((group) => {
        const rows = group.querySelectorAll('.post-row:not([hidden]) .post-row-title');
        return rows.length ? [{ month: group.id, count: rows.length, href: rows[0].getAttribute('href') }] : [];
      }),
    );
    const actual = await shown.evaluateAll((cells) =>
      cells.map((cell) => ({
        month: cell.dataset.periodTarget,
        count: Number(cell.querySelector('[data-month-count]').textContent),
        href: cell.querySelector('img:not([hidden])')?.dataset.slide,
      })),
    );
    expect(actual).toEqual(expect.arrayContaining(expected));
    expect(actual.length).toBe(expected.length);
    await expect(link).toHaveAttribute('href', expected[0].href);
    return expected;
  };
  const start = await matches();
  await page.locator('.archive-caption [data-step="1"]').click();
  await expect(link).toHaveAttribute('href', start[1].href);
  await page.locator('[data-collection-sort="oldest"]').click();
  const reversed = await matches();
  expect(reversed[0].month).toBe(start.at(-1).month);
  await page.locator('[data-collection-quick]').click();
  await matches();
  const input = page.locator('[data-collection-search]');
  await input.fill('zzxvtsqqwx');
  await expect(link).toBeHidden();
  await expect(shown).toHaveCount(0);
  await page.locator('[data-collection-reset]').click();
  await expect(link).toBeVisible();
  await matches();
  const target = await shown.first().getAttribute('href');
  await center(shown.first());
  await shown.first().click();
  await expect.poll(() => new URL(page.url()).hash).toBe(target);
  await expect(page.locator(target)).toBeFocused();
}
try {
  const fresh = await open(1440);
  await visit(fresh, '/categories/');
  await slowCover(fresh);
  await fresh.close();
  console.log('Stalled cover, stale failure and retry passed');
  for (const width of [1440, 390]) {
    const page = await open(width);
    await album(page, width === 390);

    console.log('Category album, drag, keyboard and history passed', width);
    await tags(page);
    console.log('Tag pairing, singleton, history and full-text fallback passed', width);
    await calendar(page);
    console.log('Calendar, alternate sorting, filters and month anchor passed', width);
    await page.close();
  }
  const page = await open(320, false);
  await visit(page, '/fr/categories/');
  await expect(page.locator('.category-toc-head').first()).toBeVisible();
  await expect(page.locator('.album-link:visible')).toHaveAttribute('href', /\/fr\/post\//);
  await expect(page.locator('[data-section-pick]:visible')).toHaveCount(0);
  await visit(page, '/fr/tags/');
  await page.locator('.tag-singletons summary').click();
  await expect(page.locator('.single-tag').first()).toHaveAttribute('href', /\/fr\/post\//);
  await expect(page.locator('.index-tag a').first()).toBeVisible();
  await visit(page, '/fr/archives/');
  await expect(page.locator('.archive-calendar-grid a[data-month]').first()).toHaveAttribute('href', /^#month-/);
  expect(errors).toEqual([]);
  console.log('French static links and details passed at 320px');
} finally {
  await browser.close();
}
