import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTagsWithArchives, hasTagArchive, tagTier, tierTags } from './index-tags';
import { buildTagPath, displayTag, getAllTags, getTagArchiveEntries, toTagParam } from './tags';

test('only tags used by multiple posts receive archive routes', () => {
  assert.deepEqual(getTagsWithArchives({ 我推的孩子: 1, 观后感: 1, Astro: 2, CSS: 3 }), ['Astro', 'CSS']);
});

test('archive threshold can be raised without hiding tags from the tag index', () => {
  assert.deepEqual(getTagsWithArchives({ single: 1, twice: 2, often: 4 }, 3), ['often']);
  assert.deepEqual(getTagsWithArchives({}), []);
});

test('log tiers keep a few staple tags prominent and the long tail calm', () => {
  assert.deepEqual(
    [1, 2, 4, 5, 8, 12, 26, 35, 61].map((count) => tagTier(count, 61)),
    [0, 1, 1, 2, 2, 3, 3, 4, 4],
  );
});
test('equal counts share a tier, name breaks ties, empty and uniform clouds are safe', () => {
  assert.deepEqual(tierTags({}), []);
  assert.deepEqual(
    tierTags({ z: 1, a: 1 }).map(({ tag, tier }) => [tag, tier]),
    [
      ['a', 0],
      ['z', 0],
    ],
  );
  assert.deepEqual(
    tierTags({ z: 5, a: 5 }).map(({ tag, tier }) => [tag, tier]),
    [
      ['a', 4],
      ['z', 4],
    ],
  );
  assert.deepEqual(
    tierTags({ a: 2, b: 2, c: 20 }).map(({ tier }) => tier),
    [4, 1, 1],
  );
});

test('tag counts include each tag at most once per post, ignoring case', () => {
  const posts = [{ data: { tags: ['Astro', 'astro', 'CSS'] } }, { data: { tags: ['ASTRO', 'css'] } }] as unknown as Parameters<
    typeof getAllTags
  >[0];

  assert.deepEqual(getAllTags(posts), { astro: 2, css: 2 });
});

test('link eligibility agrees with static routes, including missing and invalid counts', () => {
  const counts = { one: 1, two: 2, many: 8, invalid: Number.NaN, infinite: Number.POSITIVE_INFINITY };
  const routes = new Set(getTagsWithArchives(counts));
  for (const [tag, count] of Object.entries(counts)) {
    assert.equal(hasTagArchive(count), routes.has(tag));
  }
  assert.equal(hasTagArchive(undefined), false);
  assert.equal(hasTagArchive(2, 3), false);
});

test('tag links encode the same single segment used by static routes exactly once', () => {
  assert.equal(toTagParam('UI/UX'), 'ui-ux');
  assert.equal(buildTagPath('C#'), '/tags/c%23');
  for (const tag of ['UI/UX', 'C#', '学习 笔记', '100%', 'C++']) {
    assert.equal(decodeURIComponent(buildTagPath(tag).slice('/tags/'.length)), toTagParam(tag));
  }
});

test('only published archives can collide, and diagnostics identify both tags and locale', () => {
  assert.deepEqual(getTagArchiveEntries({ 'ui/ux': 2, 'ui-ux': 1 }, 'en'), [
    { params: { tag: 'ui-ux' }, props: { tag: 'ui/ux' } },
  ]);
  assert.throws(() => getTagArchiveEntries({ 'ui/ux': 2, 'ui-ux': 2 }, 'fr'), /\[fr\].*ui\/ux.*ui-ux/);
});

test('tag names matching object properties are counted as normal labels', () => {
  const posts = Array.from({ length: 2 }, () => ({ data: { tags: ['constructor', '__proto__'] } }));
  const counts = getAllTags(posts as unknown as Parameters<typeof getAllTags>[0]);
  assert.deepEqual(counts, { constructor: 2, ['__proto__']: 2 });
});

test('tag typography preserves route identity and unknown spellings', () => {
  for (const tag of ['Astro', 'ASTRO', 'astro']) {
    assert.equal(displayTag(tag), 'Astro');
    assert.equal(buildTagPath(displayTag(tag)), buildTagPath(tag));
  }
  assert.equal(displayTag('css'), 'CSS');
  assert.equal(displayTag('iOS'), 'iOS');
});
