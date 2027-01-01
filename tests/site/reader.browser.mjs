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
try {
  for (const width of [320, 390, 768, 993, 1440]) {
    const touch = width <= 768;
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: width === 1440 ? 'no-preference' : 'reduce',
    });
    page.setDefaultTimeout(9000);
    const browserErrors = [];
    page.on('pageerror', (error) => browserErrors.push(error.message));
    await serveDist(page);
    if (width === 320) {
      await page.setViewportSize({ width, height: 568 });
      await page.goto(`${origin}/ja/`);
      await page.evaluate(() => document.fonts.ready);
      const cover = page.locator('.cover-hero');
      const initialHeight = (await cover.boundingBox()).height;
      const next = page.locator('.plate-dial [data-step="1"]');
      const plateCredit = page.locator('.plate-source:visible');
      for (const id of ['sculpted-sea-of-dunes', 'glacier-night-sky', 'matterhorn-alpenglow-clouds']) {
        await next.tap();
        await expect(plateCredit).toHaveAttribute('data-plate-id', id);
        expect((await cover.boundingBox()).height).toBe(initialHeight);
        const active = page.locator('#banner-box img:not(.plate-inactive)');
        expect(await active.evaluate((img) => img.currentSrc)).toContain(id);
        // The global reduced-motion reset leaves a 0.01 ms duration for transitionend handlers.
        const duration = await active.evaluate((img) => Number.parseFloat(getComputedStyle(img).transitionDuration));
        expect(duration).toBeLessThan(0.001);
      }

      await page.goto(`${origin}/fr/about/`);
      await page.evaluate(() => document.fonts.ready);
      const title = await page.locator('.cover-hero h1').boundingBox();
      const credit = await page.locator('.cover-photo-credit').boundingBox();
      expect(title.y).toBeGreaterThanOrEqual(64);
      expect(title.y + title.height).toBeLessThan(credit.y);
      await page.setViewportSize({ width, height: 900 });
    }
    await page.goto(`${origin}/fr/`);
    await expect(page.locator('.site-logo')).toHaveAttribute('href', '/fr/');
    await expect(page.locator('.hero-masthead-meta')).toHaveAttribute('href', '/fr/archives');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-to-content')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();

    await page.goto(`${origin}/`);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const archive = page.locator('.hero-masthead-meta');
    await expect(archive).toHaveAttribute('href', '/archives');
    await expect(archive).toContainText(/归档.*\d{4}.*共 \d+ 篇/);
    if (width === 320 || width === 1440) {
      const laptop = width === 1440;
      await page.setViewportSize(laptop ? { width: 1280, height: 720 } : { width, height: 568 });
      await expect.poll(() => archive.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(64);
      if (laptop) {
        const headline = page.locator('.featured-lead-card:not([inert]) h3');
        await expect(headline).toBeInViewport({ ratio: 1 });
      }
      await page.setViewportSize({ width, height: 900 });
    }
    const toolbar = page.getByRole('button', { name: '展开/收起工具栏' });
    await expect(toolbar).toHaveAttribute('aria-expanded', 'false');
    await toolbar.click();
    await expect(toolbar).toHaveAttribute('aria-expanded', 'true');
    await toolbar.click();
    await expect(page.locator('.topic-directory .topic-direct')).toHaveCount(4);
    // A complete year (including exactly seven entries) needs no overflow link.
    const years = page.locator('.editorial-timeline-year-group:visible');
    expect(await years.count()).toBeGreaterThan(0);
    for (const group of await years.all()) {
      const year = await group.getAttribute('data-period');
      const href = `/archives#year-${year}`;
      await expect(group.locator('.editorial-timeline-year-rail a')).toHaveAttribute('href', href);
      const entries = group.locator('[data-month-post]');
      const shown = await group.locator('[data-month-post]:visible').count();
      expect(shown).toBeGreaterThan(0);
      const tail = group.locator('.year-tail');
      if (shown < (await entries.count())) await expect(tail).toHaveAttribute('href', href);
      else await expect(tail).toHaveCount(0);
    }
    const shelf = page.locator('[data-reading-button]');
    await shelf.click();
    await expect(page.locator('#reading-drawer [data-rail-reading-history]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(shelf).toBeFocused();
    const menu = page.locator(touch ? '#mobile-menu-container button' : '[data-index-trigger]');
    await menu.focus();
    await menu.press('Enter');
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#close-drawer')).toBeFocused();
    await expect(page.locator('.journal-index a')).toHaveCount(5);
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement.closest('#mobile-drawer')))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(menu).toBeFocused();
    if (width === 390) {
      const source = page.locator('.plate-source:visible');
      await swipe(page, 300, 110, -175);
      await expect(source).toHaveAttribute('data-plate-id', 'sculpted-sea-of-dunes');
      await swipe(page, 60, 110, 185);
      await expect(source).toHaveAttribute('data-plate-id', 'matterhorn-alpenglow-clouds');
      // Wait for native inertial scrolling to settle before checking the auto-hiding header.
      await page.evaluate(() => {
        document.addEventListener(
          'scrollend',
          () => {
            document.body.dataset.swipeEnded = 'yes';
          },
          { once: true },
        );
      });
      await swipe(page, 130, 260, 2, -155);
      await expect(page.locator('body')).toHaveAttribute('data-swipe-ended', 'yes');
      await expect(source).toHaveAttribute('data-plate-id', 'matterhorn-alpenglow-clouds');
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
      await expect(shelf).not.toBeInViewport();
      await expect(toolbar).not.toBeInViewport();
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await expect(menu).toBeInViewport();
      await expect(shelf).toBeInViewport();
      await expect(toolbar).toBeInViewport();
      await menu.tap();
      await expect(page.locator('#mobile-drawer')).toBeInViewport();
      await swipe(page, 235, 220, -190);
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await shelf.tap();
      await expect(page.locator('#reading-drawer')).toBeInViewport();
      await swipe(page, 90, 220, 200);
      await expect(shelf).toHaveAttribute('aria-expanded', 'false');
    }
    const trigger = page.locator('[data-header-search]');
    await trigger.click();
    const input = page.locator('[data-search-input]');
    await expect(input).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement.closest('[data-search-dialog]')))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(page.locator('.paginator a button')).toHaveCount(0);
    if (width === 1440) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      const next = page.locator('.plate-dial [data-step="1"]');
      const source = page.locator('.plate-source:visible');
      await expect(page.locator('#banner-box img')).toHaveCount(1);
      await expect(source).toContainText('Sam Ferrara');

      // Failed decodes keep the last good image, source link and controls intact.
      await page.route('**/*sculpted-sea-of-dunes*', (route) => route.abort());
      await next.click();
      await expect(page.locator('.home-plates [role="status"]')).not.toBeEmpty();
      await expect(source).toContainText('Sam Ferrara');
      await page.unroute('**/*sculpted-sea-of-dunes*');
      await next.press('ArrowRight');
      await expect(source).toContainText('Chiara Ferroni');
      await expect(next).toBeFocused();
      await next.press('ArrowLeft');
      await expect(source).toContainText('Sam Ferrara');

      // A later intent wins even if the previous request resolves after it.
      await next.evaluate((button) => {
        if (!(button instanceof HTMLButtonElement)) throw new Error('Missing plate control');
        button.click();
        button.click();
      });
      await expect(source).toContainText('Caleb White');
      await expect(source).toHaveAttribute('href', /unsplash.com/);
      await expect(page.locator('#banner-box img:not(.plate-inactive)')).toHaveJSProperty('complete', true);
      await page.locator('.featured-lead-card:not([inert]) [data-bookmark-btn]').click();
      await expect(shelf.locator('.bookmark-total')).toHaveText('1');
      await page.locator('.featured-lead-card:not([inert]) h3').click();
      await page.waitForURL('**/post/**');
      await expect(page.locator('#banner-box img')).toHaveCount(1);
      await expect(page.locator('#banner-box img')).not.toHaveAttribute('src', /glacier-night-sky/);
      await shelf.click();
      const saved = page.locator('#reading-drawer [data-rail-reading-shelf] li');
      await expect(saved).toHaveCount(1);
      await expect(page.locator('[data-rail-reading-history] li')).toHaveCount(1);
      await page.locator('[data-clear-history]').click();
      await expect(page.locator('.confirm-history')).toBeVisible();
      await page.keyboard.press('Escape');
      await page.goBack();
      // Restore only this history entry. The article above keeps its own photograph.
      await expect(source).toContainText('Caleb White');
      await expect(page.locator('#banner-box img:not(.plate-inactive)')).toHaveAttribute('src', /glacier-night-sky/);
      await expect(page.locator('[data-frame="2"]')).toHaveAttribute('aria-pressed', 'true');
    }
    await menu.click();
    await page.locator('.journal-index a[href="#home-topics-heading"]').click();
    await expect(page.locator('#home-topics-heading')).toBeFocused();
    await expect(page.locator('#home-topics-heading')).toBeInViewport();
    await expect(page.locator('#mobile-drawer')).toHaveAttribute('data-state', 'closed');
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    if (width === 390 || width === 993 || width === 1440) {
      const topics = page.locator('[data-home-topics]');
      // Menu clicks use Playwright's mouse even in a touch-enabled context.
      await page.mouse.move(1, 1);
      const stage = topics.locator('.topic-stage').first();
      const turn = stage.locator('.topic-turn');
      const back = stage.locator('.topic-back');
      const all = topics.locator('[data-turn-all]');
      await expect.poll(() => stage.locator('img').evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
      await expect(back).toHaveJSProperty('inert', true);
      const height = (await topics.boundingBox()).height;
      if (touch) {
        await stage.tap({ position: { x: 60, y: 60 } });
        await expect(turn).toHaveAttribute('aria-expanded', 'true');
        await turn.tap();
      } else {
        // Check the state in the pointerenter event itself so a delayed flip fails.
        await stage.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.mouse.move(1, 1);
        await stage.evaluate((el) =>
          el.addEventListener(
            'pointerenter',
            () => {
              el.dataset.immediate = el.querySelector('.topic-turn').getAttribute('aria-expanded');
            },
            { once: true },
          ),
        );
        await stage.hover();
        await expect(stage).toHaveAttribute('data-immediate', 'true');
        await expect(turn).toHaveAttribute('aria-expanded', 'true');
        await page.mouse.move(1, 1);
      }
      await expect(turn).toHaveAttribute('aria-expanded', 'false');
      await turn.press('Enter');
      await expect(back).toHaveJSProperty('inert', false);
      await page.keyboard.press('Tab');
      await expect(back.locator('li a').first()).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(turn).toBeFocused();
      await expect(back).toHaveJSProperty('inert', true);
      await all.click();
      await expect(topics.locator('.topic-back:not([inert])')).toHaveCount(4);
      expect((await topics.boundingBox()).height).toBe(height);
      await all.click();
      await expect(topics.locator('.topic-back[inert]')).toHaveCount(4);
    }
    // The wide page retains its measure. Both drawers start outside the navigation.
    await expect(page.locator('#site-header [data-index-trigger], #site-header [data-reading-button]')).toHaveCount(0);
    if (width === 390 || width === 1440) {
      if (!touch) {
        await page.setViewportSize({ width: 2048, height: 1152 });
        const sheet = await page.locator('.journal-pages').boundingBox();
        const left = await page.locator('.margin-index').boundingBox();
        const right = await page.locator('.margin-reading').boundingBox();
        expect(left.x + left.width).toBeLessThan(sheet.x);
        expect(right.x).toBeGreaterThan(sheet.x + sheet.width);
        await page.locator('[data-margin-links] a[href="#home-series-heading"]').click();
        await expect(page.locator('[data-margin-links] [aria-current]')).toHaveAttribute('href', '#home-series-heading');
      }
      const band = page.locator('.series-exhibition-band').first();
      await band.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const issue = band.locator('.issue-proof:not([inert])');
      const count = await band.locator('[data-issue]').count();
      const latest = await issue.getAttribute('href');
      const print = band.locator('.issue-print:not([inert]) [data-photo-key]');
      const firstHeight = (await band.boundingBox()).height;
      if (touch) {
        const box = await print.boundingBox();
        await swipe(page, 90, box.y + 60, 185);
      } else {
        await band.locator('[data-issue="0"]').press('ArrowLeft');
        await expect(band.locator('[data-issue="1"]')).toBeFocused();
      }
      await expect(issue).not.toHaveAttribute('href', latest);
      await expect(band.locator('[data-issue="1"]')).toHaveAttribute('aria-pressed', 'true');
      expect((await band.boundingBox()).height).toBe(firstHeight);
      const href = await issue.getAttribute('href');
      const chapter = band.locator('.issue-contents nav:not([inert]) a').first();
      expect(await chapter.getAttribute('href')).toContain(`${href}#`);
      const key = await print.getAttribute('data-photo-key');
      await expect.poll(() => print.locator('img').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
      await page.evaluate(() => {
        document.addEventListener('astro:after-swap', () => {
          const matches = [...document.querySelectorAll('[data-photo-key]')].filter(
            (node) => node.style.viewTransitionName === 'journal-photo',
          );
          document.body.dataset.matchedPhoto = matches.map((node) => node.dataset.photoKey).join(',');
        });
      });
      await issue.click();
      await page.waitForURL('**/post/**');
      await expect(page.locator('body')).toHaveAttribute('data-matched-photo', touch ? '' : key);
      await expect(page.locator('.cover-hero')).toHaveAttribute('data-photo-key', key);
      await expect(page.locator('[data-series-context]')).toContainText(`第 ${count - 1} / ${count} 篇`);
      // Go back immediately on touch, including while the article islands are loading.
      if (!touch) {
        await expect
          .poll(() =>
            page
              .locator('.cover-hero img')
              .first()
              .evaluate((img) => img.naturalWidth),
          )
          .toBeGreaterThan(0);
      }
      await page.goBack();
      await expect(issue).toHaveAttribute('href', href);
      await expect(page.locator('body')).toHaveAttribute('data-matched-photo', touch ? '' : key);
      if (!touch) {
        await page.goto(`${origin}/post/getting-started`);
        await expect(page.locator('.margin-guide a')).toBeVisible();
        const summary = page.locator('.article-deck button');
        await expect(summary).toHaveAttribute('aria-expanded', 'true');
        await summary.click();
        await expect(summary).toHaveAttribute('aria-expanded', 'false');
        await summary.click();
        await expect(summary).toHaveAttribute('aria-expanded', 'true');
        // Establish a stable reference before measuring save and restore separately.
        await page.locator('#summary-panel-content').evaluate(async (panel) => {
          await document.fonts.ready;
          await Promise.all(panel.getAnimations().map((animation) => animation.finished));
          window.scrollTo({ top: 820, behavior: 'instant' });
        });
        await shelf.click();
        await expect
          .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('rocky-blog:reading-history:v1')).entries[0].scrollY))
          .toBe(820);
        await page.keyboard.press('Escape');
        await page.goto(`${origin}/`);
        await expect(page.locator('.margin-resume')).toHaveAttribute('href', /getting-started\?resume=1/);
        await page.locator('.margin-resume').click();
        await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(820);
        await page.evaluate(() =>
          document.querySelector('article.prose').scrollIntoView({ block: 'end', behavior: 'instant' }),
        );
        await shelf.click();
        await expect
          .poll(() =>
            page.evaluate(() => JSON.parse(localStorage.getItem('rocky-blog:reading-history:v1')).entries[0].progress),
          )
          .toBe(100);
      }
    }
    if (width === 1440 || width === 390) {
      await page.setViewportSize({ width, height: 900 });
      if (!touch) {
        await page.goto(`${origin}/post/container-queries`);
        await page.locator('article.prose').evaluate((node) => node.scrollIntoView({ block: 'end', behavior: 'instant' }));
        await expect
          .poll(() =>
            page.evaluate(() => JSON.parse(localStorage.getItem('rocky-blog:reading-history:v1')).entries[0].progress),
          )
          .toBe(100);
      }
      await page.goto(origin);
      await page.evaluate(() => document.fonts.ready);
      if (!touch) {
        const frames = page.locator('[data-frame]');
        await frames.nth(2).click();
        await expect(frames.nth(2)).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('.plate-source:visible')).toHaveAttribute('data-plate-id', 'glacier-night-sky');
        await page.locator('.margin-reading').hover();
        await expect(page.locator('.margin-book')).toBeVisible();
        await page.mouse.move(720, 430);
        await expect(page.locator('.margin-book')).toBeHidden();
        await expect(page.locator('[data-reading-state="container-queries"]')).toContainText('已读');
      }
      const choices = page.locator('[data-story]');
      const featured = page.locator('.featured-lead-card:not([inert])');
      const first = await featured.locator('h3').textContent();
      if (touch) await choices.nth(1).tap();
      else await choices.first().press('ArrowRight');
      await expect(choices.nth(1)).toHaveAttribute('aria-pressed', 'true');
      await expect(featured.locator('h3')).not.toHaveText(first);
      await expect(featured.locator('h3')).toHaveText(await choices.nth(1).locator('strong').textContent());
      const row = page.locator('[data-proof-row]').nth(1);
      const proof = page.locator('.writing-proof:not([hidden])');
      if (touch) await row.locator('.proof-toggle').tap();
      else await row.hover();
      await expect(proof.locator('[data-photo-key]')).toHaveAttribute(
        'href',
        await row.locator('.row-copy > a').getAttribute('href'),
      );
      if (touch) {
        const preview = proof.locator('.proof-read');
        const article = await preview.getAttribute('href');
        await preview.tap();
        await page.waitForURL('**/post/**');
        await page.goBack();
        await expect(preview).toHaveAttribute('href', article);
        await expect(choices.nth(1)).toHaveAttribute('aria-pressed', 'true');
        await row.locator('.proof-toggle').tap();
        await expect(proof).toHaveCount(0);
      }
      const year = page.locator('.ridge-controls button[data-year]').nth(2);
      const selected = await year.getAttribute('data-year');
      const timeline = page.locator('[data-home-timeline]');
      const list = timeline.locator('[data-month-post]:not([hidden])');
      const recent = await list.count();
      await year.click();
      await expect(timeline.locator('[data-period]:not([hidden])')).toHaveAttribute('data-period', selected);
      const months = timeline.locator('.ridge-plot:not([hidden]) button:enabled');
      const month = months.first();
      await month.click();
      await expect(month).toHaveAttribute('aria-pressed', 'true');
      await expect(timeline.locator('output')).toHaveText(await month.getAttribute('data-caption'));
      expect(await list.count()).toBeGreaterThan(0);
      expect(
        await list.evaluateAll((items) => items.every((item) => item.dataset.monthPost === items[0].dataset.monthPost)),
      ).toBe(true);
      await month.press('ArrowRight');
      await expect(months.nth(1)).toBeFocused();
      if (!touch) {
        const story = await list.first().getAttribute('href');
        await list.first().click();
        await page.waitForURL('**/post/**');
        await page.goBack();
        await expect(year).toHaveAttribute('aria-pressed', 'true');
        await expect(month).toHaveAttribute('aria-pressed', 'true');
        await expect(list.first()).toHaveAttribute('href', story);
      }
      await timeline.locator('[data-year=""]').click();
      await expect(list).toHaveCount(recent);
      if (touch) {
        const cover = featured.locator('figure');
        await cover.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
        const bounds = await cover.boundingBox();
        await swipe(page, 90, bounds.y + 55, 185);
        await expect(choices.first()).toHaveAttribute('aria-pressed', 'true');
      }
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    expect(browserErrors).toEqual([]);
    console.log(`Reader smoke test passed at ${width}px`);
    await page.close();
  }
} finally {
  await browser.close();
}
