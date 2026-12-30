import { chromium, expect } from '@playwright/test';
import { origin, serveDist } from './static-preview.mjs';

async function swipe(page, x, y, dx, dy = 0) {
  const touch = await page.context().newCDPSession(page);
  for (let i = 0; i <= 6; i++) {
    await touch.send('Input.dispatchTouchEvent', {
      type: i === 0 ? 'touchStart' : 'touchMove',
      touchPoints: [{ x: x + (dx * i) / 6, y: y + (dy * i) / 6 }],
    });
  }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await touch.detach();
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const errors = [];
const article = '/post/container-queries';
const open = async (width, route) => {
  const page = await browser.newPage({
    viewport: { width, height: 880 },
    hasTouch: width < 500,
    isMobile: width < 500,
    reducedMotion: width < 500 ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(8500);
  page.on('pageerror', (e) => errors.push(e.message));
  await serveDist(page);
  await page.goto(origin + route);
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const center = (target) => target.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
const position = (page) =>
  page.evaluate(() =>
    JSON.parse(localStorage.getItem('rocky-blog:reading-history:v1') ?? '{}').entries?.find(
      (entry) => entry.slug === 'container-queries',
    ),
  );

try {
  for (const width of [1440, 390]) {
    const page = await open(width, article);
    const folio = page.locator('[data-folio="follow"]');
    const choices = folio.locator('[data-plate-select]');
    await center(folio);
    await expect(page.locator('astro-island[component-url*="ReadingFolio"]')).not.toHaveAttribute('ssr', '');
    await expect(choices).toHaveCount(3);
    await expect(folio.locator('.folio-caption')).toContainText('#');
    const current = folio.locator('[data-folio-open]');
    const firstSlug = await choices.first().getAttribute('data-plate-select');
    expect(firstSlug).not.toBe('container-queries');
    await expect(current).toHaveAttribute('href', `/post/${firstSlug}`);
    const height = await folio.evaluate((el) => el.offsetHeight);
    if (width > 500) {
      await choices.last().hover();
      await expect(choices.last()).toHaveAttribute('aria-pressed', 'true');
      await choices.last().press('ArrowRight');
      await expect(choices.first()).toBeFocused();
      await choices.first().press('ArrowRight');
      await expect(choices.nth(1)).toBeFocused();
    } else {
      const print = folio.locator('.folio-print');
      await center(print);
      const bounds = await print.boundingBox();
      await swipe(page, 270, bounds.y + 65, -160);
      await expect(folio.locator('img[data-current=true]')).toHaveCSS('animation-name', 'none');
    }
    await expect(choices.nth(1)).toHaveAttribute('aria-pressed', 'true');
    expect(await folio.evaluate((el) => el.offsetHeight)).toBe(height);
    const slug = await choices.nth(1).getAttribute('data-plate-select');
    await expect(current).toHaveAttribute('href', `/post/${slug}`);
    const photo = await folio.locator('img[data-current=true]').getAttribute('src');
    const save = folio.locator('[data-save-article-btn]');
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    await page.waitForLoadState('networkidle');
    await folio.locator('.folio-head a').click();
    await expect(page.locator('[data-shelf-card] img')).toHaveAttribute('src', photo);
    await expect(page.locator('[data-folio=waiting] [data-folio-open]')).toHaveAttribute('href', `/post/${slug}`);
    await page.locator('[data-shelf-layout=list]').click();
    const search = page.locator('[data-shelf-search]');
    await search.fill('不存在的题目');
    await expect(page.locator('[data-shelf-no-matches]')).toBeVisible();
    await page.locator('[data-shelf-no-matches] button').click();
    await search.fill(slug);
    await page.locator('[data-shelf-sort]').selectOption('read-desc');
    // Catch an immediate Back while the article's React islands are still committing.
    const slow = process.env.CONTINUITY_SLOW_BACK === '1' ? await page.context().newCDPSession(page) : null;
    await slow?.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.locator('[data-shelf-card] h2 a').click();
    await page.waitForURL((url) => url.pathname.includes(slug));
    await page.locator('[data-reading-post]').waitFor();
    await page.waitForFunction(() => !document.querySelector('astro-island[ssr][component-url*="FloatingGroup"]'));
    await page.goBack();
    if (slow) {
      await slow.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      await slow.detach();
    }
    await expect(search).toHaveValue(slug);
    await expect(page.locator('[data-shelf-list]')).toHaveAttribute('data-layout', 'list');
    await expect(page.locator('[data-shelf-sort]')).toHaveValue('read-desc');
    await page.locator('[data-shelf-quick]').click();
    await expect(page.locator('[data-shelf-quick]')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.locator('[data-shelf-clear-trigger]').click();
    await page.locator('[data-shelf-clear-confirm]').click();
    await expect(page.locator('[data-shelf-empty]')).toBeVisible();
    await page.close();
    console.log('Photo, bookmark, shelf filters and return passed at', width);
  }
  // Clearing bookmarks leaves reading history alone. Verify onboarding in a fresh browser.
  const fresh = await open(390, '/shelf');
  const sample = fresh.locator('[data-folio=sample]');
  await sample.locator('[data-save-article-btn]').click();
  await expect(sample.locator('[data-plate-select]')).toHaveCount(3);
  await expect(fresh.locator('[data-shelf-card]')).toHaveCount(1);
  await fresh.close();

  const page = await open(390, article);
  const section = page.locator('article.prose h2[id="基本用法"]');
  await expect(section).toBeVisible();
  await section.evaluate((el) =>
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 112 + 25, behavior: 'instant' }),
  );
  await expect.poll(async () => (await position(page))?.anchor?.id).toBe('基本用法');
  const saved = await position(page);
  await page.goto(`${origin}/shelf`);
  await page.setViewportSize({ width: 1360, height: 850 });
  await expect(page.locator('[data-shelf-empty]')).toBeVisible();
  const resume = page.locator('[data-folio=resume]');
  await expect(resume.locator('.folio-section')).toContainText(saved.anchor.id);
  await resume.locator('[data-folio-open]').click();
  await page.waitForURL((url) => url.pathname.includes(article) && !url.search);
  await expect(section).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  const drift = () =>
    section.evaluate((el, fraction) => {
      const headings = Array.from(el.parentElement.querySelectorAll(':scope > :is(h2,h3)[id]'));
      const start = el.getBoundingClientRect().top;
      const end = headings[headings.indexOf(el) + 1].getBoundingClientRect().top;
      return Math.abs(start + (end - start) * fraction - 112);
    }, saved.anchor.fraction);
  await expect.poll(drift).toBeLessThan(3);
  await expect.poll(async () => Math.abs((await position(page)).scrollY - saved.scrollY)).toBeGreaterThan(20);
  expect(await drift()).toBeLessThan(3);
  console.log('Unbookmarked reading restored across reflow. Drift in pixels', await drift());
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
