import { chromium, expect, firefox } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const gecko = process.env.CHAPTERS_BROWSER === 'firefox';
const browser = gecko ? await firefox.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
const top = (item) => item.evaluate((el) => el.getBoundingClientRect().top);
const align = (item, y) =>
  item.evaluate((el, line) => scrollBy({ top: el.getBoundingClientRect().top - line, behavior: 'instant' }), y);
const project = 'https://worldsignal.report/';

async function check(width, locale) {
  const mobile = width <= 992;
  const page = await browser.newPage({
    viewport: { width, height: width === 320 ? 568 : width === 1280 ? 720 : 860 },
    isMobile: mobile && !gecko,
    hasTouch: mobile,
    reducedMotion: width === 1280 ? 'no-preference' : 'reduce',
    colorScheme: [390, 993].includes(width) ? 'dark' : 'light',
  });
  await serveDist(page);
  page.on('pageerror', (error) => errors.push(error.message));
  const activate = (item) => (mobile ? item.tap() : item.press('Enter'));
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  await page.goto(`${origin + locale}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const world = page.locator('a[data-nav-external]').filter({ hasText: 'WorldSignal' });
  await expect(world).toHaveCount(2);
  for (const link of await world.all()) await expect(link).toHaveAttribute('href', project);
  if (mobile) await activate(page.locator('#mobile-menu-container button'));
  await expect(
    page.locator(mobile ? '#mobile-drawer' : '#site-header').getByRole('link', { name: 'WorldSignal' }),
  ).toBeVisible();
  if (mobile) await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  await page.locator('[data-command-input]').fill('worldsignal');
  const command = page.locator('[data-command-index]').filter({ hasText: /^WorldSignal/ });
  await expect(command).toHaveCount(1);
  await page.keyboard.press('Escape');
  const controls = page.locator('.closing-index ol a');
  const targets = await page
    .locator('.journal-pages .editorial-section-title')
    .evaluateAll((els) => els.map((e) => `#${e.id}`));
  expect(targets).toHaveLength(5);
  expect(await controls.evaluateAll((els) => els.map((e) => e.hash))).toEqual(targets);
  expect(await page.locator('.journal-index a').evaluateAll((els) => els.map((e) => e.hash))).toEqual(targets);
  for (const link of await controls.all()) expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await fits();
  const marks = page.locator('.closing-index .phase circle');
  await expect(marks).toHaveCount(5);
  if (!mobile) {
    const idle = await marks.nth(2).evaluate((el) => getComputedStyle(el).fill);
    await controls.nth(2).hover();
    await expect(marks.nth(2)).not.toHaveCSS('fill', idle);
    await page.mouse.move(0, 0);
    await page.keyboard.press('Tab');
    await controls.first().focus();
    await expect(marks.first()).not.toHaveCSS('fill', idle);
    await expect(marks.nth(2)).toHaveCSS('fill', idle);
  }
  for (const i of [4, 0]) {
    await activate(controls.nth(i));
    const title = page.locator(targets[i]);
    await expect(title).toBeFocused();
    await expect.poll(async () => Math.abs((await top(title)) - 96)).toBeLessThan(4);
  }
  await activate(page.locator('.closing-index a[href="#journal-cover"]'));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  console.log('Checked project links, commands and five section links', width, locale);

  const id = '五组对照四列分数';
  const url = `${origin + locale}/post/validation-leakage/#${encodeURIComponent(id)}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const chapters = page.locator('article.prose > .custom-content > h2[id]');
  const index = page.locator('[data-focus-index]');
  const current = page.locator('.focus-current');
  const trigger = page.locator('#site-header button[aria-haspopup="dialog"]');
  const active = page.locator('.page-home-sider [data-toc-row][aria-current]');
  const print = page.locator('.return-print');
  const range = print.locator('input');
  const jump = print.locator('.return-text');
  const landed = async (i) => {
    const heading = chapters.nth(i);
    await expect(heading).toBeFocused();
    await expect.poll(async () => Math.abs((await top(heading)) - 96)).toBeLessThan(7);
    const bar = page.locator('[data-focus-bar]:visible, #site-header:visible').first();
    expect((await bar.boundingBox()).y + (await bar.boundingBox()).height).toBeLessThan(await top(heading));
  };
  const checkChapter = async (i) => {
    const heading = chapters.nth(i);
    if (mobile) await expect(trigger).toContainText(await heading.textContent());
    else await expect(active).toHaveAttribute('data-toc-row', await heading.getAttribute('id'));
    await expect(range).toHaveValue(String(i + 1));
  };
  await landed(1);
  await checkChapter(1);
  await fits();
  for (const [y, i] of [
    [116, 0],
    [105, 1],
  ]) {
    await align(chapters.nth(1), y);
    await checkChapter(i);
    await page.keyboard.press('Shift+f');
    await expect(current).toContainText(await chapters.nth(i).textContent());
    await expect(index).toBeFocused();
    await expect.poll(async () => Math.abs((await top(chapters.nth(1))) - y)).toBeLessThan(3);
    await page.keyboard.press('Escape');
    await expect(index).toHaveCount(0);
    await checkChapter(i);
  }
  if (mobile) await activate(trigger);
  const rows = page.locator(mobile ? '[role="dialog"]:visible [data-toc-row]' : '.page-home-sider [data-toc-row]');
  await activate(rows.nth(2));
  await landed(2);
  await checkChapter(2);
  await page.keyboard.press('Shift+f');
  await activate(index);
  await activate(page.locator('#focus-index button').nth(1));
  await landed(1);
  await page.keyboard.press('Escape');
  await checkChapter(1);
  await print.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(range).toHaveValue('4');
  await range.press('Home');
  await range.press('ArrowRight');
  await expect(print).toHaveAttribute('data-preview', '');
  await expect(range).toHaveValue('2');
  const before = await top(print);
  await activate(jump);
  await landed(1);
  await page.goBack();
  await expect(jump).toBeFocused();
  await expect(range).toHaveValue('2');
  await expect.poll(async () => Math.abs((await top(print)) - before)).toBeLessThan(4);
  await fits();
  console.log('Checked deep link, two line boundaries, contents, focus, repeated fragment and Back', width, locale);
  if (width === 1440) {
    // Check the real command action without making a request to another site.
    await page.route(project, (route) => route.fulfill({ contentType: 'text/html', body: '<title>WorldSignal</title>' }));
    await page.keyboard.press('Control+k');
    await page.locator('[data-command-input]').fill('worldsignal');
    await command.click();
    await expect(page).toHaveURL(project);
  }
  await page.close();
}

try {
  for (const [width, locale] of [
    [390, ''],
    [1440, ''],
    [320, '/fr'],
    [768, '/ja'],
    [993, '/en'],
    [1280, ''],
  ]) {
    await check(width, locale);
  }
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
