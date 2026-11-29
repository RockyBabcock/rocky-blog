import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { filterNavItems, getValidExternalNavUrl } from '../utils';
import { DEFAULT_ROUTERS } from './routes';
import {
  BUILT_IN_COVERS,
  buildSeoConfig,
  normalizeDefaultCoverList,
  normalizeExternalNavUrl,
  normalizeI18nConfig,
  normalizeIcpConfig,
  normalizeNavigation,
  normalizeSocialConfig,
} from './site-sections';

function createWarnCollector() {
  const warnings: string[] = [];
  return { warnings, warn: (msg: string) => warnings.push(msg) };
}

describe('site-sections normalizers', () => {
  it('validates social config entries and skips malformed entries with warnings', () => {
    const { warnings, warn } = createWarnCollector();
    assert.deepEqual(normalizeSocialConfig(undefined, warn), {});
    assert.deepEqual(
      normalizeSocialConfig(
        {
          github: { url: ' https://github.com/test ', icon: ' ri:github-fill ', color: ' #000 ' },
          noColor: { url: 'https://example.com', icon: 'ri:global-line' },
          missingUrl: { icon: 'ri:twitter-fill' },
          badShape: 'not-an-object',
        },
        warn,
      ),
      {
        github: { url: 'https://github.com/test', icon: 'ri:github-fill', color: '#000' },
        noColor: { url: 'https://example.com', icon: 'ri:global-line', color: '' },
      },
    );
    assert.equal(warnings.length, 2);
  });

  it('normalizes ICP config from string shorthand or object', () => {
    assert.equal(normalizeIcpConfig(undefined), undefined);
    assert.equal(normalizeIcpConfig('   '), undefined);
    assert.deepEqual(normalizeIcpConfig('粤ICP备12345号'), { text: '粤ICP备12345号' });
    assert.deepEqual(normalizeIcpConfig({ text: '粤ICP备12345号', link: 'https://beian.miit.gov.cn/' }), {
      text: '粤ICP备12345号',
      link: 'https://beian.miit.gov.cn/',
    });
  });

  it('validates defaultCoverList items and falls back to 21 built-in covers when empty', () => {
    const { warnings, warn } = createWarnCollector();
    assert.equal(normalizeDefaultCoverList(undefined, warn).length, 21);
    assert.deepEqual(normalizeDefaultCoverList([], warn), [...BUILT_IN_COVERS]);
    assert.deepEqual(normalizeDefaultCoverList(['/custom.webp', '', 123], warn), ['/custom.webp']);
    assert.equal(warnings.length, 2);
  });

  it('validates navigation items recursively and skips entries lacking label or destination', () => {
    const { warnings, warn } = createWarnCollector();
    assert.deepEqual(normalizeNavigation(undefined, warn), DEFAULT_ROUTERS);
    assert.deepEqual(normalizeNavigation([], warn), DEFAULT_ROUTERS);

    const nav = normalizeNavigation(
      [
        { name: 'Home', nameKey: 'nav.home', path: '/', icon: 'ri:home-line' },
        {
          name: 'Posts',
          children: [{ name: 'Tags', path: '/tags' }, { name: 'BrokenChild' }],
        },
        { path: '/no-label' },
        { name: 'NoPathNoChildren' },
      ],
      warn,
    );

    assert.deepEqual(nav, [
      { name: 'Home', nameKey: 'nav.home', path: '/', icon: 'ri:home-line' },
      { name: 'Posts', children: [{ name: 'Tags', path: '/tags' }] },
    ]);
    assert.equal(warnings.length, 3);
  });

  it('falls back to DEFAULT_ROUTERS when all navigation items are invalid', () => {
    const { warnings, warn } = createWarnCollector();
    assert.deepEqual(normalizeNavigation([{ name: 'Broken' }], warn), DEFAULT_ROUTERS);
    assert.equal(warnings.length, 2);
  });

  it('preserves external project navigation items with null/omitted URL cleanly and validates http(s) URLs', () => {
    const { warnings, warn } = createWarnCollector();

    assert.equal(normalizeExternalNavUrl(null, 'navigation[0]', warn), null);
    assert.equal(normalizeExternalNavUrl(undefined, 'navigation[0]', warn), null);
    assert.equal(
      normalizeExternalNavUrl(' https://worldsignal.org/app ', 'navigation[1]', warn),
      'https://worldsignal.org/app',
    );
    assert.equal(normalizeExternalNavUrl('http://localhost:8080/home', 'navigation[2]', warn), 'http://localhost:8080/home');
    assert.deepEqual(warnings, []);

    const nav = normalizeNavigation(
      [
        { name: 'Homepage', nameKey: 'nav.projectHomepage', external: true, url: null, icon: 'ri:home-4-line' },
        { name: 'WorldSignal', nameKey: 'nav.worldSignal', external: true, icon: 'ri:global-line' },
        { name: 'LiveApp', external: true, url: 'https://live.example.org/dashboard' },
      ],
      warn,
    );

    assert.deepEqual(nav, [
      { name: 'Homepage', nameKey: 'nav.projectHomepage', external: true, url: null, icon: 'ri:home-4-line' },
      { name: 'WorldSignal', nameKey: 'nav.worldSignal', external: true, url: null, icon: 'ri:global-line' },
      { name: 'LiveApp', external: true, url: 'https://live.example.org/dashboard' },
    ]);
    assert.deepEqual(warnings, []);
  });

  it('warns and degrades malformed or unsafe external URLs safely to null', () => {
    const { warnings, warn } = createWarnCollector();
    const badInputs: unknown[] = [
      'javascript:alert(1)',
      'mailto:test@example.com',
      'data:text/html,hi',
      '/relative/path',
      'not a url',
      '   ',
      123,
    ];

    for (const input of badInputs) {
      assert.equal(normalizeExternalNavUrl(input, 'navigation[x]', warn), null);
    }
    assert.equal(warnings.length, badInputs.length);

    const degraded = normalizeNavigation([{ name: 'Unsafe', external: true, url: 'javascript:void(0)' }], warn);
    assert.deepEqual(degraded, [{ name: 'Unsafe', external: true, url: null }]);
    assert.equal(warnings.length, badInputs.length + 1);
  });

  it('preserves external items in filterNavItems and validates runtime external URLs', () => {
    const items = [
      { name: 'Home', path: '/' },
      { name: 'DisabledSeries', path: '/disabled-series' },
      { name: 'Homepage', nameKey: 'nav.projectHomepage', external: true, url: null },
      { name: 'WorldSignal', nameKey: 'nav.worldSignal', external: true, url: 'https://worldsignal.example/feed' },
    ];

    const filtered = filterNavItems(items, new Set(['disabled-series']), new Set(), new Set(['/']));
    assert.deepEqual(
      filtered.map((item) => item.name),
      ['Home', 'Homepage', 'WorldSignal'],
    );

    assert.equal(getValidExternalNavUrl({ external: true, url: null }), null);
    assert.equal(getValidExternalNavUrl({ external: true, url: 'javascript:alert(1)' }), null);
    assert.equal(getValidExternalNavUrl({ external: true, url: '/relative' }), null);
    assert.equal(
      getValidExternalNavUrl({ external: true, url: 'https://worldsignal.example/feed' }),
      'https://worldsignal.example/feed',
    );
  });

  it('validates i18nConfig locales, deduplicates codes, and checks defaultLocale', () => {
    const { warnings, warn } = createWarnCollector();
    assert.deepEqual(
      normalizeI18nConfig(
        {
          defaultLocale: 'fr',
          locales: [
            { code: 'zh', label: '中文' },
            { code: 'zh', label: 'Duplicate' },
            { code: 'en', label: 'English', enabled: true },
          ],
        },
        warn,
      ),
      {
        defaultLocale: 'zh',
        locales: [
          { code: 'zh', label: '中文' },
          { code: 'en', label: 'English', enabled: true },
        ],
      },
    );
    assert.equal(warnings.length, 2);
  });

  it('builds SEO title, keywords, and url consistently', () => {
    assert.deepEqual(
      buildSeoConfig({
        title: 'Rocky Blog',
        alternate: 'rocky-blog',
        subtitle: 'Notes',
        description: 'Desc',
        keywords: ['Astro', 'Blog'],
        site: 'https://example.com',
      }),
      {
        title: 'rocky-blog = Rocky Blog = Notes',
        description: 'Desc',
        keywords: 'Astro,Blog',
        url: 'https://example.com',
      },
    );
    assert.equal(
      buildSeoConfig({ title: 'Only Title', description: undefined, keywords: undefined, site: 'https://example.com' }).title,
      'Only Title',
    );
  });
});
