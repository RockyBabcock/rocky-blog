import { readdirSync, readFileSync } from 'node:fs';
import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const url = `${origin}/post/container-queries`;
const errors = [];

async function exercise(width, height) {
  const mobile = width < 500;
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    colorScheme: mobile ? 'dark' : 'light',
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => errors.push(error.message));
  await serveDist(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.lastCopy = text;
        },
      },
    });
  });
  const press = async (control) => {
    await control.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await (mobile ? control.tap() : control.click());
  };
  await page.goto(url, { waitUntil: 'networkidle' });
  const tool = page.locator('[data-fold-tool]');
  const tabs = page.locator('.fold-tab');
  const leaves = page.locator('article.prose > .custom-content > p[data-fold-target]');
  const first = await leaves.nth(1).getAttribute('id');
  const last = await leaves.last().getAttribute('id');
  const dialog = page.locator('#folds');
  await expect(tool).toBeEnabled();
  // Note blocks can be raw HTML siblings in HAST but become parents after HTML parsing.
  await expect(tabs).toHaveCount(await leaves.count());
  await expect(page.locator('.note-block .fold-tab, .collapse-content .fold-tab')).toHaveCount(0);
  await press(tool);
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('li')).toHaveCount(0);
  await expect(dialog.locator('[data-fold-shelf]')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(tool).toBeFocused();
  await press(tabs.last());
  await press(tabs.nth(1));
  await expect(tool.locator('[data-fold-count]')).toHaveText('02');
  await expect(page.locator('.fold-return')).toBeVisible();
  const stored = await page.evaluate(() => Object.entries(localStorage).filter(([key]) => key.startsWith('rocky-blog:folds:')));
  expect(stored).toHaveLength(1);
  expect(JSON.parse(stored[0][1])).toEqual([last, first]);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(tabs.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await press(tool);
  await expect(dialog.locator('li')).toHaveCount(2);
  await expect(dialog.locator('li a').first()).toHaveAttribute('href', `#${first}`);
  await press(dialog.locator('[data-fold-copy]').last());
  const quote = await page.evaluate(() => window.lastCopy);
  expect(quote).toContain(await leaves.last().textContent());
  expect(quote).toContain(`${url}#${last}`);
  await press(dialog.locator('[data-fold-shelf]'));
  const rows = page.locator('#passages li a');
  await expect(rows).toHaveCount(2);
  await expect(page.locator('[data-shelf-card]')).toHaveCount(0);
  await expect(rows.first()).toHaveAttribute('href', `/post/container-queries#${first}`);
  await expect(rows.last()).toHaveAttribute('href', `/post/container-queries#${last}`);
  await expect(page.locator('#passages h2 button')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  if (mobile) await press(rows.last());
  else await rows.last().press('Enter');
  await expect(page.locator('p[data-folded]')).toHaveCount(2);
  await expect(leaves.last()).toBeInViewport();
  expect(new URL(page.url()).hash).toBe(`#${last}`);
  await press(tool);
  await press(dialog.locator('li a').last());
  await expect(dialog).not.toBeVisible();
  await expect(leaves.last()).toBeInViewport();
  expect(new URL(page.url()).hash).toBe(`#${last}`);
  await page.keyboard.press('Shift+f');
  await press(page.locator('[data-focus-bar] [data-fold-show]'));
  await press(dialog.locator('[data-fold-remove]').first());
  await expect(dialog.locator('li')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('[data-focus-bar]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.keyboard.press('Escape');
  await press(page.locator('.fold-return'));
  await expect(dialog.locator('li')).toHaveCount(1);
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new DOMException('denied', 'NotAllowedError');
    };
    document.execCommand = () => false;
  });
  await press(dialog.locator('[data-fold-copy]'));
  await expect(dialog.locator('textarea')).toHaveValue(quote);
  await press(dialog.locator('[data-fold-remove]'));
  await expect(page.locator('.fold-return')).toBeHidden();
  expect(await page.evaluate((key) => localStorage.getItem(key), stored[0][0])).toBeNull();
  await page.keyboard.press('Escape');
  await press(tabs.first());
  if (!mobile) {
    const other = await context.newPage();
    await serveDist(other);
    await other.goto(url, { waitUntil: 'networkidle' });
    await expect(other.locator('.fold-tab').first()).toHaveAttribute('aria-pressed', 'true');
    await press(other.locator('.fold-tab').last());
    await expect(tabs.last()).toHaveAttribute('aria-pressed', 'true');
    await page.goto(`${origin}/shelf`, { waitUntil: 'networkidle' });
    await expect(rows).toHaveCount(2);
    await press(other.locator('.fold-tab').last());
    await expect(rows).toHaveCount(1);
    await other.evaluate(() => localStorage.clear());
    await expect(rows).toHaveCount(0);
    await other.close();
  }
  await page.goto(`${origin}/fr/post/container-queries`, { waitUntil: 'networkidle' });
  await expect(tool.locator('[data-fold-count]')).toBeEmpty();
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('denied', 'SecurityError');
      },
    });
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  await press(tabs.first());
  await expect(tabs.first()).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.fold-notice')).toContainText('仅在本页');
  await press(tool);
  await expect(dialog.locator('[data-fold-shelf]')).toBeHidden();
  await context.close();
}

