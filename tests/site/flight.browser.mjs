// Check the browser's actual snapshot boundary. Testing only the settled DOM
// would miss a return which flies to the wrong edition and corrects itself later.
import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];

async function open(path, width, reduced = false, javaScriptEnabled = true) {
  const mobile = width < 500;
  const page = await browser.newPage({
    viewport: { width, height: width === 1280 ? 720 : width === 320 ? 568 : 860 },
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
    const print = () => {
      const node = plate();
      if (!node || node.matches('.cover-hero')) return;
      // A focused note straightens its rotated photo. Compare the link's
      // position and the untransformed print width across touch and keyboard.
      const note = node.closest('.note-side');
      const top = (note || node).getBoundingClientRect().top;
      return { note: !!note, top, width: node.offsetWidth };
    };
    document.addEventListener('astro:before-swap', ({ viewTransition }) => {
      const shot = { from: plate()?.dataset.photoKey, print: print() };
      viewTransition.ready.then(
        () => {
          shot.to = plate()?.dataset.photoKey;
          shot.scroll = scrollY;
          shot.print ??= print();
          const root = document.documentElement;
          shot.turn = root.dataset.photoTurn;
          shot.small = root.hasAttribute('data-photo-thumb');
          shot.motion = root.dataset.motion;
          shot.selection = !!plate()?.closest('.featured-lead-card, .album-link, .tag-result, .archive-calendar');
          const animations = document.getAnimations().filter((a) => a.effect?.pseudoElement?.startsWith('::view-transition'));
          shot.effects = animations.map((animation) => animation.animationName);
          shot.starts = Object.fromEntries(animations.map((a) => [a.animationName, a.effect.getTiming().delay]));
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
    const opening = number % 2 === 1;
    const original = await page.evaluate(() => window.snapshots[0].print);
    expect(shot.print.note).toBe(original.note);
    expect(Math.abs(shot.print.top - original.top)).toBeLessThanOrEqual(3);
    expect(Math.abs(shot.print.width - original.width)).toBeLessThanOrEqual(1);
    if (shot.motion === 'subtle') {
      expect(shot.turn).toBeUndefined();
      expect(shot.effects).not.toContain('resolve-print');
    } else {
      expect(shot.turn).toBe(opening ? 'open' : 'return');
      expect(shot.small).toBe(shot.print.width < 240);
      expect(shot.effects).toContain('resolve-print');
      expect(shot.effects).toContain('leave-print');
      expect(shot.effects).not.toContain('title-arrive');
      expect(shot.effects).not.toContain('title-depart');
      expect(shot.effects).toContain('unfold-page');
      expect(shot.effects).toContain(opening ? 'follow-print' : 'release-print');
      expect(shot.effects).toContain(opening ? 'set-origin' : 'lift-cover-type');
      if (!opening && shot.selection) expect(shot.effects).toContain('set-caption');
      if (opening) {
        expect(shot.starts['set-cover-type']).toBeLessThan(shot.starts['set-caption']);
        expect(shot.starts['set-caption']).toBeLessThan(shot.starts['set-origin']);
        expect(shot.starts['set-origin']).toBeLessThan(shot.starts['set-credit']);
      }
    }
  }
  await expect(page.locator('[data-photo-turn], [data-photo-thumb], [data-photo-flight], [data-return-print]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--print-travel'))).toBe('');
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
  // The source and the article are different documents. Verify navigation
  // independently of the slip's visibility (especially under CPU load).
  await page.waitForURL((url) => url.pathname.replace(/\/$/, '') === new URL(target, source).pathname.replace(/\/$/, ''));
  const slip = page.locator('[data-previous-edition]');
  await expect(slip).toBeVisible();
  await snapshot(page, 1, slug, reduced);
  await expect(slip).toHaveAttribute('href', source);
  await expect(slip).toHaveAccessibleName(label);
  expect((await slip.boundingBox()).height).toBeGreaterThanOrEqual(44);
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
    if (await link.evaluate((el) => el.matches('.note-side'))) {
      await expect(page.locator('[data-story="0"]')).toHaveAttribute('aria-pressed', 'true');
    }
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

  for (const [width, path, label] of [
    [768, '/ja/', /ピックアップ/],
    [1280, '/en/', /Featured/],
    [390, '/', /精选内容/],
    [1440, '/', /精选内容/],
  ]) {
    const home = await open(path, width);
    const second = home.locator('[data-story="1"]');
    if (width < 500) await second.tap();
    else await home.locator('[data-story="0"]').press('ArrowRight');
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    const title = home.locator('#story-1:not([inert]) a:has(h3)');
    await read(home, title, new RegExp(`${label.source}.*02 / 02`), { touch: width < 500 });
  }

  // The same slug also appears on the second side of the editor's note.
  // Its photo should return to that small print without changing the lead story.
  for (const width of [390, 1440]) {
    const note = await open('/', width);
    await read(note, note.locator('.note-side').last(), /回到首页/, { touch: width < 500, forward: width === 1440 });
  }

  const subtle = await open('/en/', 993);
  await subtle.evaluate(() => localStorage.setItem('site-motion-level', 'subtle'));
  await subtle.reload({ waitUntil: 'networkidle' });
  await expect(subtle.locator('html')).toHaveAttribute('data-motion', 'subtle');
  await read(subtle, subtle.locator('#story-0 a:has(h3)'), /Featured.*01 \/ 02/);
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
