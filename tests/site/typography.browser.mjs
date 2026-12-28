import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
const slugs = ['astro-6-migration', 'markdown-pipeline', 'rainy-afternoon', 'markdown-features', 'bayes-quiz'];
const presets = ['editorial', 'serif', 'system', 'wenkai'];
const widths = [320, 390, 768, 993, 1280, 1440];

async function open(width, options = {}) {
  const page = await browser.newPage({
    viewport: { width, height: width < 500 ? 844 : 720 },
    isMobile: width < 500,
    hasTouch: width < 500,
    reducedMotion: 'reduce',
    ...options,
  });
  page.setDefaultTimeout(10000);
  page.on('pageerror', (error) => errors.push(error.message));
  await serveDist(page);
  return page;
}

async function visit(page, slug) {
  await page.goto(`${origin}/post/${slug}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

// Without hydration, lazy photographs and code must remain readable. Check the
// rendered glyphs as well as the page width, which can be masked by an ancestor.
async function inspect({ size, preset }) {
  const root = document.documentElement;
  root.dataset.fontPreset = preset;
  root.style.setProperty('--reader-font-size', `${size}px`);
  if (size === 22) root.style.setProperty('--reader-measure', '440px');
  else root.style.removeProperty('--reader-measure');
  const body = document.querySelector('article.prose > .custom-content');
  const bounds = (el) => el.getBoundingClientRect();
  const font = (el) => Number.parseFloat(getComputedStyle(el).fontSize);
  const issues = [];
  if (font(body) !== size) issues.push('reader setting');
  await document.fonts.ready;
  const box = bounds(body);
  if (root.scrollWidth > innerWidth || body.scrollWidth > body.clientWidth + 1) issues.push('horizontal overflow');
  if (size === 22 && box.width > 441) issues.push('measure');
  for (const el of body.querySelectorAll(
    ':scope > :is(h2,h3,h4,p,blockquote,figure,.code-block-wrapper,.table-scroll), p > .katex',
  )) {
    for (const rect of el.getClientRects()) {
      if (rect.left < box.left - 1 || rect.right > box.right + 1) issues.push(`${el.tagName} outside measure`);
    }
  }
  const levels = ['h2', 'h3', 'h4', 'h5', 'h6'].map((tag) => body.querySelector(`:scope > ${tag}`)).filter(Boolean);
  if (levels.some((h, i) => i && font(h) >= font(levels[i - 1]))) issues.push('heading order');
  for (const h of body.querySelectorAll(':scope > h2[id]')) {
    const link = h.querySelector('.anchor-link');
    if (!link || bounds(link).right > bounds(h).left + Number.parseFloat(getComputedStyle(h).paddingLeft) + 1)
      issues.push('permalink overlaps title');
    const next = h.nextElementSibling;
    if (!next?.matches('p, .table-scroll, blockquote')) continue;
    const gap = bounds(next).top - bounds(h).bottom;
    if (Math.abs(gap - 1.25 * size) > 1) issues.push('chapter spacing');
  }
  const scrollers = [];
  for (const el of body.querySelectorAll('.table-scroll, pre.astro-code > code, .katex-display')) {
    if (el.scrollWidth <= el.clientWidth + 1) continue;
    scrollers.push(el.tagName);
    el.scrollLeft = el.scrollWidth;
    if (getComputedStyle(el).overflowX !== 'auto' || el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
      issues.push(`${el.tagName} cannot reach end`);
    el.scrollLeft = 0;
  }
  return { issues, scrollers };
}

async function matrix() {
  const page = await open(1280, { javaScriptEnabled: false });
  const scrollers = new Set();
  let cases = 0;
  for (const slug of slugs) {
    await visit(page, slug);
    if (slug === 'markdown-features') {
      await expect(page.locator('figure img.markdown-image').first()).toHaveCSS('opacity', '1');
      await expect(page.locator('figure figcaption').first()).toBeVisible();
      await expect(page.locator('article .table-scroll th')).toHaveCount(3);
      expect(
        await page
          .locator('article .table-scroll th')
          .evaluateAll((cells) => cells.map((el) => getComputedStyle(el).textAlign)),
      ).toEqual(['left', 'center', 'right']);
    }
    if (slug === 'bayes-quiz') await expect(page.locator('article p > .katex').first()).toBeVisible();
    for (const width of widths) {
      await page.setViewportSize({ width, height: width === 1280 ? 720 : 844 });
      for (const preset of presets) {
        for (const size of [16, 22]) {
          const report = await page.evaluate(inspect, { size, preset });
          expect(report.issues, [slug, width, preset, size].join(' ')).toEqual([]);
          for (const tag of report.scrollers) scrollers.add(tag);
          if (slug === 'markdown-features' && width === 320 && preset === 'serif' && size === 22) {
            const table = page.locator('article .table-scroll').first();
            await table.press('ArrowRight');
            await expect.poll(() => table.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
            expect(await page.evaluate(() => window.scrollX)).toBe(0);
          }
          cases++;
        }
      }
    }
  }
  expect([...scrollers].sort()).toEqual(['CODE', 'DIV', 'SPAN']);
  await page.close();
  console.log(cases, 'article layouts, including horizontally scrolling code, tables and formulas');
}

async function interactions(width) {
  const touch = width < 500;
  const page = await open(width, { colorScheme: touch ? 'light' : 'dark' });
  await visit(page, 'markdown-features');
  const table = page.locator('article .table-scroll').first();
  const gap = await table.evaluate((el) => el.clientWidth - el.querySelector('thead').getBoundingClientRect().width);
  expect(Math.abs(gap)).toBeLessThan(2);
  const chapter = page.locator('article h2:has(+ .table-scroll) a.anchor-link').first();
  const href = await chapter.getAttribute('href');
  if (touch) await chapter.tap();
  else await chapter.press('Enter');
  await expect.poll(() => decodeURIComponent(new URL(page.url()).hash)).toBe(href);
  await expect.poll(() => chapter.evaluate((a) => a.closest('h2').getBoundingClientRect().top)).toBeGreaterThanOrEqual(60);
  const photo = page.locator('article figure .markdown-image').first();
  await photo.scrollIntoViewIfNeeded();
  const zoom = page.locator('article figure .markdown-image-fullscreen').first();
  await zoom.focus();
  await expect(zoom).toHaveCSS('opacity', '1');
  expect(
    await zoom.evaluate(
      (button) =>
        button.getBoundingClientRect().bottom <= button.parentElement.querySelector('figcaption').getBoundingClientRect().top,
    ),
  ).toBe(true);
  if (touch) await zoom.tap();
  else await zoom.press('Enter');
  const dialog = page.locator('[role=dialog]:visible').first();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(zoom).toBeFocused();

  await visit(page, 'rainy-afternoon');
  const offset = await page
    .locator('article p[data-fold-target] .fold-tab')
    .first()
    .evaluate((tab) => {
      const p = tab.parentElement;
      const r = tab.getBoundingClientRect();
      return r.top + r.height / 2 - p.getBoundingClientRect().top - Number.parseFloat(getComputedStyle(p).lineHeight) / 2;
    });
  expect(Math.abs(offset)).toBeLessThan(2);
  await page.close();
}

async function failedImage() {
  const page = await open(390);
  await page.route('**/misty-alpine-ridge.webp', (route) => route.abort());
  await visit(page, 'markdown-features');
  const figure = page.locator('article .markdown-image-wrapper').first();
  await figure.scrollIntoViewIfNeeded();
  await expect(figure.locator('.markdown-image-error')).toBeVisible();
  await expect(figure.locator('figcaption')).toBeVisible();
  await expect(figure.locator('button')).toHaveCount(0);
  await page.close();
}

try {
  await matrix();
  for (const width of [390, 1280]) await interactions(width);
  await failedImage();
  expect(errors).toEqual([]);
  console.log('Article typography, permalinks, zoom, folds and image fallback passed.');
} finally {
  await browser.close();
}
