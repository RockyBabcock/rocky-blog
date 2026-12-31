// Exercise interrupted client navigation without waiting for artwork or animation completion.
import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
const path = `${origin}/categories/`;
const transient = '[data-photo-turn], [data-photo-thumb], [data-photo-flight], [data-return-print]';
const slip = '[data-previous-edition]';

async function open(javaScriptEnabled = true, url = path) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 860 }, javaScriptEnabled });
  page.on('pageerror', (error) => errors.push(error.message));
  await serveDist(page);
  await page.goto(url, { waitUntil: 'networkidle' });
  return page;
}

async function select(page) {
  await page.locator('[data-proof]:visible').nth(2).click();
  const link = page.locator('.album-link:visible');
  await link.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await link.focus();
  await link.locator('img:not(.departing-print)').evaluate((img) => img.decode());
  await page.evaluate(() => document.fonts.ready);
  return { href: await link.getAttribute('href'), y: await page.evaluate(() => scrollY), link };
}

async function returned(page, { href, y, link }) {
  await expect(page).toHaveURL(path);
  await expect(link).toHaveAttribute('href', href);
  await expect(link).toBeFocused();
  await expect(page.locator(transient)).toHaveCount(0);
  await expect(page.locator('[role="dialog"]:visible, dialog[open], .is-open.drawer-overlay')).toHaveCount(0);
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThanOrEqual(3);
  await page.mouse.wheel(0, 120);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(y + 10);
}

async function unavailable(mode) {
  const page = await open();
  const selection = await select(page);
  const gate = Promise.withResolvers();
  let wait = true;
  // Hold only the new article's image requests, never the source document.
  await page.route('**/*', async (route) => {
    if (wait && route.request().resourceType() === 'image') {
      if (mode === 'failure') return route.abort();
      await gate.promise;
    }
    return route.fallback();
  });
  try {
    await selection.link.press('Enter');
    await expect(page.locator(slip)).toBeVisible();
    const cover = page.locator('.article-cover #banner-box img').first();
    await expect(cover).toHaveJSProperty('complete', mode === 'failure');
    expect(await cover.evaluate((img) => img.naturalWidth)).toBe(0);
    wait = false;
    if (mode === 'pending') await page.goBack({ waitUntil: 'commit' });
    else await page.locator(slip).press('Enter');
    await returned(page, selection);
    console.log('Restored selection, focus and scrolling with image', mode);
  } finally {
    gate.resolve();
    await page.close();
  }
}

try {
  await unavailable('pending');
  await unavailable('failure');
  const page = await open();
  const selection = await select(page);
  await selection.link.press('Enter');
  const back = async () => {
    await page.evaluate(() => history.back());
    await page.waitForFunction(() => !!document.querySelector('[data-sections]'));
  };
  for (let i = 0; i < 3; i++) {
    await page.waitForFunction((selector) => !!document.querySelector(`${selector}:not([hidden])`), slip);
    if (i === 1) await page.emulateMedia({ reducedMotion: 'reduce' });
    await back();
    await page.evaluate(() => history.forward());
  }
  await expect(page.locator(slip)).toBeVisible();
  // The OS preference caps the saved site choice without overwriting it.
  await expect(page.locator('html')).toHaveClass(/motion-off/);
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'lively');
  await expect(page.locator(transient)).toHaveCount(0);
  await back();
  await returned(page, selection);
  await page.close();
  const plain = await open(false);
  await plain.locator('.album-link:visible').click();
  await expect(plain.locator('.article-cover h1')).toBeVisible();
  await plain.waitForLoadState('networkidle');
  await plain.close();
  const home = await open(false, `${origin}/`);
  const contents = home.locator('.closing-index ol a');
  await expect(contents).toHaveCount(5);
  await contents.first().click();
  await expect(home.locator('#home-featured-heading')).toBeInViewport();
  await expect(home.locator('.note-side[href]')).toHaveCount(2);
  await home.close();
  expect(errors).toEqual([]);
  console.log('Three interrupted round trips, live reduced motion and native links passed');
} finally {
  await browser.close();
}
