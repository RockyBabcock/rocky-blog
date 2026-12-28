import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
const controls = [
  '.cover-album',
  '.cover-photo-credit',
  '.article-crumbs a',
  '[data-save-article-btn]',
  '[data-focus-toggle]',
  '[data-fold-tool]',
  '[data-share-trigger]',
  '.article-series a',
  '.reading-byline a',
  '.article-deck button',
  '[data-reading-button]',
  '[data-floating-tools] > button',
].join(', ');

async function open(width, height, options = {}) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 500,
    hasTouch: width < 500,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    ...options,
  });
  page.setDefaultTimeout(12000);
  page.on('pageerror', (error) => errors.push(error.message));
  await serveDist(page);
  return page;
}

async function visit(page, path) {
  await page.goto(origin + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.article-cover h1')).toBeVisible();
  await expect(page.locator('article.prose')).toBeVisible();
}

// Use line fragments, including inline markup and the inset on short essays.
// The paragraph can enter the viewport before the first line is readable.
function opening(selector) {
  const rect = (node) => node.getBoundingClientRect();
  const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  const first = [...document.querySelectorAll('article.prose p')].find((p) => rect(p).height && p.textContent.trim());
  const range = document.createRange();
  range.selectNodeContents(first);
  const ink = [...range.getClientRects()].filter((box) => box.width && box.height);
  const firstLine = ink.filter((box) => box.top < ink[0].top + ink[0].height / 2);
  const problems = [];
  const buttons = [...document.querySelectorAll(selector)];
  const name = (el) => el.getAttribute('aria-label') || el.textContent.trim() || el.className;
  for (const [i, button] of buttons.entries()) {
    const box = rect(button);
    if (box.width < 44 || box.height < 44 || box.left < 0 || box.right > innerWidth) problems.push(name(button));
    for (const other of buttons.slice(i + 1)) {
      if (overlaps(box, rect(other))) problems.push([name(button), name(other)]);
    }
    for (const item of document.querySelectorAll('.article-cover h1, .article-dates, #summary-panel-content, article.prose')) {
      if (overlaps(box, rect(item))) problems.push([name(button), item.className]);
    }
  }
  const title = document.querySelector('.article-cover h1');
  if (title.scrollWidth > title.clientWidth || document.documentElement.scrollWidth > innerWidth) problems.push('overflow');
  return {
    top: Math.round(rect(first).top),
    lineBottom: Math.ceil(Math.max(...firstLine.map((box) => box.bottom))),
    problems,
  };
}

async function checkChapterTools(page) {
  await page
    .locator('article.prose h2')
    .first()
    .evaluate((heading) => {
      window.scrollTo({ top: scrollY + heading.getBoundingClientRect().top, behavior: 'instant' });
    });
  const toc = page.getByRole('button', { name: '展开目录', exact: true });
  await expect(toc).toBeVisible();
  const tools = page.locator('[data-floating-tools] > button');
  const shelf = page.locator('[data-reading-button]');
  const positions = await Promise.all([shelf, tools, toc].map((control) => control.boundingBox()));
  expect(positions[0].x + positions[0].width).toBeLessThanOrEqual(positions[1].x);
  expect(positions[1].x + positions[1].width).toBeLessThanOrEqual(positions[2].x);
  await tools.tap();
  const settings = page.locator('[data-floating-tools] [data-settings-toggle]');
  await expect(settings).toBeInViewport({ ratio: 1 });
  await tools.tap();
  await expect(settings).toHaveCount(0);
  await shelf.tap();
  await expect(page.locator('#reading-drawer [data-rail-reading-history]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(shelf).toBeFocused();
}

async function measure(width, height, maxEssayTop) {
  const page = await open(width, height);
  for (const slug of ['astro-6-migration', 'markdown-pipeline', 'rainy-afternoon']) {
    await visit(page, `/post/${slug}/`);
    await expect(page.locator('[data-floating-tools] > button')).toBeVisible();
    await expect(page.locator('.article-actions button:visible')).toHaveCount(4);
    const summary = page.locator('.article-deck button');
    if (slug !== 'rainy-afternoon') {
      await expect(summary).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#summary-panel-content p')).toBeVisible();
    }
    if (slug === 'markdown-pipeline') await expect(page.locator('.series-actions a')).toHaveCount(3);
    const { top, lineBottom, problems } = await page.evaluate(opening, controls);
    console.log(width, slug, { top, lineBottom });
    expect(problems).toEqual([]);
    if (width !== 320) expect(lineBottom).toBeLessThanOrEqual(height);
    if (slug === 'rainy-afternoon') expect(top).toBeLessThanOrEqual(maxEssayTop);
    if (slug !== 'astro-6-migration') continue;
    await expect(page.locator('.article-cover h1 span').filter({ hasText: 'Astro 6' })).toHaveCount(1);
    await expect(summary.locator(':scope > svg')).toBeVisible();
    if (width < 500) await summary.tap();
    else await summary.press('Enter');
    await expect(summary).toHaveAttribute('aria-expanded', 'false');
    await summary.press('Enter');
    await expect(summary).toHaveAttribute('aria-expanded', 'true');
    if (width < 500) await checkChapterTools(page);
  }
  await page.close();
}

async function delayedDeck() {
  const page = await open(1440, 900);
  const { promise, resolve } = Promise.withResolvers();
  await page.route('**/SummaryPanel.*.js', async (route) => {
    await promise;
    await route.fallback();
  });
  const toggle = page.locator('.article-deck button');
  try {
    await page.goto(`${origin}/post/getting-started/`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#summary-panel-content p')).toBeVisible();
    await expect(toggle).toBeDisabled();
  } finally {
    resolve();
  }
  await expect(toggle).toBeEnabled();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.close();
}

async function equations() {
  const page = await open(320, 568, { javaScriptEnabled: false });
  await visit(page, '/post/bayes-quiz/');
  for (const [width, size] of [
    [320, 16],
    [390, 16],
    [993, 20],
    [993, 22],
  ]) {
    await page.setViewportSize({ width, height: 720 });
    const result = await page.evaluate((px) => {
      document.documentElement.style.setProperty('--reader-font-size', `${px}px`);
      const article = document.querySelector('article.prose');
      const formula = article.querySelector('.katex-display');
      formula.scrollLeft = formula.scrollWidth;
      return {
        pageFits: document.documentElement.scrollWidth === innerWidth,
        articleFits: article.scrollWidth === article.clientWidth,
        reachesEnd: formula.scrollLeft + formula.clientWidth >= formula.scrollWidth - 1,
      };
    }, size);
    expect(result).toEqual({ pageFits: true, articleFits: true, reachesEnd: true });
  }
  await page.close();
}

async function translated(width, prefix) {
  const page = await open(width, 900, { colorScheme: 'dark', reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    localStorage.setItem('reader-font-size', '20');
    localStorage.setItem('reader-font-preset', 'serif');
  });
  await visit(page, `/${prefix}/post/markdown-pipeline/`);
  await expect(page.locator('html')).toHaveAttribute('data-font-preset', 'serif');
  await expect(page.locator('[data-floating-tools] > button')).toBeVisible();
  expect((await page.evaluate(opening, controls)).problems).toEqual([]);
  await page.close();
}

try {
  await measure(390, 844, 671);
  await measure(1280, 720, 592);
  await measure(320, 568, 662);
  await delayedDeck();
  await equations();
  await translated(768, 'fr');
  await translated(993, 'en');
  await translated(1440, 'ja');
  const plain = await open(390, 844, { javaScriptEnabled: false });
  await visit(plain, '/post/astro-6-migration/');
  await expect(plain.locator('#summary-panel-content p')).toBeVisible();
  await expect(plain.locator('.article-deck button')).toBeDisabled();
  await expect(plain.locator('.reading-byline a')).toHaveAttribute('href', /about/);
  await expect(plain.locator('.article-series a').first()).toHaveAttribute('href', /.+/);
  await plain.close();
  expect(errors).toEqual([]);
  console.log('Article openings, controls, translations and static reading passed');
} finally {
  await browser.close();
}
