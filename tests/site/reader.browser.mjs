// Production-only smoke test. Fulfil from dist so missing icon/CDN fallbacks stay visible.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import { parse } from 'yaml';

const root = resolve('dist');
const origin = new URL(parse(readFileSync('config/site.yaml', 'utf8')).site.url).origin;
const files = new Map();
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const file = join(entry.parentPath, entry.name);
  files.set(`/${relative(root, file).replaceAll('\\', '/')}`, file);
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const width of [320, 390, 768, 993, 1440]) {
    const touch = width <= 768;
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: width === 1440 ? 'no-preference' : 'reduce',
    });
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      const path = decodeURIComponent(url.pathname);
      const file = files.get(path) ?? files.get(`${path.replace(/\/$/, '')}/index.html`);
      return file ? route.fulfill({ path: file }) : route.fulfill({ status: 404, body: '' });
    });
    if (width === 320) {
      await page.setViewportSize({ width, height: 568 });
      await page.goto(`${origin}/fr/about/`);
      await page.evaluate(() => document.fonts.ready);
      const title = await page.locator('.cover-hero h1').boundingBox();
      const credit = await page.locator('.cover-photo-credit').boundingBox();
      expect(title.y).toBeGreaterThanOrEqual(64);
      expect(title.y + title.height).toBeLessThan(credit.y);
      await page.setViewportSize({ width, height: 900 });
    }
    await page.goto(`${origin}/fr/`);
    await expect(page.locator('.site-logo')).toHaveAttribute('href', '/fr/');
    await expect(page.locator('.hero-masthead-meta')).toHaveAttribute('href', '/fr/archives');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-to-content')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();

    await page.goto(`${origin}/`);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const archive = page.locator('.hero-masthead-meta');
    await expect(archive).toHaveAttribute('href', '/archives');
    await expect(archive).toContainText(/归档.*\d{4}.*共 \d+ 篇/);
    if (width === 320 || width === 1440) {
      const laptop = width === 1440;
      await page.setViewportSize(laptop ? { width: 1280, height: 720 } : { width, height: 568 });
      await expect.poll(() => archive.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(64);
      if (laptop) {
        const headline = page.locator('.featured-lead-card h3');
        await expect(headline).toBeInViewport({ ratio: 1 });
      }
      await page.setViewportSize({ width, height: 900 });
    }
    const toolbar = page.getByRole('button', { name: '展开/收起工具栏' });
    await expect(toolbar).toHaveAttribute('aria-expanded', String(width > 992));
    if (width === 993) {
      await page.setViewportSize({ width: 992, height: 900 });
      await expect(toolbar).toHaveAttribute('aria-expanded', 'false');
      await page.setViewportSize({ width, height: 900 });
      await expect(toolbar).toHaveAttribute('aria-expanded', 'true');
    }
    if (touch) {
      await expect(page.locator('[data-compact-shelf-link] svg')).toBeVisible();
      const menu = page.locator('#mobile-menu-container button');
      await menu.tap();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
    }
    const trigger = page.locator('[data-hero-search-trigger]');
    await expect(trigger).toHaveAttribute('data-ready', 'true');
    await trigger.click();
    const input = page.locator('[data-search-input]');
    await expect(input).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement.closest('[data-search-dialog]')))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(page.locator('.paginator a button')).toHaveCount(0);
    console.log(`Reader smoke test passed at ${width}px`);
    await page.close();
  }
} finally {
  await browser.close();
}
