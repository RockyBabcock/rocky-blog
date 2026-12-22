import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

const inline = new Set(['a', 'em', 'strong', 'b', 'i', 'del', 's', 'code', 'mark', 'ins', 'br']);

// Accept only plain editorial paragraphs. Opt out of raw HTML, custom
// components, images, spoilers, math and nested or encrypted blocks.
function plainText(element: Element): string | null {
  let value = '';
  for (const node of element.children) {
    if (node.type === 'text') value += node.value;
    else if (node.type === 'element' && inline.has(node.tagName)) {
      const text = plainText(node);
      if (text === null) return null;
      value += node.tagName === 'br' ? ' ' : text;
    } else return null;
  }
  return value;
}

// Content-based fragments survive unrelated insertions. Keep author IDs
// untouched and resolve repeated paragraphs in document order.
function fragment(text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return `p-${(hash >>> 0).toString(36)}`;
}

export function rehypeParagraphFolds() {
  return (tree: Root, file: VFile) => {
    const meta = (file.data as { astro?: { frontmatter?: { password?: string; draft?: boolean } } }).astro?.frontmatter;
    if (meta?.password || meta?.draft) return;
    const ids = new Set<string>();
    visit(tree, 'element', ({ properties }) => {
      if (properties.id) ids.add(String(properties.id));
    });
    for (const node of tree.children) {
      if (node.type !== 'element' || node.tagName !== 'p' || node.properties.id) continue;
      const text = plainText(node)?.trim().replace(/\s+/g, ' ');
      if (!text) continue;
      const base = fragment(text);
      let id = base;
      for (let i = 2; ids.has(id); i++) id = `${base}-${i}`;
      ids.add(id);
      node.properties.id = id;
      node.properties['data-fold-target'] = '';
    }
  };
}
