import assert from 'node:assert/strict';
import test from 'node:test';
import type { Element, ElementContent } from 'hast';
import type { VFile } from 'vfile';
import { rehypeParagraphFolds } from './rehype-paragraph-folds';

const node = (tagName: string, ...children: ElementContent[]): Element => ({
  type: 'element',
  tagName,
  properties: {},
  children,
});
const text = (value: string): ElementContent => ({ type: 'text', value });
const run = (children: Element[], frontmatter = {}) =>
  rehypeParagraphFolds()({ type: 'root', children }, { data: { astro: { frontmatter } } } as VFile);

test('fold links survive other paragraphs, whitespace and inline formatting', () => {
  const para = node('p', text('高山 lake'));
  run([para]);
  const same = node('p', text('高山\n '), node('strong', text('lake')));
  const repeated = node('p', text('高山 lake'));
  run([node('p', text('Intro')), same, repeated]);
  assert.match(String(para.properties.id), /^p-[a-z0-9]+$/);
  assert.equal(same.properties.id, para.properties.id);
  assert.equal(repeated.properties.id, `${para.properties.id}-2`);
  const preserved = node('p', text('other'));
  preserved.properties.id = para.properties.id;
  const next = node('p', text('高山 lake'));
  run([next, preserved]);
  assert.equal(next.properties.id, repeated.properties.id);
  assert.deepEqual(Object.keys(preserved.properties), ['id']);
});

test('no marks on protected articles, drafts, hidden, rich or nested material', () => {
  const inner = node('p', text('nested'));
  const items = [
    node('blockquote', inner),
    node('p', node('a', node('img'))),
    node('p', node('span', text('spoiler'))),
    node('p', node('input')),
    node('p', text('   ')),
  ];
  run(items);
  run([inner], { password: 'demo' });
  run([inner], { draft: true });
  for (const element of [inner, ...items]) assert.deepEqual(element.properties, {});
});
