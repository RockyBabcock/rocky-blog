import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];

async function exercise(width, height) {
  const mobile = width < 500;
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    colorScheme: mobile ? 'dark' : 'light',
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(9500);
  page.on('pageerror', (error) => errors.push(error.message));
  const activate = (element) => (mobile ? element.tap() : element.click());
  const center = (element) => element.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await serveDist(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value) => {
          window.lastCopy = value;
        },
      },
    });
  });
  await page.goto(`${origin}/post/container-queries`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  // A saved position toggles this control after the first paint and hides it on resume.
  const shift = await page.locator('[data-resume-here]').evaluate((button) => {
    const article = document.querySelector('article.prose');
    const percent = button.querySelector('span');
    const initial = article.getBoundingClientRect().top;
    const previous = percent.textContent;
    const hidden = button.hidden;
    percent.textContent = '86%';
    button.hidden = false;
    const withProgress = article.getBoundingClientRect().top;
    percent.textContent = previous;
    button.hidden = hidden;
    return Math.abs(initial - withProgress);
  });
  expect(shift).toBeLessThanOrEqual(1);

  const opener = page.locator('[data-cover-album]');
  const album = page.locator('[data-album]');
  const entries = JSON.parse(await opener.getAttribute('data-cover-album'));
  expect(entries.length).toBeGreaterThan(1);
  expect(new Set(entries.map((entry) => entry.src)).size).toBe(entries.length);
  await activate(opener);
  const photo = album.locator('[data-lightbox-image]');
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('src', entries[0].src);
  const thumbs = album.locator('.album-strip button');
  await expect(thumbs).toHaveCount(entries.length);
  if (mobile) await activate(thumbs.nth(1));
  else await page.keyboard.press('ArrowRight');
  await expect(thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(photo).toHaveAttribute('alt', entries[1].alt);
  await expect(album.locator('.album-credit')).toHaveAttribute('href', entries[1].plate.source);
  await expect(album.locator('.album-caption a')).toHaveAttribute('href', entries[1].plate.url);
  await expect.poll(() => photo.evaluate((node) => node.naturalWidth)).toBeGreaterThan(0);
  if (mobile) await expect(photo).not.toHaveAttribute('data-print', '');
  await activate(thumbs.last());
  await expect(photo).toHaveAttribute('src', entries.at(-1).src);
  await page.keyboard.press('Escape');
  await expect(album).toHaveCount(0);
  await expect(opener).toBeFocused();

  const block = page.locator('.code-block-wrapper').first();
  await center(block);
  const code = block.locator('pre code');
  const original = await code.textContent();
  const rows = block.locator('[data-line-number]');
  await expect(rows).toHaveCount(original.split('\n').length);
  await activate(rows.nth(3));
  await activate(rows.nth(1));
  await expect(block.locator('[data-picked]')).toHaveCount(3);
  await activate(block.getByRole('button', { name: '复制第 2–4 行' }));
  await expect.poll(() => page.evaluate(() => window.lastCopy)).toBe(original.split('\n').slice(1, 4).join('\n'));
  await activate(block.locator('[data-code-wrap]'));
  await expect(code).toHaveCSS('white-space', 'pre-wrap');
  expect(await code.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
  await activate(block.locator('[data-clear-lines]'));
  await expect(block.locator('[data-picked]')).toHaveCount(0);
  await rows.nth(1).focus();
  await page.keyboard.press('Shift+ArrowDown');
  await expect(block.locator('[data-picked]')).toHaveCount(2);
  const full = block.getByRole('button', { name: '全屏查看', exact: true });
  await activate(full);
  const sheet = page.locator('[role="dialog"]:has(pre.code-fullscreen-content)');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-line-number]')).toHaveCount(original.split('\n').length);
  await activate(sheet.locator('[data-line-number]').first());
  await activate(sheet.getByRole('button', { name: '复制第 1 行' }));
  await expect.poll(() => page.evaluate(() => window.lastCopy)).toBe(original.split('\n')[0]);
  expect(await sheet.locator('code').textContent()).toBe(original);
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(full).toBeFocused();
  await activate(block.locator('[data-clear-lines]'));
  await activate(block.getByRole('button', { name: '复制', exact: true }));
  await expect.poll(() => page.evaluate(() => window.lastCopy)).toBe(original);
  expect(await code.textContent()).toBe(original);

  const chapters = page.locator('article.prose > .custom-content > h2[id]');
  const first = chapters.first();
  await first.evaluate((node) => window.scrollBy({ top: node.getBoundingClientRect().top - 102, behavior: 'instant' }));
  const before = await first.evaluate((node) => node.getBoundingClientRect().top);
  await page.keyboard.press('Shift+f');
  const bar = page.locator('[data-focus-bar]');
  await expect(bar).toBeVisible();
  await expect
    .poll(async () => Math.abs((await first.evaluate((node) => node.getBoundingClientRect().top)) - before))
    .toBeLessThan(5);
  expect(await first.evaluate((node) => getComputedStyle(node, '::before').display)).not.toBe('none');
  const index = bar.locator('[data-focus-index]');
  await expect(index).toContainText(await first.textContent());
  await activate(index);
  const menu = bar.locator('#focus-index');
  const items = menu.locator('button');
  await expect(items).toHaveCount(await chapters.count());
  await items.nth(2).focus();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(index).toBeFocused();
  await activate(index);
  await activate(items.nth(2));
  await expect(index).toContainText(await chapters.nth(2).textContent());
  await expect.poll(() => chapters.nth(2).evaluate((node) => node.getBoundingClientRect().top)).toBeLessThan(110);
  await activate(bar.locator('[data-focus-step="-1"]'));
  await expect(index).toContainText(await chapters.nth(1).textContent());
  await activate(bar.locator('[data-focus-step="1"]'));
  await expect(index).toContainText(await chapters.nth(2).textContent());
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.keyboard.press('Escape');
  await expect(bar).toHaveCount(0);
  // Follow an article from inside the viewer. Its scroll lock must not outlive the old page.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await activate(opener);
  await activate(thumbs.nth(1));
  await activate(album.locator('.album-caption a'));
  await page.waitForURL(new URL(entries[1].plate.url, origin).href);
  await expect(album).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await expect(page.locator('[data-reading-post]')).toHaveAttribute('data-post-title', entries[1].plate.title);
  await page.close();
  console.log(`Album, source fidelity and focus navigation passed at ${width}×${height}`);
}

try {
  await exercise(1440, 960);
  await exercise(390, 844);
  await exercise(320, 720);
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
