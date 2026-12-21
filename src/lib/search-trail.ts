import { getScrollBehavior } from '@lib/motion-level';
import { $isAnyModalOpen, openModal } from '@store/modal';
import { searchTextPattern } from './search-helpers';
import type { SearchPosition } from './search-position';

const excluded = [
  'script',
  'style',
  'template',
  'button',
  'select',
  'svg',
  '[hidden]',
  '[aria-hidden="true"]',
  '[data-pagefind-ignore]',
  '.sr-only',
  '.encrypted-block',
  '.encrypted-post',
  '.katex',
  '.mermaid',
  '.spoiler',
  '.infographic-source',
  '.code-block-wrapper-toolbar-mount',
  '.infographic-wrapper',
  '.mermaid-wrapper',
  'pre[data-language="mermaid"]',
  'details:not([open])',
].join(',');

// A word can cross emphasis or syntax-highlighting spans. Map offsets back to
// their source nodes so copying, selection and Markdown controls stay intact.
function articleRanges(root: HTMLElement, pattern: RegExp) {
  const ranges: StaticRange[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const pieces: { node: Text; start: number }[] = [];
  let block: Element | null = null;
  let text = '';
  function flush() {
    let i = 0;
    for (const hit of text.matchAll(pattern)) {
      const end = hit.index + hit[0].length;
      while (pieces[i + 1]?.start <= hit.index) i++;
      const range = new Range();
      range.setStart(pieces[i].node, hit.index - pieces[i].start);
      while (pieces[i + 1]?.start < end) i++;
      range.setEnd(pieces[i].node, end - pieces[i].start);
      // The code enhancer reparents pre nodes after hydration. Live Ranges
      // collapse when a parent moves. StaticRange keeps the text endpoints.
      if (range.getClientRects().length) ranges.push(new StaticRange(range));
    }
    pieces.length = 0;
    text = '';
  }
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent || parent.closest(excluded)) {
      flush();
      continue;
    }
    const section = parent.closest('p,li,h1,h2,h3,h4,h5,h6,th,td,pre,div,figcaption,dt,dd,blockquote');
    if (section !== block) flush();
    block = section;
    pieces.push({ node: node as Text, start: text.length });
    text += node.nodeValue;
  }
  flush();
  return ranges;
}

let dispose: (() => void) | undefined;

export function showSearchTrail(position: SearchPosition, hash: string) {
  dispose?.();
  const strip = document.querySelector<HTMLElement>('[data-search-trail]');
  const body = document.querySelector<HTMLElement>('article[data-pagefind-body] .custom-content');
  const pattern = searchTextPattern(position.query);
  if (!strip || !body || !pattern) return;
  const back = strip.querySelector<HTMLButtonElement>('[data-trail-back]');
  const query = strip.querySelector<HTMLElement>('bdi');
  const output = strip.querySelector<HTMLOutputElement>('output');
  const controls = strip.querySelector<HTMLElement>('[data-trail-controls]');
  if (!back || !query || !output || !controls) return;
  const controller = new AbortController();
  const { signal } = controller;
  const supported = typeof Highlight !== 'undefined' && typeof StaticRange !== 'undefined' && 'highlights' in CSS;
  const matches = supported ? articleRanges(body, pattern) : [];
  const total = matches.length;
  query.textContent = position.query.trim();
  back.title = [back.dataset.label, query.textContent].join(' · ');
  back.setAttribute('aria-label', back.title);
  controls.hidden = !total;
  strip.hidden = false;

  const close = () => {
    controller.abort();
    if (supported) {
      CSS.highlights.delete('journal-match');
      CSS.highlights.delete('journal-current');
    }
    strip.hidden = true;
    dispose = undefined;
  };
  dispose = close;
  document.addEventListener('astro:before-swap', close, { once: true, signal });
  const dismiss = () => {
    const focused = strip.contains(document.activeElement);
    close();
    if (focused) body.closest<HTMLElement>('[data-reading-surface]')?.focus({ preventScroll: true });
  };
  strip.querySelector('[data-trail-close]')?.addEventListener('click', dismiss, { signal });
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && !$isAnyModalOpen.get()) dismiss();
    },
    { signal, capture: true },
  );
  back.addEventListener('click', () => openModal('search', { query: position.query, position }), { signal });
  if (!total) return;

  const all = new Highlight();
  for (const match of matches) all.add(match);
  const current = new Highlight();
  current.priority = 1;
  CSS.highlights.set('journal-match', all);
  CSS.highlights.set('journal-current', current);
  // Keep the article's own arrival position. Only explicit next/previous
  // actions move the viewport. A section link starts in its own chapter.
  const heading = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  let index = heading
    ? matches.findIndex((range) =>
        Boolean(heading.compareDocumentPosition(range.startContainer) & Node.DOCUMENT_POSITION_FOLLOWING),
      )
    : -1;
  const update = () => {
    current.clear();
    if (index >= 0) current.add(matches[index]);
    output.value = index < 0 ? (output.dataset.total ?? '#').replace('#', String(total)) : `${index + 1} / ${total}`;
    strip.style.setProperty('--trail-progress', `${((index + 1) / total) * 100}%`);
  };
  update();
  function move(delta: number) {
    index = index < 0 ? (delta > 0 ? 0 : total - 1) : (index + delta + total) % total;
    update();
    const match = matches[index];
    const range = new Range();
    range.setStart(match.startContainer, match.startOffset);
    range.setEnd(match.endContainer, match.endOffset);
    const target = range.getBoundingClientRect();
    const behavior = getScrollBehavior();
    window.scrollBy({ top: target.top - window.innerHeight * 0.4, behavior });
    const code = range.startContainer.parentElement?.closest('pre');
    if (code && code.scrollWidth > code.clientWidth) {
      const box = code.getBoundingClientRect();
      if (target.left < box.left || target.right > box.right) code.scrollBy({ left: target.left - box.left - 24, behavior });
    }
  }
  for (const step of controls.querySelectorAll<HTMLButtonElement>('[data-step-hit]')) {
    step.addEventListener('click', () => move(Number(step.dataset.stepHit)), { signal });
  }
}