// Exercise the real shelf island against the published DOM, including translated
// routes whose article bodies may fall back to the original language.
async function verifyCatalog(locale) {
  const prefix = locale === 'zh' ? '' : `/${locale}`;
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await serveDist(page);
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${origin}${prefix}/`, { waitUntil: 'networkidle' });
  const chapters = page.locator('.lead-chapters a');
  if (await chapters.count()) {
    await expect(chapters).toHaveCount(3);
    const chapter = chapters.nth(1);
    const destination = await chapter.evaluate((link) => link.href);
    await chapter.press('Enter');
    await page.waitForURL(destination);
    await expect(page.locator('article.prose h2:target')).toBeInViewport();
  }
  await page.locator('[data-reading-button]').click();
  const shortcut = page.locator('[data-rail-reading-shelf] a[href$="#passages"]');
  await expect(shortcut).toHaveAttribute('href', `${prefix}/shelf#passages`);
  await shortcut.click();
  await page.waitForURL(`${origin}${prefix}/shelf#passages`);
  const toggle = page.locator('#passages h2 button');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#passages-list > p')).toBeInViewport();
  await toggle.press('Space');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const dir = `dist${prefix}/post`;
  const articles = readdirSync(dir, { recursive: true }).filter((file) => file.endsWith('index.html'));
  const targets = await page.evaluate(
    ({ locale, articles }) => {
      const links = [];
      for (const { html, path } of articles) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const post = doc.querySelector('[data-reading-post]');
        if (!post) throw Error(path);
        const ids = Array.from(post.querySelectorAll('article.prose > .custom-content > p[data-fold-target]'), (p) => p.id);
        if (post.dataset.postEncrypted === 'false') {
          for (const id of ids) links.push(`${path}#${id}`);
        }
        const stored = JSON.stringify([...ids.reverse(), ids[0], 'p-obsolete']);
        localStorage.setItem(`rocky-blog:folds:v1:${locale}:${post.dataset.postSlug}`, stored);
      }
      localStorage.setItem(`rocky-blog:folds:v1:${locale}:deleted`, '["p-missing"]');
      return links.sort();
    },
    {
      locale,
      articles: articles.map((file) => ({
        html: readFileSync(`${dir}/${file}`, 'utf8'),
        path: `${prefix}/post/${file.replaceAll('\\', '/').replace(/\/index\.html$/, '')}`,
      })),
    },
  );
  expect(targets.length).toBeGreaterThan(0);
  await page.goto(`${origin}${prefix}/shelf`, { waitUntil: 'networkidle' });
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.press('Enter');
  const links = page.locator('#passages li a');
  await expect(links).toHaveCount(targets.length);
  expect(await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')).sort())).toEqual(targets);
  const search = page.locator('#passages input');
  await search.fill('no such marked passage');
  await expect(links).toHaveCount(0);
  await expect(page.locator('#passages [role=status]')).toBeVisible();
  await search.fill('');
  await expect(links).toHaveCount(targets.length);
  const firstTitle = await page.locator('#passages h3').first().textContent();
  await search.fill(firstTitle);
  await expect(page.locator('#passages h3').first()).toHaveText(firstTitle);
  expect(await links.count()).toBeLessThan(targets.length);
  expect(page.url()).not.toContain('?');
  console.log(locale, articles.length, 'published routes,', targets.length, 'verified paragraph links');
  await page.close();
}

try {
  for (const locale of ['zh', 'en', 'ja', 'fr']) await verifyCatalog(locale);
  await exercise(1440, 920);
  await exercise(390, 844);
  await exercise(320, 740);
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 740 } });
  await serveDist(page);
  await page.goto(`${origin}/en/post/rainy-afternoon`);
  await page.evaluate(() => document.fonts.ready);
  const gallery = await page.locator('[data-cover-album]').boundingBox();
  const credit = await page.locator('.cover-photo-credit').boundingBox();
  expect(gallery.x + gallery.width + 8).toBeLessThanOrEqual(credit.x);
  await page.goto(url);
  const id = await page.locator('p[data-fold-target]').last().getAttribute('id');
  await page.goto(`${url}#${id}`);
  await expect(page.locator(`#${id}`)).toBeInViewport();
  expect(errors).toEqual([]);
  console.log('Paragraph folds passed on desktop and touch, including static deep links.');
} finally {
  await browser.close();
}
