import assert from 'node:assert/strict';
import test from 'node:test';
import type { Element, Root } from 'hast';
import { rehypeTableScroll } from './rehype-table-scroll';

test('table frames preserve the native table and do not nest on a second pass', () => {
  const table: Element = { type: 'element', tagName: 'table', properties: { id: 'stats' }, children: [] };
  const quote: Element = { type: 'element', tagName: 'blockquote', properties: {}, children: [table] };
  const tree: Root = { type: 'root', children: [quote] };
  const transform = rehypeTableScroll();
  transform(tree);
  transform(tree);
  const [frame] = quote.children;
  assert.equal(frame.type, 'element');
  assert.equal(frame.tagName, 'div');
  assert.equal(frame.properties.tabIndex, 0);
  assert.deepEqual(frame.properties.className, ['table-scroll']);
  assert.equal(frame.children[0], table);
  assert.equal(table.properties.id, 'stats');
});
