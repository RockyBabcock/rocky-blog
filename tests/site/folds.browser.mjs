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
  await expect(dialog.locator('a').first()).toHaveAttribute('href', `#${first}`);
  await press(dialog.locator('[data-fold-copy]').last());
  const quote = await page.evaluate(() => window.lastCopy);
  expect(quote).toContain(await leaves.last().textContent());
  expect(quote).toContain(`${url}#${last}`);
  await press(dialog.locator('a').last());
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
  await context.close();
}

try {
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
