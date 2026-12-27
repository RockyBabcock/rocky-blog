import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
try {
  for (const [width, height, path] of [
    [1440, 900, '/'],
    [1280, 720, '/en/'],
    [820, 940, '/fr/'],
    [390, 844, '/'],
    [320, 568, '/ja/'],
  ]) {
    const touch = width <= 820;
    const page = await browser.newPage({
      viewport: { width, height },
      colorScheme: touch ? 'dark' : 'light',
      reducedMotion: touch ? 'reduce' : 'no-preference',
      hasTouch: touch,
      isMobile: touch,
    });
    const requests = new Set();
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => requests.add(new URL(request.url()).pathname));
    await serveDist(page);
    await page.goto(origin + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const open = page.locator('.plate-expand');
    const images = JSON.parse(await open.getAttribute('data-cover-album'));
    const credit = page.locator('.plate-source:visible');
    const viewer = page.locator('[data-album]');
    const current = viewer.locator('[data-lightbox-image]');
    const activate = (control) => (touch ? control.tap() : control.press('Enter'));
    expect(images.length).toBe(3);
    expect(images.filter((image) => requests.has(image.src))).toEqual([]);
    expect([...requests].some((file) => file.includes('/ImageLightbox.'))).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(open).toHaveAccessibleName(/.+/);
    await expect(page.locator('.plate-orbit')).toHaveCSS('fill', 'none');
    const signature = page.locator('.hero-title-display');
    const bounds = await signature.boundingBox();
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    const dial = page.locator('.plate-dial');
    const cover = page.locator('.cover-hero--homepage');
    const initialHeight = (await cover.boundingBox()).height;
    if (width === 1440) {
      // Don't let a failed cover fetch change the original behind the full-frame link.
      const dunes = '**/*sculpted-sea-of-dunes*';
      await page.route(dunes, (route) => route.abort());
      await activate(dial.locator('[data-step="1"]'));
      await expect(page.locator('.home-plates [role="status"]')).not.toBeEmpty();
      await expect(open).toHaveAttribute('href', images[0].src);
      await expect(credit).toHaveAttribute('href', images[0].plate.source);
      await page.unroute(dunes);
    }
    await activate(dial.locator('[data-step="1"]'));
    await expect(open).toHaveAttribute('href', images[1].src);
    await activate(open);
    await expect(current).toHaveAttribute('src', images[1].src);
    expect([...requests].some((file) => file.includes('/ImageLightbox.'))).toBe(true);
    await expect(viewer.locator('.album-caption')).toContainText(images[1].plate.title);
    await expect(viewer.locator('.album-credit')).toHaveAttribute('href', images[1].plate.source);
    await expect(viewer.locator('.album-caption a')).toHaveCount(0);
    if (touch) await viewer.locator('.album-strip button').last().tap();
    else await page.keyboard.press('ArrowRight');
    await expect(current).toHaveAttribute('src', images[2].src);
    await expect.poll(() => current.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(open).toHaveAttribute('href', images[1].src);
    await page.keyboard.press('Escape');
    await expect(viewer).toHaveCount(0);
    await expect(open).toBeFocused();
    await expect(open).toHaveAttribute('href', images[2].src);
    await expect(credit).toHaveAttribute('href', images[2].plate.source);
    await expect(page.locator('.orbit-moon')).toBeVisible();
    await expect(page.locator('.orbit-sun')).toBeHidden();
    expect((await cover.boundingBox()).height).toBe(initialHeight);
    if (touch) expect(await page.locator('.orbit-hand').evaluate((el) => el.getAnimations().length)).toBe(0);
    const button = page.locator('.feature-steps [data-turn="1"]');
    const selected = page.locator('.featured-lead-card:not([inert])');
    const counter = page.locator('.feature-steps b');
    await activate(button);
    await expect(counter).toHaveText('02');
    await expect(selected).toHaveAttribute('id', 'story-1');
    await expect(page.locator('[data-story="1"]')).toHaveAttribute('aria-pressed', 'true');
    await button.press('ArrowLeft');
    await expect(counter).toHaveText('01');
    await expect(button).toBeFocused();
    await button.press('ArrowRight');
    await expect(selected).toHaveAttribute('id', 'story-1');
    await activate(selected.locator('a:has(h3)'));
    await expect(page.locator('.article-cover')).toBeVisible();
    await page.goBack();
    await expect(counter).toHaveText('02');
    await expect(selected).toHaveAttribute('id', 'story-1');
    await expect(open).toHaveAttribute('href', images[2].src);
    await page.close();
    console.log('Full frame and featured navigation', width, path);
  }

  const plain = await browser.newPage({ javaScriptEnabled: false });
  await serveDist(plain);
  await plain.goto(origin);
  await expect(plain.locator('.feature-steps')).toBeHidden();
  await expect(plain.locator('.feature-choice a').last()).toBeVisible();
  const direct = plain.locator('.plate-expand');
  await expect(direct).toBeVisible();
  await expect(direct).toHaveAttribute('href', /\/img\/gallery\/.*\.webp$/);
  await direct.click();
  await expect(plain.locator('img')).toBeVisible();
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
