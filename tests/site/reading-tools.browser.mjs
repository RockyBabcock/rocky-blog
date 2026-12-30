import { chromium, expect, firefox } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const useFirefox = process.env.READING_TOOLS_BROWSER === 'firefox';
const browser = useFirefox ? await firefox.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];

const visit = async (width, height, path) => {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: width < 800,
    isMobile: !useFirefox && width < 500,
    colorScheme: width === 390 || width === 993 ? 'dark' : 'light',
    reducedMotion: width === 1280 ? 'no-preference' : 'reduce',
  });
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => errors.push(error.message));
  await serveDist(page);
  await page.goto(origin + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page;
};

const top = (el) => el.evaluate((node) => node.getBoundingClientRect().top);
const align = (el) =>
  el.evaluate((node) => window.scrollBy({ top: node.getBoundingClientRect().top - 105, behavior: 'instant' }));
const fits = async (item) => {
  const rect = await item.boundingBox();
  // Firefox can return sub-pixel noise on an animated surface after it settles.
  expect(rect.width).toBeGreaterThanOrEqual(43.99);
  expect(rect.height).toBeGreaterThanOrEqual(43.99);
  expect(rect.x).toBeGreaterThanOrEqual(0);
  expect(rect.x + rect.width).toBeLessThanOrEqual(await item.page().evaluate(() => innerWidth));
};

