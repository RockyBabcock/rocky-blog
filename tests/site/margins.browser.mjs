import { chromium, expect, firefox } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const gecko = process.env.MARGINS_BROWSER === 'firefox';
const browser = gecko ? await firefox.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
const cases = [
  [320, '/fr'],
  [390, ''],
  [768, '/ja'],
  [993, '/en'],
  [1280, ''],
  [1440, ''],
];

async function checkSheet(sheet, controls) {
  await expect(sheet).toHaveAttribute('data-state', 'open');
  await expect(sheet).toHaveJSProperty('inert', false);
  const page = sheet.page();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  expect(await page.locator('#home-content').evaluate((node) => !!node.closest('[inert]'))).toBe(true);
  await expect(page.locator('.drawer-sheet[data-state="open"]')).toHaveCount(1);
  const small = await controls.evaluateAll((items) =>
    items
      .filter((el) => el.offsetWidth < 44 || el.offsetHeight < 44)
      .map((el) => [el.className, el.offsetWidth, el.offsetHeight]),
  );
  expect(small).toEqual([]);
  expect(
    await sheet.evaluate((node) =>
      [document.documentElement, node, ...node.querySelectorAll('sider-content, .reading-scroll')].every(
        (el) => el.scrollWidth <= el.clientWidth + 1,
      ),
    ),
  ).toBe(true);
}

async function seed(page) {
  return page.evaluate(() => {
    const entries = ['second-one-thirty', 'empty-months', 'source-span', 'container-queries'].map((slug, i) => {
      const link = document.querySelector(`[data-month-post][data-slug="${slug}"]`);
      return {
        slug,
        title: link.querySelector('strong').textContent,
        url: link.getAttribute('href'),
        locale: document.documentElement.lang.split('-')[0],
        savedAt: Date.now() - 60000 * i,
        lastReadAt: Date.now() - 60000 * (i + 1),
        progress: [100, 42, 68, 100][i],
        scrollY: [2000, 820, 1340, 1800][i],
      };
    });
    localStorage.setItem('rocky-blog:reading-history:v1', JSON.stringify({ version: 1, entries }));
    localStorage.setItem('rocky-blog:saved-articles:v1', JSON.stringify({ version: 1, entries: entries.slice(2) }));
    return entries.map((entry) => entry.url);
  });
}

