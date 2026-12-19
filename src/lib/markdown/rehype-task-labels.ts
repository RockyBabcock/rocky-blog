import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

function taskText(node: Element): string {
  return node.children
    .map((child) => {
      if (child.type === 'text') return child.value;
      if (child.type !== 'element' || child.tagName === 'ul' || child.tagName === 'ol') return '';
      return child.tagName === 'img' ? String(child.properties.alt ?? '') : taskText(child);
    })
    .join('');
}

/** GFM checkboxes are disabled but still need a name when announced by a screen reader. */
export function rehypeTaskLabels() {
  return (tree: Root) => {
    visit(tree, 'element', (node, _, parent) => {
      if (node.tagName !== 'input' || node.properties.type !== 'checkbox' || !node.properties.disabled) return;
      if (node.properties.ariaLabel || node.properties.ariaLabelledBy || parent?.type !== 'element') return;
      if (!['li', 'p'].includes(parent.tagName)) return;
      const text = taskText(parent).trim();
      if (text) node.properties.ariaLabel = text;
    });
  };
}
