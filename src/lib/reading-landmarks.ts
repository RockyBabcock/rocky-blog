// Only reuse public, top-level paragraph anchors from rehypeParagraphFolds.
// Embedded widgets, spoilers and decrypted text never supply a passage.
export const headingSelector = 'h1, h2, h3, h4, h5, h6';

function isPublicArticle(article: Element) {
  const surface = article.closest('[data-reading-post][data-post-encrypted="false"]');
  return Boolean(surface?.querySelector('[data-fold-tool]'));
}

function isPassage(node: Element): node is HTMLElement {
  return node.matches('p[data-fold-target]') && /^p-[a-z0-9]+(?:-\d+)?$/.test(node.id);
}

export function shortPassages(article: Element) {
  if (!isPublicArticle(article) || article.querySelector(headingSelector)) return [];
  return Array.from(article.querySelectorAll(':scope > .custom-content > p[data-fold-target]')).filter(isPassage);
}

export function readingStops(article: Element) {
  if (!isPublicArticle(article)) return [];
  const chapters = Array.from(article.querySelectorAll<HTMLElement>(':scope > .custom-content > h2[id]'));
  return chapters.length ? chapters : shortPassages(article);
}

function cleanText(element: Element) {
  const copy = element.cloneNode(true) as Element;
  for (const node of copy.querySelectorAll('button,.anchor-link,[aria-hidden="true"],[hidden],spoiler-span,[data-encrypted]'))
    node.remove();
  for (const br of copy.querySelectorAll('br')) br.replaceWith(' ');
  return copy.textContent.trim().replace(/\s+/g, ' ');
}

function clip(text: string, limit: number) {
  const characters = Array.from(text);
  return characters.length > limit ? `${characters.slice(0, limit).join('').trimEnd()}…` : text;
}

export function stopTitle(node: Element) {
  const title = cleanText(node);
  return isPassage(node) ? clip(title, 28) : title;
}

export function stopPreview(node: Element) {
  if (isPassage(node)) return clip(cleanText(node), 74);
  // A chapter made up entirely of figures may still have a local outline.
  const outline: string[] = [];
  for (let sibling = node.nextElementSibling; sibling; sibling = sibling.nextElementSibling) {
    if (sibling.matches('h1,h2')) break;
    if (sibling.matches('h3[id]') && outline.length < 3) outline.push(stopTitle(sibling));
    if (isPassage(sibling)) return clip(cleanText(sibling), 74);
  }
  return clip(outline.join(' · '), 74);
}
