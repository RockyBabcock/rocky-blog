import { chromium, expect, firefox } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

// Run with COVER_BROWSER=firefox to cover Gecko's asynchronous <picture> selection.
const gecko = process.env.COVER_BROWSER === 'firefox';
const browser = gecko ? await firefox.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
try {
  for (const [width, height, path] of [
    [2048, 990, '/'],
    [1440, 900, '/fr/'],
    [1280, 720, '/en/'],
    [993, 820, '/ja/'],
    [768, 1024, '/fr/'],
    [390, 844, '/'],
    [320, 568, '/ja/'],
  ]) {
    const touch = width <= 768;
    const page = await browser.newPage({
      viewport: { width, height },
      colorScheme: touch ? 'dark' : 'light',
      reducedMotion: touch ? 'reduce' : 'no-preference',
      hasTouch: touch,
      isMobile: touch && !gecko,
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await serveDist(page);
    await page.goto(origin + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const cover = page.locator('.cover-hero--homepage');
    const initialHeight = (await cover.boundingBox()).height;
    const active = cover.locator('#banner-box img:not(.plate-inactive)');
    const picks = cover.locator('[data-frame]');
    const expand = cover.locator('.plate-expand');
    const images = JSON.parse(await expand.getAttribute('data-cover-album'));
    const credit = cover.locator('.plate-source:visible');
    const status = cover.getByRole('status');
    const activate = (button) => (touch ? button.tap() : button.click());

    if (width > 992) {
      const columns = await Promise.all(
        ['#site-header .header-inner', '.hero-masthead-inner', '.journal-pages'].map((selector) =>
          page.locator(selector).boundingBox(),
        ),
      );
      for (const column of columns.slice(1)) {
        expect(Math.abs(column.x - columns[0].x)).toBeLessThan(1);
        expect(Math.abs(column.width - columns[0].width)).toBeLessThan(1);
      }
      // A late external-link icon used to shift the centered row out from under the indicator.
      const current = page.locator('#site-header .nav-item-link[aria-current="page"]');
      const indicator = page.locator('#site-header .nav-indicator');
      await expect
        .poll(async () => Math.abs((await current.boundingBox()).x - (await indicator.boundingBox()).x))
        .toBeLessThan(1);
    }

    async function verify(index) {
      const { src, plate } = images[index];
      await expect(picks.nth(index)).toHaveAttribute('aria-pressed', 'true');
      await expect(credit).toHaveAttribute('href', plate.source);
      await expect(credit).toContainText(plate.photographer);
      await expect(credit).toContainText(plate.title);
      await expect(expand).toHaveAttribute('href', src);
      await expect(cover.locator('.plate-position b')).toHaveText(String(index + 1).padStart(2, '0'));
      await expect(cover.locator('[aria-busy]')).toHaveCount(0);
      await expect(active).toHaveCount(1);
      await expect(active).toHaveCSS('opacity', '1');
      const id = await credit.getAttribute('data-plate-id');
      expect(await active.evaluate((img) => img.complete && img.naturalWidth > 0 && img.currentSrc)).toContain(id);
      expect((await cover.boundingBox()).height).toBe(initialHeight);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }

    await verify(0);
    for (const control of await cover.locator('button, .plate-expand').all()) {
      const bounds = await control.boundingBox();
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    }
    const fail = '**/*sculpted-sea-of-dunes*.avif';
    const fallback = width === 1440 || width === 390;
    if (fallback) await page.route(fail, (route) => route.abort());
    await activate(picks.nth(1));
    await verify(1);
    if (fallback) expect(await active.evaluate((img) => img.currentSrc)).toMatch(/\.webp$/);
    await activate(cover.locator('[data-step="1"]'));
    await verify(2);
    await activate(cover.locator('[data-step="-1"]'));
    await verify(1);
    await picks.nth(1).press('ArrowLeft');
    await verify(0);
    if (width === 2048) {
      await page.reload({ waitUntil: 'networkidle' });
      const dunes = '**/*sculpted-sea-of-dunes*';
      await page.route(dunes, (route) => route.abort());
      await activate(picks.nth(1));
      await expect(status).toBeVisible();
      await expect(status).not.toBeEmpty();
      await verify(0);
      await page.unroute(dunes);
      await activate(picks.nth(1));
      await verify(1);
      await expect(status).toBeEmpty();
    }
    console.log(browser.browserType().name(), width, path, fallback ? 'WebP fallback' : 'cover switching');
    if (width === 1440 || width === 1280) {
      await page.goto(origin, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('.featured-lead-card:not([inert]) h3')).toBeInViewport({ ratio: 1 });
    }
    await page.close();
  }
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
