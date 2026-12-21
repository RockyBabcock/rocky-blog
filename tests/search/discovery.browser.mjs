// Production Pagefind indexes, including the actual results and section anchors.
import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from '../site/static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const width of [1440, 390]) {
    const touch = width === 390;
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: touch ? 'reduce' : 'no-preference',
    });
    await serveDist(page);
    page.setDefaultTimeout(8500);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Hold back the navigation island to exercise the very first click on the server-rendered icon.
    const { promise: pending, resolve: release } = Promise.withResolvers();
    if (!touch) {
      await page.route(
        '**/_astro/Navigator.*.js',
        async (route) => {
          await pending;
          await route.fallback();
        },
        { times: 1 },
      );
    }
    await page.goto(origin);
    const dialog = page.locator('[data-search-dialog]');
    const input = page.locator('[data-search-input]');
    const rows = page.locator('[data-search-result]');
    const more = page.locator('[data-search-more]');
    if (!touch) await page.route('**/pagefind/pagefind.js', (route) => route.abort(), { times: 1 });
    const trigger = page.locator('[data-header-search]');
    try {
      if (!touch) await expect(trigger).not.toHaveAttribute('title');
      await trigger.click();
    } finally {
      release();
    }
    await expect(input).toBeFocused();
    if (!touch) await page.locator('.finder-empty button').click();
    await expect(rows.first()).toBeVisible();
    await input.fill('zzzzz-no-match');
    await expect(rows).toHaveCount(0);
    await page.locator('.finder-empty button').click();
    await expect(input).toHaveValue('');
    await expect(rows.first()).toBeVisible();
    await input.fill('Astro');
    await expect(rows.first().locator('mark').first()).toBeVisible();
    const total = Number((await page.locator('[data-search-count]').textContent())?.match(/\d+/)?.[0]);
    expect(total).toBeGreaterThan(0);
    while ((await rows.count()) < total) {
      const before = await rows.count();
      await more.click();
      await expect.poll(() => rows.count()).toBeGreaterThan(before);
    }
    await expect(rows).toHaveCount(total);
    await expect(more).toHaveCount(0);
    await input.fill('容器');
    await expect(rows.first()).toHaveAttribute('href', /container-queries/);
    if (touch) await page.locator('.finder-toggle').first().tap();
    else {
      await input.press('ArrowDown');
      await expect(rows.nth(1)).toHaveAttribute('aria-current', 'true');
      await input.press('ArrowUp');
      await expect(rows.first()).toHaveAttribute('aria-current', 'true');
    }
    const bookmark = dialog.locator('[data-save-article-btn]');
    await bookmark.click();
    await expect(bookmark).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('rocky-blog:saved-articles:v1')).entries[0].slug))
      .toBe('container-queries');
    const section = dialog.locator('[data-search-section]').first();
    const href = await section.getAttribute('href');
    const id = decodeURIComponent(href.split('#')[1]);
    const stamp = await page.evaluate(() => performance.timeOrigin);
    if (touch) await section.tap();
    else await section.click();
    await page.waitForURL((url) => decodeURIComponent(url.hash) === `#${id}`);
    await expect
      .poll(() =>
        page.evaluate((heading) => {
          const el = document.getElementById(heading);
          if (!el) return false;
          const y = el.getBoundingClientRect().top;
          return y >= 0 && y < innerHeight;
        }, id),
      )
      .toBe(true);
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(stamp);
    const trail = page.locator('[data-search-trail]');
    await expect(trail).toBeVisible();
    await expect(trail.locator('bdi')).toHaveText('容器');
    const hit = () =>
      page.evaluate(() => {
        const entry = [...CSS.highlights.get('journal-current')][0];
        const range = new Range();
        range.setStart(entry.startContainer, entry.startOffset);
        range.setEnd(entry.endContainer, entry.endOffset);
        const rect = range.getBoundingClientRect();
        return { text: range.toString(), visible: rect.top >= 0 && rect.bottom <= innerHeight };
      });
    await expect.poll(hit).toEqual({ text: '容器', visible: true });
    const count = trail.locator('output');
    const start = await count.textContent();
    const source = page.locator('article.prose .custom-content :is(p,h2,h3,pre code)');
    const original = await source.allTextContents();
    await trail.locator('[data-step-hit="1"]').click();
    await expect(count).not.toHaveText(start);
    await expect.poll(hit).toEqual({ text: '容器', visible: true });
    await trail.locator('[data-step-hit="-1"]').press('Enter');
    await expect(count).toHaveText(start);
    expect(await source.allTextContents()).toEqual(original);
    await trail.locator('[data-trail-back]').click();
    await expect(input).toHaveValue('容器');
    await expect(bookmark).toHaveAttribute('aria-pressed', 'true');
    await bookmark.click();
    await expect(bookmark).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trail).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trail).toBeHidden();
    expect(await page.evaluate(() => CSS.highlights.has('journal-match'))).toBe(false);
    await page.goBack();
    await expect(input).toHaveValue('容器');
    await expect(section).toHaveAttribute('href', href);
    if (touch) {
      // Also return after the article header finishes hydrating, several times
      // in a row. The outgoing search host must not consume the return state.
      for (let i = 0; i < 3; i++) {
        await section.tap();
        await page.waitForURL((url) => decodeURIComponent(url.hash) === `#${id}`);
        if (i === 2) {
          const header = page.locator('astro-island[component-export="MobilePostHeader"]');
          await expect(header.locator('button').first()).toBeAttached();
        }
        await page.goBack();
        await expect(section).toHaveAttribute('href', href);
        await expect(input).toHaveValue('容器');
      }
    }
    await dialog.locator('[data-search-filter-toggle]').click();
    await expect.poll(() => dialog.locator('[data-search-facet="tag"] option').count()).toBeGreaterThan(12);
    const lang = dialog.locator('[data-search-facet="language"]');
    const initial = await page.locator('html').getAttribute('lang');
    for (const locale of ['fr', 'ja', 'en']) await lang.selectOption(locale);
    await expect(rows.first()).toHaveAttribute('href', /^\/en\//);
    await expect(rows.first()).toContainText('正文为中文');
    await expect(page.locator('html')).toHaveAttribute('lang', initial);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    if (touch) {
      const menu = page.locator('#mobile-menu-container button');
      await menu.tap();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
    }
    await page.goto(`${origin}/archives/`);
    const within = page.locator('[data-collection-search]');
    const matches = page.locator('.post-row:visible');
    const fullCount = await matches.count();
    await within.fill('#CSS');
    await expect.poll(() => matches.count()).toBeLessThan(fullCount);
    expect(await matches.count()).toBeGreaterThan(0);
    expect(
      await page.locator('.archive-month-cell[href]').evaluateAll((links) =>
        links.every((link) => {
          const month = document.getElementById(link.hash.slice(1));
          return (
            month && !month.hidden && Number(link.textContent) === month.querySelectorAll('.post-row:not([hidden])').length
          );
        }),
      ),
    ).toBe(true);
    await within.fill('Astro');
    await page.locator('[data-collection-sort="oldest"]').click();
    await page.locator('[data-collection-fulltext]').click();
    await expect(input).toHaveValue('Astro');
    await expect(rows.first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    const article = matches.first().locator('.post-row-title');
    const first = await article.getAttribute('href');
    await article.click();
    await page.waitForURL('**/post/**');
    await page.goBack();
    await expect(within).toHaveValue('Astro');
    await expect(article).toHaveAttribute('href', first);
    await expect(page.locator('[data-collection-sort="oldest"]')).toHaveAttribute('aria-pressed', 'true');
    await within.fill('');
    await page.locator('[data-collection-quick]').click();
    expect(await matches.evaluateAll((rows) => rows.length > 0 && rows.every((row) => Number(row.dataset.minutes) <= 5))).toBe(
      true,
    );
    await within.fill('Astro');
    await page.locator('[data-collection-fulltext]').click();
    await expect(dialog.locator('[data-search-quick]')).toHaveAttribute('aria-pressed', 'true');
    await expect(rows.first()).toBeVisible();
    const minutes = await rows.locator('.finder-details').allTextContents();
    expect(minutes.length).toBeGreaterThan(0);
    expect(minutes.every((text) => /(?<!\d)[1-5] 分钟阅读/.test(text))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await within.fill('zzzzz-no-match');
    await expect(matches).toHaveCount(0);
    await expect(page.locator('.archive-calendar-grid a[href]')).toHaveCount(0);
    await page.locator('[data-collection-reset]').click();
    await expect(matches).toHaveCount(fullCount);
    await page.goto(`${origin}/categories/note/`);
    const sub = page.locator('[data-category-filter="前端"]');
    await sub.click();
    await expect(sub).toHaveAttribute('aria-pressed', 'true');
    expect(await matches.evaluateAll((rows) => rows.length > 0 && rows.every((row) => row.dataset.filterKey === '前端'))).toBe(
      true,
    );
    await within.fill('ＣＳＳ');
    await expect(matches.first()).toBeVisible();
    expect(errors).toEqual([]);
    console.log('Discovery passed', width, total, id);
    await page.close();
  }
} finally {
  await browser.close();
}
