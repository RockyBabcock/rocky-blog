import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildTimelinePreview, computeTagTiers, outputRidge, selectTopicPosts, splitLatestPosts } from './editorial';

describe('computeTagTiers', () => {
  it('sorts by frequency descending, breaks ties alphabetically, and assigns normalized tiers', () => {
    const result = computeTagTiers({
      css: 1,
      astro: 8,
      react: 5,
      vite: 1,
      typescript: 5,
    });

    assert.deepEqual(
      result.map((t) => [t.name, t.count, t.tier]),
      [
        ['astro', 8, 3],
        ['react', 5, 2],
        ['typescript', 5, 2],
        ['css', 1, 1],
        ['vite', 1, 1],
      ],
    );
  });

  it('respects limit and ignores non-positive counts', () => {
    const result = computeTagTiers({ a: 0, b: -2, c: 4, d: 3, e: 2 }, 2);
    assert.deepEqual(
      result.map((t) => t.name),
      ['c', 'd'],
    );
  });

  it('handles uniform counts gracefully without NaN', () => {
    const single = computeTagTiers({ solo: 1, other: 1 });
    assert.deepEqual(
      single.map((t) => t.tier),
      [1, 1],
    );
    const multi = computeTagTiers({ a: 3, b: 3 });
    assert.deepEqual(
      multi.map((t) => t.tier),
      [2, 2],
    );
  });
});

describe('splitLatestPosts', () => {
  it('splits posts into visual cards and compact editorial rows cleanly', () => {
    const { featuredCards, compactRows } = splitLatestPosts([1, 2, 3, 4, 5], 3);
    assert.deepEqual(featuredCards, [1, 2, 3]);
    assert.deepEqual(compactRows, [4, 5]);
  });

  it('returns empty compact rows when fewer posts than visualCardCount', () => {
    const { featuredCards, compactRows } = splitLatestPosts(['a', 'b'], 3);
    assert.deepEqual(featuredCards, ['a', 'b']);
    assert.deepEqual(compactRows, []);
  });
});

describe('buildTimelinePreview', () => {
  it('slices across years up to maxItems while preserving real yearly totals', () => {
    const preview = buildTimelinePreview(
      [
        { year: 2026, posts: ['p1', 'p2', 'p3'] },
        { year: 2025, posts: ['p4', 'p5', 'p6', 'p7'] },
        { year: 2024, posts: ['p8'] },
      ],
      5,
    );

    assert.deepEqual(preview, [
      { year: 2026, totalInYear: 3, posts: ['p1', 'p2', 'p3'] },
      { year: 2025, totalInYear: 4, posts: ['p4', 'p5'] },
    ]);
  });

  it('skips empty year groups and handles zero limit', () => {
    assert.deepEqual(
      buildTimelinePreview(
        [
          { year: 2026, posts: [] },
          { year: 2025, posts: ['x'] },
        ],
        3,
      ),
      [{ year: 2025, totalInYear: 1, posts: ['x'] }],
    );
    assert.deepEqual(buildTimelinePreview([{ year: 2026, posts: ['x'] }], 0), []);
  });
});

describe('selectTopicPosts', () => {
  const posts = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id }));
  it('gives a child its latest articles without repeating them on the parent or reordering the input', () => {
    const topics = [
      { link: 'note', posts },
      { link: 'note/css', posts: posts.slice(0, 4) },
    ];
    const picks = selectTopicPosts(topics);
    assert.deepEqual(picks.get('note/css'), posts.slice(0, 3));
    assert.deepEqual(picks.get('note'), posts.slice(3));
    assert.equal(topics[0].link, 'note');
    assert.equal(posts.length, 6);
  });

  it('prefers a shorter unique list but keeps a fully overlapping subject usable', () => {
    const picks = selectTopicPosts([
      { link: 'notes', posts: posts.slice(0, 4) },
      { link: 'notes/web', posts: posts.slice(0, 3) },
      { link: 'notes/web/css', posts: posts.slice(0, 3) },
    ]);
    assert.deepEqual(picks.get('notes'), [posts[3]]);
    assert.deepEqual(picks.get('notes/web'), posts.slice(0, 3));
  });
});

describe('outputRidge', () => {
  it('keeps a common scale across years with exact positions for quiet months', () => {
    const counts = Array.from({ length: 12 }, (_, i) => (i === 0 ? 2 : i === 11 ? 4 : 0));
    const { heights, path } = outputRidge(counts, 4);
    assert.equal(heights[0], 40);
    assert.equal(heights[1], 0);
    assert.equal(heights[11], 80);
    assert.match(path, / 50 50 C/);
    assert.match(path, / 1150 10 C.*1200 90$/);
    assert.doesNotMatch(outputRidge([0], 0).path, /NaN|Infinity/);
  });
});
