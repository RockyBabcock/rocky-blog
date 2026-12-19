import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { auditSite } from './audit-links.mjs';

function fixture(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'rocky-site-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), content);
  }
  return () => auditSite(dir, 'https://blog.example');
}

test('checks locale directories, encoded tags, relative URLs and same-site metadata', (t) => {
  const scan = fixture(t, {
    'en/index.html': '<a href="tags/c%23?q=a#top">C#</a><link rel="canonical" href="https://blog.example/en/">',
    'en/tags/c#/index.html': '<img src="/img/p.webp"><a href="../../">Home</a>',
    'img/p.webp': '',
  });
  assert.deepEqual(scan(), { pages: 2, checked: 4, missing: new Map() });
});

test('groups missing targets by source, ignoring scripts, external URLs and code examples', (t) => {
  const scan = fixture(t, {
    'index.html': '<a href="/lost">x</a><img src="/lost"><script>let x = "<a href=fail>"</script>',
    'fr/index.html': '<link rel="alternate" href="/lost"><a href="//other.example/lost">x</a>&lt;img src="x"&gt;',
  });
  assert.deepEqual(scan().missing, new Map([['/lost', new Set(['index.html', 'fr/index.html'])]]));
});

test('malformed escapes do not stop the audit', (t) => {
  const scan = fixture(t, { 'index.html': '<a href="/%ZZ">x</a><script src="/missing.js"></script>' });
  assert.deepEqual([...scan().missing.keys()], ['/%ZZ', '/missing.js']);
});

test('an empty output directory cannot pass', (t) => {
  assert.throws(fixture(t, {}), /No HTML/);
});

test('checks local responsive image candidates and preload variants', (t) => {
  const scan = fixture(t, {
    'index.html': '<link rel="preload" imagesrcset="/a.webp 1x, /b.webp 2x"><img srcset="/c.avif 400w, /d.avif 800w">',
    'a.webp': '',
    'c.avif': '',
  });
  assert.deepEqual([...scan().missing.keys()], ['/b.webp', '/d.avif']);
});
