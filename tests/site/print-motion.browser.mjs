import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

// Use the real input pipeline, including pointer capture and native cancellation.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];

function animations(surface, paused = false) {
  return surface.evaluate(
    (node, held) =>
      node
        .getAnimations({ subtree: true })
        .filter((track) => track.constructor === Animation && (!held || track.playState === 'paused')).length,
    paused,
  );
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => errors.push(error.message));
  await serveDist(page);
  await page.goto(origin, { waitUntil: 'networkidle' });
  const banner = page.locator('#banner-box');
  const credit = page.locator('.plate-source:visible');
  const picks = page.locator('[data-frame]');
  await expect(picks.first()).toBeVisible();
  await expect(banner.locator('img')).toHaveCount(1);
  await banner.locator('img').evaluate((image) => image.decode());
  await page.mouse.move(960, 188);
  await page.mouse.down();
  await page.mouse.move(600, 188, { steps: 4 });
  await expect.poll(() => animations(banner, true)).toBe(2);
  await expect(credit).toHaveAttribute('data-plate-id', 'matterhorn-alpenglow-clouds');
  await expect(picks.first()).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(952, 188);
  await page.mouse.up();
  await expect.poll(() => animations(banner)).toBe(0);
  await expect(picks.first()).toHaveAttribute('aria-pressed', 'true');

  await page.mouse.down();
  await page.mouse.move(650, 188);
  await expect.poll(() => animations(banner, true)).toBe(2);
  await page.mouse.move(1200, 188);
  await page.mouse.up();
  await expect(credit).toHaveAttribute('data-plate-id', 'glacier-night-sky');
  await picks.nth(2).press('ArrowLeft');
  await expect(picks.nth(1)).toBeFocused();
  await expect(credit).toHaveAttribute('data-plate-id', 'sculpted-sea-of-dunes');
  await expect(page.locator('.plate-horizon g:visible')).toHaveClass('horizon-dunes');

  const band = page.locator('.series-exhibition-band').first();
  const cover = band.locator('.issue-prints');
  const front = band.locator('.issue-print:not([inert])');
  const proof = band.locator('.issue-proof:not([inert])');
  const latest = await proof.getAttribute('href');
  const corner = band.locator('.issue-corner');
  await cover.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const box = await cover.boundingBox();
  const x = box.x + box.width * 0.25;
  const y = box.y + box.height * 0.4;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + box.width * 0.4, y, { steps: 4 });
  await expect.poll(() => animations(cover, true)).toBe(4);
  // The print underneath is painted but its link must still be inert.
  await expect(band.locator('.issue-print[inert]:visible')).toHaveCount(1);
  const edge = (await front.boundingBox()).x - box.x;
  expect(edge / box.width).toBeGreaterThan(0.28);
  expect(edge / box.width).toBeLessThan(0.52);
  await expect(proof).toHaveAttribute('href', latest);
  await page.mouse.move(x + 7, y);
  await page.mouse.up();
  await expect.poll(() => animations(cover)).toBe(0);
  await expect(band.locator('.issue-print:visible')).toHaveCount(1);
  await expect(proof).toHaveAttribute('href', latest);

  await page.mouse.down();
  await page.mouse.move(x + 170, y);
  await page.mouse.up();
  await expect(proof).not.toHaveAttribute('href', latest);
  await expect(band.locator('[data-issue="1"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(front.locator('[data-photo-key]')).toHaveAttribute('href', await proof.getAttribute('href'));
  await corner.click();
  await expect(band.locator('[data-issue="2"]')).toHaveAttribute('aria-pressed', 'true');
  await corner.click();
  await expect(proof).toHaveAttribute('href', latest);
  await expect.poll(() => animations(cover)).toBe(0);
  await proof.click();
  await expect(page.locator('article.prose')).toBeAttached();
  await page.goBack();
  await expect(credit).toHaveAttribute('data-plate-id', 'sculpted-sea-of-dunes');

  await page.close();
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  mobile.on('pageerror', (error) => errors.push(error.message));
  await serveDist(mobile);
  await mobile.goto(origin, { waitUntil: 'networkidle' });
  const mobileBanner = mobile.locator('#banner-box');
  await expect(mobile.locator('.plate-dial')).toBeVisible();
  const mobileCredit = mobile.locator('.plate-source:visible');
  await expect(mobileCredit).toHaveAttribute('data-plate-id', 'matterhorn-alpenglow-clouds');
  const touch = await mobile.context().newCDPSession(mobile);
  const send = (type, pos) =>
    touch.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: pos ? [{ x: pos, y: 118 }] : [],
    });
  await send('touchStart', 308);
  await send('touchMove', 180);
  await send('touchMove', 112);
  await expect.poll(() => animations(mobileBanner, true)).toBe(2);
  await send('touchCancel');
  await expect.poll(() => animations(mobileBanner)).toBe(0);
  await expect(mobile.locator('[data-frame="0"]')).toHaveAttribute('aria-pressed', 'true');
  await send('touchStart', 308);
  await send('touchMove', 179);
  await send('touchMove', 110);
  await expect.poll(() => animations(mobileBanner, true)).toBe(2);
  await mobile.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => animations(mobileBanner)).toBe(0);
  await send('touchEnd');
  await expect(mobileCredit).toHaveAttribute('data-plate-id', 'sculpted-sea-of-dunes');
  expect(await animations(mobileBanner)).toBe(0);
  await touch.detach();
  expect(errors).toEqual([]);
  console.log('Cover & weekly prints passed — preview, reversal, cancellation, history, keyboard, touch and reduced motion');
} finally {
  await browser.close();
}
