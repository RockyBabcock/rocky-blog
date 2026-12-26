import { type DefaultTreeAdapterTypes, parseFragment } from 'parse5';

export type FoldReference = [id: string, section: string, opening: string];

function inlineText(node: DefaultTreeAdapterTypes.ChildNode): string {
  if (node.nodeName === '#text' && 'value' in node) return node.value;
  if (!('tagName' in node) || !/^(a|em|strong|b|i|del|s|code|mark|ins|br)$/.test(node.tagName)) return '';
  return node.tagName === 'br' ? ' ' : node.childNodes.map(inlineText).join('');
}

// Match the final DOM, not the raw Markdown tree. Note blocks can acquire
// children during HTML parsing. Only top-level, explicitly marked prose counts.
export function foldIndex(html: string | undefined): FoldReference[] {
  if (!html) return [];
  const result: FoldReference[] = [];
  let section = '';
  for (const child of parseFragment(html).childNodes) {
    if (!('tagName' in child)) continue;
    const id = child.attrs.find((a) => a.name === 'id')?.value;
    if (child.tagName === 'h2' || child.tagName === 'h3') section = id ?? '';
    if (child.tagName !== 'p' || !id || !/^p-[a-z0-9]+(?:-\d+)?$/.test(id)) continue;
    if (!child.attrs.some((a) => a.name === 'data-fold-target')) continue;
    const text = child.childNodes.map(inlineText).join('').trim().replace(/\s+/g, ' ');
    const chars = Array.from(text);
    if (text) result.push([id, section, chars.length > 28 ? `${chars.slice(0, 28).join('')}…` : text]);
  }
  return result;
}
