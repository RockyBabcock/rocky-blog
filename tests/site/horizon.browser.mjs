import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];

async function open(path, width, javaScriptEnabled = true) {
  const mobile = width < 500;
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    javaScriptEnabled,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
    colorScheme: width === 320 ? 'dark' : 'light',
  });
  page.setDefaultTimeout(8800);
  page.on('pageerror', (error) => errors.push(error.message));
  await serveDist(page);
  await page.goto(origin + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

const center = (item) => item.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
const top = (item) => item.evaluate((el) => el.getBoundingClientRect().top);
const custom = 'article.prose > .custom-content > ';

try {
  const page = await open('/post/astro-6-migration/', 1440);
  const print = page.locator('.return-print');
  const slide = print.locator('input');
  const jump = print.locator('.return-text');
  const chapters = page.locator(`${custom}h2[id]`);
  const total = await chapters.count();
  await expect(slide).toHaveAttribute('max', String(total));
  await expect(print.locator('.return-art svg')).toHaveCSS('fill', 'none');
  await center(print);
  const url = page.url();
  const height = await print.evaluate((el) => el.offsetHeight);
  const before = await top(print);
  for (let i = 0; i < total; i++) {
    await slide.press(i ? 'ArrowRight' : 'Home');
    const id = await chapters.nth(i).getAttribute('id');
    await expect(slide).toHaveValue(String(i + 1));
    await expect(jump).toHaveAttribute('href', `#${encodeURIComponent(id)}`);
    await expect(jump.locator('strong')).toHaveText(await chapters.nth(i).textContent());
    await expect(print.locator('.return-excerpt')).not.toBeEmpty();
    expect(await print.evaluate((el) => el.offsetHeight)).toBe(height);
  }
  expect(page.url()).toBe(url);
  expect(Math.abs((await top(print)) - before)).toBeLessThan(2);
  await slide.press('Home');
  await print.locator('button').last().click();
  await expect(slide).toHaveValue('2');
  await jump.click();
  await expect.poll(() => decodeURIComponent(new URL(page.url()).hash.slice(1))).toBe(await chapters.nth(1).getAttribute('id'));
  await expect.poll(async () => Math.abs((await top(chapters.nth(1))) - 96)).toBeLessThan(6);
  await expect(chapters.nth(1)).toBeFocused();
  await page.goBack();
  await expect(jump).toBeFocused();
  await expect(slide).toHaveValue('2');
  await expect.poll(async () => Math.abs((await top(print)) - before)).toBeLessThan(4);
  const leaf = page.locator('.post-pagination-card').first();
  await center(leaf);
  await leaf.locator('img').evaluate((el) => el.decode());
  const target = await leaf.getAttribute('href');
  const photoKey = await leaf.locator('[data-photo-key]').getAttribute('data-photo-key');
  await leaf.evaluate((el) => {
    document.addEventListener(
      'astro:before-swap',
      (event) => {
        const plate = '[data-photo-key][style*="journal-photo"]';
        const source = el.querySelector(plate)?.dataset.photoKey;
        const destination = event.newDocument.querySelector(`.cover-hero${plate}`)?.dataset.photoKey;
        if (source && source === destination) sessionStorage.setItem('test:shared-photo', source);
      },
      { once: true },
    );
  });
  await leaf.click();
  await page.waitForURL(new URL(target, origin).href);
  expect(await page.evaluate(() => sessionStorage.getItem('test:shared-photo'))).toBe(photoKey);
  await expect(print).toBeVisible();
  await center(print);
  await expect(slide).toHaveValue(await slide.getAttribute('max'));
  await slide.press('Home');
  await print.locator('button').last().click();
  await expect(slide).toHaveValue('2');
  await page.close();
  console.log('Chapter previews, keyboard, fragment history and adjacent article passed');

  const essay = await open('/post/rainy-afternoon/', 1440);
  const paragraphs = essay.locator(`${custom}p[data-fold-target]`);
  const count = await paragraphs.count();
  expect(count).toBeGreaterThan(2);
  const rows = essay.locator('.page-home-sider [data-toc-row]');
  await expect(rows).toHaveCount(count);
  await expect(essay.locator('.return-passages input')).toHaveAttribute('max', String(count));
  await expect(rows.last()).toHaveAttribute('data-toc-row', await paragraphs.last().getAttribute('id'));
  await rows.nth(1).click();
  await expect(rows.nth(1)).toHaveAttribute('aria-current', 'location');
  await essay.keyboard.press('Shift+f');
  const index = essay.locator('[data-focus-index]');
  await index.click();
  const steps = essay.locator('#focus-index button');
  await expect(steps).toHaveCount(count);
  await steps.last().click();
  await expect(index).toContainText(await paragraphs.last().evaluate((el) => el.firstChild.textContent.trim()));
  await essay.keyboard.press('Escape');
  await expect(index).toHaveCount(0);
  await essay.close();
  console.log('Short essay directory and focus mode passed');

  for (const [width, lang] of [
    [390, ''],
    [320, '/fr'],
    [390, '/ja'],
  ]) {
    const touch = await open(`${lang}/post/weekly-example-3/`, width);
    const input = touch.locator('.return-landscape input');
    await center(input);
    await expect(input).toHaveValue(await input.getAttribute('max'));
    await input.press('Home');
    await expect(touch.locator('.return-context')).not.toBeEmpty();
    const rect = await input.boundingBox();
    const cdp = await touch.context().newCDPSession(touch);
    for (let step = 0; step <= 8; step++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: step ? 'touchMove' : 'touchStart',
        touchPoints: [{ x: rect.x + 22 + ((rect.width - 44) * step) / 8, y: rect.y + rect.height - 25 }],
      });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    const last = Number(await input.getAttribute('max'));
    await expect(input).toHaveValue(String(last));
    // A vertical swipe from another tick scrolls the page without choosing it.
    const startY = await touch.evaluate(() => window.scrollY);
    const x = rect.x + 22;
    const y = rect.y + rect.height - 25;
    for (let step = 0; step <= 6; step++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: step ? 'touchMove' : 'touchStart',
        touchPoints: [{ x, y: y - step * 14 }],
      });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
    await expect.poll(() => touch.evaluate(() => window.scrollY)).toBeGreaterThan(startY + 15);
    await expect(input).toHaveValue(String(last));
    await center(input);
    await input.tap({ position: { x: 22, y: rect.height - 25 } });
    await expect(input).toHaveValue('1');
    await input.tap({ position: { x: rect.width - 22, y: rect.height - 25 } });
    await expect(input).toHaveValue(String(last));
    await touch.locator('.return-leaf button').first().tap();
    await expect(input).toHaveValue(String(last - 1));
    expect(await touch.locator('.return-print').evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
    expect(await touch.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await touch.locator('.return-jump').tap();
    await expect.poll(async () => Math.abs((await top(touch.locator(`${custom}h2[id]`).nth(last - 2))) - 96)).toBeLessThan(6);
    await touch.close();
    console.log('Reduced-motion touch, return and layout passed', width, lang || 'zh');
  }
  const phone = await open('/post/rainy-afternoon/', 390);
  await phone
    .locator(`${custom}p[data-fold-target]`)
    .nth(1)
    .evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await phone.getByRole('button', { name: '展开目录', exact: true }).tap();
  const mobileRows = phone.getByRole('navigation', { name: '段落索引' }).locator('[data-toc-row]');
  await expect(mobileRows).toHaveCount(count);
  await mobileRows.last().tap();
  await expect
    .poll(async () => Math.abs((await top(phone.locator(`${custom}p[data-fold-target]`).last())) - 88))
    .toBeLessThan(5);
  await phone.close();
  console.log('Mobile passage menu passed');

  const plain = await open('/en/post/container-queries/', 390, false);
  await expect(plain.locator('.return-print')).toBeHidden();
  await expect(plain.locator('.article-end-colophon')).toBeVisible();
  await expect(plain.locator('.post-pagination-card').first()).toHaveAttribute('href', /\/en\/post\//);
  await plain.close();
  expect(errors).toEqual([]);
  console.log('Static colophon and adjacent links passed');
} finally {
  await browser.close();
}
