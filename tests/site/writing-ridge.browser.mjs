import { chromium, expect, firefox } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const gecko = process.env.RIDGE_BROWSER === 'firefox';
const browser = gecko ? await firefox.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
const cases = [
  [320, '/fr'],
  [390, ''],
  [768, '/ja'],
  [993, '/en'],
  [1280, ''],
  [1440, ''],
];
try {
  for (const [width, locale] of cases) {
    const touch = width <= 768;
    const page = await browser.newPage({
      viewport: { width, height: width === 1280 ? 720 : width === 320 ? 568 : 900 },
      hasTouch: touch,
      isMobile: touch && !gecko,
      reducedMotion: width === 1440 ? 'no-preference' : 'reduce',
      colorScheme: [390, 993].includes(width) ? 'dark' : 'light',
    });
    page.setDefaultTimeout(12000);
    page.on('pageerror', (error) => errors.push(error.message));
    await serveDist(page);
    await page.goto(`${origin}${locale}/`);
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('[data-home-timeline]');
    const activate = (item) => (touch ? item.tap() : item.click());
    const group = section.locator('[data-period="2024"]');
    const year = section.locator('[data-year="2024"]');
    const plot = section.locator('[data-plot="2024"]');
    const tick = (n) => plot.locator(`[data-month="${n}"]`);
    const entries = section.locator('[data-month-post]:visible');
    const cover = section.locator('.ridge-print');
    const photo = cover.locator('img:last-child');
    const next = section.locator('[data-step="1"]');
    const previous = section.locator('[data-step="-1"]');
    const output = section.locator('output');
    await expect(year).toBeVisible();
    await year.scrollIntoViewIfNeeded();
    const recent = await entries.count();
    const checkLayout = async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      // Compare bounds in one layout pass even when the browser is restoring scroll.
      const [frame, stamp, title] = await cover.evaluate((el) =>
        [el, el.querySelector('.ridge-year'), el.querySelector('.ridge-legend')].map((node) =>
          node.getBoundingClientRect().toJSON(),
        ),
      );
      expect(frame.width).toBeGreaterThan((await section.boundingBox()).width * (width < 850 ? 0.97 : 0.3));
      expect(stamp.y + stamp.height <= title.y + 1 || stamp.x + stamp.width <= title.x).toBe(true);
      expect(title.y + title.height).toBeLessThan(frame.y + frame.height);
      expect(
        await section
          .locator('.ridge-plot:visible [data-summit] b')
          .evaluate((el) => el.offsetHeight / Number.parseFloat(getComputedStyle(el).lineHeight)),
      ).toBeLessThan(1.1);
    };
    await checkLayout();
    for (const button of [next, previous, year]) {
      // Subtracting distant viewport coordinates in Firefox can give 43.99997 for a 44px box.
      const target = await button.evaluate((el) => {
        const size = getComputedStyle(el);
        return Math.min(Number.parseFloat(size.height), Number.parseFloat(size.width));
      });
      expect(target).toBeGreaterThanOrEqual(44);
    }
    // Read the article data independently of the summaries and plotted peaks.
    const months = await section.evaluate((el) =>
      [...el.querySelectorAll('[data-plot]')].flatMap((chart) => {
        const rows = [...el.querySelectorAll(`[data-period="${chart.dataset.plot}"] [data-month-post]`)];
        return [...chart.querySelectorAll('button')].map((t) => {
          const matching = rows.filter((row) => row.dataset.monthPost === t.dataset.month);
          return {
            count: matching.length,
            words: matching.reduce((sum, row) => sum + Number(row.dataset.words), 0),
            disabled: t.disabled,
            total: t.dataset.total,
            caption: t.dataset.caption,
            label: t.querySelector('b').textContent,
            top: Number.parseFloat(t.style.getPropertyValue('--summit')),
          };
        });
      }),
    );
    const peak = Math.max(...months.map((m) => m.words));
    expect(months.length % 12).toBe(0);
    for (const m of months) {
      expect(m.disabled).toBe(!m.count);
      expect(m.top).toBe(90 - Math.round((80 * m.words) / peak));
      expect(Number(m.label.replace(/\D/g, ''))).toBe(m.words);
      expect(Number(m.total.replace(/\D/g, ''))).toBe(m.count);
      expect(m.caption).toContain(m.label);
    }
    await activate(year);
    await expect(group).toBeVisible();
    await expect(entries).toHaveCount(await group.locator('[data-month-post]').count());
    await expect(tick(2)).toBeDisabled();
    await activate(tick(3));
    await expect(entries).toHaveCount(2);
    await expect(tick(3)).toHaveAttribute('aria-pressed', 'true');
    await expect(output).toHaveText(await tick(3).getAttribute('data-caption'));
    await expect(group.locator('[data-recent]')).toHaveText(await tick(3).getAttribute('data-total'));
    await checkLayout();
    await activate(next);
    await expect(tick(5)).toHaveAttribute('aria-pressed', 'true');
    await activate(previous);
    await tick(3).press('ArrowRight');
    await expect(tick(5)).toBeFocused();
    await expect(entries).toHaveCount(2);
    await tick(5).press('End');
    await expect(tick(12)).toBeFocused();
    await tick(12).press('Home');
    await expect(tick(1)).toBeFocused();
    await tick(1).press('Escape');
    await expect(year).toBeFocused();
    await expect(plot.locator('[aria-pressed=true]')).toHaveCount(0);
    if (!touch) {
      await tick(3).hover();
      await expect(group.locator('[data-match]')).toHaveCount(2);
      await expect(entries).toHaveCount(await group.locator('[data-month-post]').count());
    }
    await activate(tick(3));
    const other = entries.nth(1);
    const path = await other.getAttribute('href');
    await other.focus();
    await expect(cover).toHaveAttribute('href', path);
    await expect(photo).toHaveAttribute('src', await other.getAttribute('data-cover'));
    await expect(section.locator('figcaption a')).toHaveAttribute('href', await other.getAttribute('data-source'));
    await expect(cover.locator('strong')).toHaveText(await other.locator('strong').textContent());
    await expect(tick(3)).toHaveAttribute('data-reading', '');
    if (width !== 1440)
      expect(
        await section.evaluate(
          (el) => el.getAnimations({ subtree: true }).filter((anim) => anim.effect.getTiming().duration > 1).length,
        ),
      ).toBe(0);
    await checkLayout();
    if (width === 1440 || width === 390) {
      await activate(other);
      await page.waitForURL('**/post/**');
      await page.goBack();
      await expect(tick(3)).toHaveAttribute('aria-pressed', 'true');
      await expect(cover).toHaveAttribute('href', path);
    }
    await activate(section.locator('[data-year=""]'));
    await expect(entries).toHaveCount(recent);
    await expect(cover).toHaveAttribute('href', await entries.first().getAttribute('href'));
    if (width === 1280) {
      // A delayed request must neither clear the old photograph nor take back the new plate.
      const slow = entries.nth(1);
      const later = entries.nth(2);
      const held = Promise.withResolvers();
      const arrived = page.waitForRequest('**/delayed-print.webp');
      await page.route('**/delayed-print.webp', async (route) => {
        await held.promise;
        await route.fulfill({ status: 404, body: '' });
      });
      await slow.evaluate((row) => {
        row.dataset.cover = '/delayed-print.webp';
      });
      const opening = await entries.first().getAttribute('data-cover');
      await expect(photo).toHaveAttribute('src', opening);
      await slow.focus();
      await arrived;
      await expect(photo).toHaveAttribute('src', opening);
      await later.focus();
      const replacement = await later.getAttribute('data-cover');
      await expect(photo).toHaveAttribute('src', replacement);
      const done = page.waitForResponse('**/delayed-print.webp');
      held.resolve();
      await done;
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await expect(photo).toHaveAttribute('src', replacement);
      await slow.focus();
      await expect(photo).toHaveCount(0);
      await expect(section.locator('figcaption a')).toBeHidden();
      await expect(cover).toHaveAttribute('href', await slow.getAttribute('href'));
      await expect(cover.locator('strong')).toBeVisible();
      await later.focus();
      await expect(photo).toHaveAttribute('src', replacement);
    }
    console.log('Writing timeline', width, locale || 'zh', months.length, 'months passed');
    await page.close();
  }
  const plain = await browser.newPage({ javaScriptEnabled: false });
  await serveDist(plain);
  await plain.goto(`${origin}/`);
  const timeline = plain.locator('[data-home-timeline]');
  await expect(timeline.locator('.ridge-controls')).toBeHidden();
  await expect(timeline.locator('.ridge-print')).toHaveAttribute(
    'href',
    await timeline.locator('[data-month-post]:visible').first().getAttribute('href'),
  );
  await expect(timeline.locator('.editorial-section-link')).toHaveAttribute('href', '/archives');
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
