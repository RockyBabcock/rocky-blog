import assert from 'node:assert/strict';
import test from 'node:test';
import { type ReadingTopic, readingPath } from './reading-path';

const subject = (slug: string, tags: string[] = [], categories: string[] = [], locked = false): ReadingTopic => ({
  slug,
  tags,
  categories,
  protected: locked,
});
const current = subject('article', ['Astro', 'CSS'], ['web', 'styles']);

test('ranks unique shared tags before category depth and preserves publication order on ties', () => {
  const posts = [
    subject('category', [], current.categories),
    subject('first', ['css', 'CSS']),
    subject('second', ['astro']),
    subject('pair', ['CSS', 'Astro']),
  ];
  const result = readingPath(current, posts);
  assert.deepEqual(
    result.map((r) => r.post.slug),
    ['pair', 'first', 'second'],
  );
  assert.equal(result[1].shared, 1);
  assert.deepEqual(result[0].reason, { kind: 'tag', label: 'Astro' });
  assert.deepEqual(readingPath(current, posts), result);
  assert.equal(posts[0].slug, 'category');
});

test('matches only category prefixes and gives unrelated articles an honest recent label', () => {
  const posts = [
    subject('other', [], ['film', 'styles']),
    subject('parent', [], ['web']),
    subject('leaf', [], ['web', 'styles', 'queries']),
  ];
  assert.deepEqual(
    readingPath(current, posts).map((r) => r.reason),
    [{ kind: 'category', label: 'styles' }, { kind: 'category', label: 'web' }, { kind: 'latest' }],
  );
});

test('excludes self, duplicates and protected posts without manufacturing extra results', () => {
  const post = subject('one', ['css']);
  assert.deepEqual(
    readingPath(current, [current, subject('locked', ['astro'], [], true), post, post]).map((r) => r.post.slug),
    ['one'],
  );
  assert.deepEqual(readingPath(current, [current]), []);
});
