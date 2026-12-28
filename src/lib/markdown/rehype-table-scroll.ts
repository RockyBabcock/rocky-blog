import type { Root } from 'hast';
import { SKIP, visit } from 'unist-util-visit';

/** Scroll the frame, leaving the table's native layout, headers and alignment intact. */
export function rehypeTableScroll() {
  return (tree: Root) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'table' || !parent || index === undefined) return;
      if (
        parent.type === 'element' &&
        Array.isArray(parent.properties.className) &&
        parent.properties.className.includes('table-scroll')
      )
        return SKIP;
      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'], tabIndex: 0 },
        children: [node],
      };
      return SKIP;
    });
  };
}
