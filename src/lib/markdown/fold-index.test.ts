import assert from 'node:assert/strict';
import test from 'node:test';
import { foldStorageKey, readFoldIds } from '../folds';
import { foldIndex } from './fold-index';

test('only direct, generated fold targets from published HTML reach the shelf', () => {
  const html = `
    <p data-fold-target id="p-first">Line <strong>one</strong><br>and &amp; <em>two</em>.</p>
    <h2 id="intro">Intro</h2>
    <p data-fold-target id="p-second">A <code>call()</code> here.</p>
    <details><h2 id="skip">Nested</h2><p data-fold-target id="p-skip">Inside a component</p></details>
    <p id="p-no">Unmarked</p><p data-fold-target id="custom">Manual ID</p>
    <div data-encrypted><p data-fold-target id="p-nested">Private</p></div>
    <p data-fold-target id="p-second-2">A <code>call()</code> here.</p>
    <h3 id="end">End</h3><p data-fold-target id="p-last">${'🦉'.repeat(40)}</p>`;
  assert.deepEqual(foldIndex(html), [
    ['p-first', '', 'Line one and & two.'],
    ['p-second', 'intro', 'A call() here.'],
    ['p-second-2', 'intro', 'A call() here.'],
    ['p-last', 'end', `${'🦉'.repeat(28)}…`],
  ]);
  assert.deepEqual(foldIndex(undefined), []);
});

test('the article and shelf share the existing locale-specific key, tolerating partial or corrupt storage', () => {
  assert.equal(foldStorageKey('zh', 'a'), 'rocky-blog:folds:v1:zh:a');
  assert.notEqual(foldStorageKey('fr', 'a'), foldStorageKey('zh', 'a'));
  for (const value of [null, '', '{', '{}', '"text"']) assert.equal(readFoldIds(value).size, 0);
  assert.deepEqual([...readFoldIds('["p-b",42,"p-b","p-a",null]')], ['p-b', 'p-a']);
});