try {
  for (const [width, locale] of cases) {
    const touch = width <= 992;
    const page = await browser.newPage({
      viewport: { width, height: width === 320 ? 568 : width === 1280 ? 720 : 900 },
      hasTouch: touch,
      isMobile: touch && !gecko,
      reducedMotion: width === 1440 ? 'no-preference' : 'reduce',
      colorScheme: width <= 390 ? 'dark' : 'light',
    });
    page.setDefaultTimeout(12000);
    page.on('pageerror', (error) => errors.push(error.message));
    await serveDist(page);
    await page.goto(`${origin + locale}/`, { waitUntil: 'networkidle' });
    const menu = page.locator(touch ? '#mobile-menu-container button' : '[data-index-trigger]');
    const shelf = page.locator('[data-reading-button]');
    const left = page.locator('#mobile-drawer');
    const right = page.locator('#reading-drawer');
    const lead = right.locator('.reading-lead');
    const key = (name) => page.keyboard.press(name);
    await menu.focus();
    const y = await page.evaluate(() => scrollY);
    await key('Enter');
    await expect(page.locator('#close-drawer')).toBeFocused();
    await checkSheet(left, left.locator('.drawer-close,.journal-index a,.home-stat,.social-link,.home-nav-row'));
    await expect(left.locator('.home-name')).toBeInViewport();
    await expect(left.locator('.home-name')).toHaveAttribute('href', `${locale}/about`);
    await expect(left.locator('a[href^="https://worldsignal.report"]')).toHaveCount(1);
    const links = left.locator('.journal-index a');
    await expect(links.locator('svg')).toHaveCount(5);
    expect(await links.locator('small').allTextContents()).toEqual(
      await page.locator('.closing-index li a small').allTextContents(),
    );
    await key('Shift+Tab');
    expect(await left.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    await key('Tab');
    await expect(page.locator('#close-drawer')).toBeFocused();
    const languages = left.locator('.drawer-locale summary');
    await languages.press('Enter');
    await expect(left.locator('.drawer-locale[open] a')).toHaveCount(4);
    await key('Escape');
    await expect(languages).toBeFocused();
    await expect(left.locator('.drawer-locale[open]')).toHaveCount(0);
    const group = left.locator('[data-collapse-trigger]').first();
    const child = left.locator('.home-nav-child').first();
    await group.press('Tab');
    await expect(child).not.toBeFocused();
    await group.press('Enter');
    await key('Tab');
    await expect(child).toBeFocused();
    await group.press('Enter');
    await expect(left.locator('.home-nav-collapse').first()).toHaveJSProperty('inert', true);
    await key('Escape');
    await expect(menu).toBeFocused();
    expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThan(2);

    await shelf.press('Enter');
    await expect(page.locator('#close-reading')).toBeFocused();
    await checkSheet(right, right.locator('.drawer-close,.reading-lead'));
    await expect(lead).toHaveAttribute('href', `${locale}/#home-content`);
    await expect(lead.locator('b')).toHaveCount(0);
    await expect(lead.locator('svg')).toHaveCSS('fill', 'none');
    await key('Escape');
    await expect(shelf).toBeFocused();
    if (!touch) {
      await page.mouse.move(width / 2, 100);
      await menu.hover();
      await expect(page.locator('.margin-book')).toBeHidden();
      await expect(page.locator('[data-margin-links] svg').first()).toBeVisible();
    }
    await menu.click();
    await links.last().click();
    await expect(page.locator('#home-timeline-heading')).toBeFocused();
    await expect(page.locator('#home-timeline-heading')).toBeInViewport();
    await expect(left).toHaveJSProperty('inert', true);
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');

    const urls = await seed(page);
    await page.reload({ waitUntil: 'networkidle' });
    await shelf.click();
    const list = right.locator('[data-rail-reading-history] li');
    const saved = right.locator('[data-rail-reading-shelf] li');
    await expect(lead).toHaveAttribute('href', `${urls[1]}?resume=1`);
    await expect(lead.locator('b')).toHaveText('42%');
    await expect(lead.locator('[data-sun]')).toHaveAttribute('transform', /^translate\(156 /);
    await expect(list).toHaveCount(3);
    await expect(saved).toHaveCount(2);
    await checkSheet(right, right.locator('li button,[data-clear-history],.history-more'));
    await right.locator('.history-more').click();
    await expect(list).toHaveCount(4);
    await list.nth(1).locator('button').press('Enter');
    await expect(list.nth(1).locator('button')).toBeFocused();
    await expect(lead).toHaveAttribute('href', `${urls[2]}?resume=1`);
    await list.nth(1).locator('button').press('Enter');
    await expect(lead).toHaveAttribute('href', urls[0]);
    await expect(lead.locator('b')).toHaveText('100%');
    const clear = right.locator('[data-clear-history]');
    await clear.click();
    await expect(right.locator('.confirm-history')).toBeVisible();
    await clear.click();
    await expect(list).toHaveCount(2);
    await clear.click();
    await right.locator('.confirm-history').click();
    await expect(list).toHaveCount(0);
    await expect(lead).toBeFocused();
    await expect(saved).toHaveCount(2);
    await saved.first().locator('button').press('Enter');
    await expect(saved).toHaveCount(1);
    await expect(saved.locator('button')).toBeFocused();
    await page.locator('#reading-overlay').click({ position: { x: 4, y: 220 } });
    await expect(right).toHaveJSProperty('inert', true);
    if (width === 390) {
      await shelf.tap();
      if (!gecko) {
        // Even a drag past the release threshold must spring back on OS cancellation.
        const input = await page.context().newCDPSession(page);
        for (const x of [70, 130, 215, 285]) {
          await input.send('Input.dispatchTouchEvent', {
            type: x === 70 ? 'touchStart' : 'touchMove',
            touchPoints: [{ x, y: 165 }],
          });
        }
        await expect(right).toHaveAttribute('data-dragging', '');
        await input.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
        await input.detach();
        await expect(right).not.toHaveAttribute('data-dragging', '');
        await expect(right).toHaveAttribute('data-state', 'open');
      }
      await lead.tap();
      await expect(right).toHaveJSProperty('inert', true);
      await expect(page.locator('#home-featured-heading')).toBeInViewport();
      await page.goto(`${origin}/post/empty-months/`, { waitUntil: 'networkidle' });
      await menu.tap();
      await expect(left.locator('[data-sider-segmented]')).toBeVisible();
      await expect(left.locator('[data-slot-type="directory"] .toc-container')).toBeVisible();
      await key('Escape');
      await expect(page.locator('article.prose')).toBeVisible();
    }
    if (width === 993) {
      await page.setViewportSize({ width: 992, height: 720 });
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator('#mobile-menu-container button').press('Enter');
      await expect(left).toHaveAttribute('data-state', 'open');
      await page.setViewportSize({ width: 993, height: 720 });
      await expect(menu).toBeFocused();
      await expect(left).toHaveJSProperty('inert', true);
    }
    console.log(width, locale || '/zh', 'navigation and local reading passed');
    await page.close();
  }

  const plain = await browser.newPage({ javaScriptEnabled: false });
  await serveDist(plain);
  await plain.goto(`${origin}/`);
  await plain.locator('[data-reading-button]').click();
  expect(new URL(plain.url()).pathname).toMatch(/^\/shelf\/?$/);
  await plain.close();
  expect(errors).toEqual([]);
  console.log('Drawer checks passed, including the static shelf link.');
} finally {
  await browser.close();
}
