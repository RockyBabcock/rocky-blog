// Check the browser's actual snapshot boundary. Testing only the settled DOM
// would miss a return which flies to the wrong edition and corrects itself later.
import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];

async function open(path, width, reduced = false, javaScriptEnabled = true) {
  const mobile = width < 500;
  const page = await browser.newPage({
    viewport: { width, height: 860 },
    isMobile: mobile,
    hasTouch: mobile,
    javaScriptEnabled,
    colorScheme: mobile ? 'dark' : 'light',
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(15000);
  page.on('pageerror', (error) => errors.push(error.message));
  await serveDist(page);
  await page.addInitScript(() => {
    window.snapshots = [];
    const plate = () =>
      [...document.querySelectorAll('[data-photo-key]')].find((el) => el.style.viewTransitionName === 'journal-photo');
    document.addEventListener('astro:before-swap', ({ viewTransition }) => {
      const shot = { from: plate()?.dataset.photoKey };
      viewTransition.ready.then(
        () => {
          shot.to = plate()?.dataset.photoKey;
          shot.scroll = scrollY;
          shot.effects = document.getAnimations().map((animation) => animation.animationName);
        },
        () => {},
      );
      viewTransition.finished.then(() => window.snapshots.push(shot));
    });
  });
  await page.goto(origin + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function snapshot(page, number, slug, reduced) {
  await page.waitForFunction((i) => window.snapshots.length >= i, number);
  const shot = await page.evaluate((i) => window.snapshots[i - 1], number);
  if (reduced) {
    expect(shot.from).toBeUndefined();
    expect(shot.to).toBeUndefined();
  } else {
    expect(shot.from).toBe(slug);
    expect(shot.to).toBe(slug);
    expect(shot.effects).toContain('resolve-print');
    expect(shot.effects).toContain('leave-print');
    expect(shot.effects).toContain(number % 2 ? 'set-origin' : 'lift-cover-type');
  }
  return shot.scroll;
}

async function read(page, link, label, { touch = false, reduced = false, back = false, forward = false } = {}) {
  const source = page.url();
  const target = await link.getAttribute('href');
  const slug = target.split('/').filter(Boolean).pop();
  await link.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await link.focus();
  await page.waitForTimeout(600);
  const offset = await page.evaluate(() => scrollY);
  if (touch) await link.tap();
  else await link.press('Enter');
  const slip = page.locator('[data-previous-edition]');
  await expect(slip).toBeVisible();
  await snapshot(page, 1, slug, reduced);
  await expect(slip).toHaveAttribute('href', source);
  await expect(slip).toHaveAccessibleName(label);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(
    await slip.evaluate(
      (el) => document.querySelector('.article-imprint').getBoundingClientRect().top - el.getBoundingClientRect().bottom,
    ),
  ).toBeGreaterThan(0);
  const checkReturn = async (n) => {
    const position = await snapshot(page, n, slug, reduced);
    if (!reduced) expect(Math.abs(position - offset)).toBeLessThanOrEqual(3);
    await expect(page).toHaveURL(source);
    await expect(link).toHaveAttribute('href', target);
    await expect(link).toBeFocused();
    expect(Math.abs((await page.evaluate(() => scrollY)) - offset)).toBeLessThanOrEqual(3);
  };
  if (back) await page.goBack();
  else if (touch) await slip.tap();
  else await slip.press('Enter');
  await checkReturn(2);
  if (forward) {
    await page.goForward();
    await snapshot(page, 3, slug, reduced);
    await expect(slip).toHaveAccessibleName(label);
    await slip.click();
    await checkReturn(4);
  }
  console.log('Verified both directions', source, target, offset);
  await page.close();
}

try {
  const category = await open('/categories/', 1440);
  await category.locator('[data-proof]:visible').nth(2).click();
  await read(category, category.locator('.album-link:visible'), /回到分类.*03/, { back: true, forward: true });

  const tags = await open('/tags/', 390);
  await tags.locator('[data-tag="astro"] button').tap();
  await tags.locator('[data-pair="markdown"]').tap();
  await read(tags, tags.locator('a.tag-result:visible').first(), /回到标签.*Astro × Markdown/, { touch: true });

  for (const reduced of [false, true]) {
    const archive = await open(reduced ? '/fr/archives/' : '/archives/', reduced ? 320 : 1440, reduced);
    await archive.locator('.archive-caption [data-step="1"]').click();
    const period = await archive.locator('[data-viewing]').getAttribute('data-period-target');
    expect(period).toMatch(/^month-\d{4}-\d{2}$/);
    await read(archive, archive.locator('[data-slide-link]'), new RegExp(period.slice(6)), { touch: reduced, reduced });
  }

  const home = await open('/ja/', 768);
  await read(home, home.locator('.featured-lead-card:not([inert]) a:has(h3)').first(), /ピックアップ/);
  for (const enabled of [true, false]) {
    const direct = await open('/post/markdown-pipeline/', 320, true, enabled);
    await expect(direct.locator('.article-cover')).toBeVisible();
    await expect(direct.locator('[data-previous-edition]')).toBeHidden();
    await direct.close();
  }
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
