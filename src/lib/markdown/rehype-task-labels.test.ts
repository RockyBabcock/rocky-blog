import assert from 'node:assert/strict';
import test from 'node:test';
import type { Element } from 'hast';
import { rehypeTaskLabels } from './rehype-task-labels';

test('GFM task names include inline formatting but exclude nested tasks', () => {
  const input: Element = { type: 'element', tagName: 'input', properties: { type: 'checkbox', disabled: true }, children: [] };
  const item: Element = {
    type: 'element',
    tagName: 'li',
    properties: {},
    children: [
      input,
      { type: 'text', value: ' Read ' },
      { type: 'element', tagName: 'em', properties: {}, children: [{ type: 'text', value: 'Astro' }] },
      { type: 'element', tagName: 'ul', properties: {}, children: [{ type: 'text', value: 'another task' }] },
    ],
  };
  rehypeTaskLabels()({ type: 'root', children: [item] });
  assert.equal(input.properties.ariaLabel, 'Read Astro');
  input.properties.ariaLabel = 'Custom';
  rehypeTaskLabels()({ type: 'root', children: [item] });
  assert.equal(input.properties.ariaLabel, 'Custom');
});