async function exercise(width, height, locale) {
  const page = await visit(width, height, `${locale}/post/validation-leakage/`);
  const activate = (el) => (width < 800 ? el.tap() : el.press('Enter'));
  const opener = page.locator('[data-focus-toggle]');
  const share = page.locator('[data-share-trigger]');
  const bar = page.locator('[data-focus-bar]');
  const index = bar.locator('[data-focus-index]');
  const current = index.locator('.focus-current');
  const chapter = page.locator('article.prose h2').nth(1);
  const summary = page.locator('.article-deck button');
  const resume = page.locator('[data-resume-here]');
  const pressEscape = () => page.keyboard.press('Escape');

  await share.press('ArrowDown');
  await expect(page.locator('[data-share-copy-link]')).toBeFocused();
  for (const row of await page.locator('.article-actions [role=menuitem]').all()) await fits(row);
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('[data-share-copy-md]')).toBeFocused();
  await pressEscape();
  await expect(share).toBeFocused();
  await expect(share).toHaveAttribute('aria-expanded', 'false');

  await opener.press('Enter');
  await expect(index).toBeFocused();
  await pressEscape();
  await expect(opener).toBeFocused();
  await align(chapter);
  if (width === 320 || width === 1440) {
    await expect
      .poll(() =>
        page.evaluate(
          () => JSON.parse(localStorage.getItem('rocky-blog:reading-history:v1') ?? '{}').entries?.[0]?.scrollY ?? 0,
        ),
      )
      .toBeGreaterThan(200);
    await page.reload({ waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(resume).toBeVisible();
    await activate(summary);
    await expect(summary).toHaveAttribute('aria-expanded', 'false');
    await activate(summary);
    await expect(summary).toHaveAttribute('aria-expanded', 'true');
    const a = await resume.boundingBox();
    const b = await summary.boundingBox();
    expect(a.x + a.width).toBeLessThanOrEqual(b.x);
    await activate(resume);
    await expect.poll(async () => Math.abs((await top(chapter)) - 105)).toBeLessThan(5);
  }
  await page.keyboard.press('Shift+f');
  await expect(index).toBeFocused();
  await expect(current).toContainText('五组对照');
  expect(await current.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  for (const control of await bar.locator('button:visible').all()) await fits(control);
  const y = await top(chapter);
  const percent = await bar.locator('.focus-percent').textContent();
  await index.press('Enter');
  const rows = bar.locator('#focus-index button');
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(rows.nth(2)).toBeFocused();
  const preview = width < 800 ? rows.nth(2).locator('.focus-sample') : bar.locator('.focus-excerpt p');
  await expect(preview).toBeVisible();
  await expect(preview).toContainText('生成表格');
  await page.keyboard.press('End');
  await expect(rows.last()).toBeFocused();
  await expect(rows.last()).toBeInViewport();
  await page.keyboard.press('Home');
  await expect(rows.first()).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(rows.first()).toBeFocused();
  await expect(rows.nth(1)).toHaveAttribute('aria-current', 'location');
  expect(await top(chapter)).toBeCloseTo(y, 0);
  await expect(bar.locator('.focus-percent')).toHaveText(percent);
  await pressEscape();
  await expect(index).toBeFocused();
  await expect(bar.locator('#focus-index')).toBeHidden();
  await activate(index);
  const folds = bar.locator('[data-fold-show]');
  await activate(folds);
  await expect(page.locator('#folds')).toBeVisible();
  await expect(bar.locator('#focus-index')).toBeHidden();
  await pressEscape();
  await expect(folds).toBeFocused();
  const settings = bar.locator('[data-settings-toggle]');
  await activate(settings);
  const panel = page.locator('[data-settings-panel]');
  await expect(panel).toBeVisible();
  await expect(panel.locator('input').first()).toBeVisible();
  const close = panel.locator('[data-settings-heading] button');
  await expect.poll(async () => (await close.boundingBox())?.height).toBeCloseTo(44, 2);
  await fits(close);
  await expect.poll(async () => await top(close)).toBeGreaterThan((await bar.boundingBox()).height);
  for (const button of await panel.locator('[data-setting-type=number] button').all()) await fits(button);
  await panel.locator('input').first().fill('20');
  await expect
    .poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--reader-font-size')))
    .toBe('20px');
  await pressEscape();
  await expect(settings).toBeFocused();
  await expect(panel).toBeHidden();
  await expect.poll(async () => Math.abs((await top(chapter)) - y)).toBeLessThan(4);
  await pressEscape();
  await expect(bar).toHaveCount(0);
  await expect.poll(async () => Math.abs((await top(chapter)) - 105)).toBeLessThan(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  console.log('Reading tools, size and position passed', width, locale || 'zh', await top(chapter));
  await page.close();
}

try {
  for (const size of [
    [320, 568, '/fr'],
    [390, 844, ''],
    [768, 370, '/en'],
    [993, 850, '/ja'],
    [1280, 720, ''],
    [1440, 900, ''],
    [1800, 1040, '/fr'],
  ]) {
    await exercise(...size);
  }
  const article = await visit(390, 844, '/post/the-copper-period/');
  const photo = article.locator('article .markdown-image').first();
  await photo.scrollIntoViewIfNeeded();
  await photo.evaluate((img) => img.decode());
  await article.keyboard.press('Shift+f');
  const zoom = article.locator('article .markdown-image-fullscreen').first();
  await zoom.scrollIntoViewIfNeeded();
  const before = await top(photo);
  await zoom.tap();
  const viewer = article.locator('[role=dialog]:visible').first();
  await expect(viewer).toBeVisible();
  await article.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(zoom).toBeFocused();
  await expect(article.locator('[data-focus-bar]')).toBeVisible();
  expect(Math.abs((await top(photo)) - before)).toBeLessThan(4);
  await article.close();

  const privatePage = await visit(390, 844, '/post/partial-encryption/');
  // Exercise the full-post gate without creating or unlocking a protected document.
  await privatePage.locator('[data-reading-post]').evaluate((el) => {
    el.dataset.postEncrypted = 'true';
  });
  await privatePage.keyboard.press('Shift+f');
  await expect(privatePage.locator('[data-focus-exit]')).toBeFocused();
  await expect(privatePage.locator('[data-focus-index],[data-focus-step],[data-focus-bar] [data-fold-show]')).toHaveCount(0);
  await privatePage.close();
  console.log('Image return and simulated private post passed');
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
