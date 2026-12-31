import { journalMotion } from '@lib/journal-motion';
import { readingStops, stopPreview, stopTitle } from '@lib/reading-landmarks';
import { currentReadingStop } from '@lib/reading-position';

const number = (value: number) => String(value).padStart(2, '0');

export function bindHorizon(root: HTMLElement, article: HTMLElement) {
  const stops = readingStops(article);
  const print = root.querySelector('section');
  if (!print?.hidden || stops.length < 2) return;

  const range = print.querySelector('input');
  const label = print.querySelector('#return-caption');
  const count = print.querySelector('.return-count');
  const jump = print.querySelector('a');
  const title = jump?.querySelector('strong');
  const excerpt = jump?.querySelector('.return-excerpt');
  const [previous, next] = print.querySelectorAll('button');
  const status = print.querySelector('[role="status"]');
  if (!range || !label || !count || !jump || !title || !excerpt || !previous || !next || !status) return;

  const passages = stops[0].tagName === 'P';
  const last = stops.length - 1;
  const motion = journalMotion();
  const controller = new AbortController();
  const { signal } = controller;
  label.textContent = (passages ? root.dataset.passages : root.dataset.chapters) ?? '';
  range.max = String(stops.length);
  print.style.setProperty('--intervals', String(last));
  print.classList.toggle('return-passages', passages);
  let index = -1;
  let previewing = false;
  let here = -1;
  const markReadingStop = () => print.toggleAttribute('data-preview', here >= 0 && here !== index);

  const select = (value: number, source: 'initial' | 'button' | 'range') => {
    const target = Math.max(0, Math.min(last, value));
    if (source !== 'initial') previewing = true;
    if (index === target) return;
    const direction = Math.sign(target - index);
    index = target;
    const node = stops[index];
    const fraction = index / last;
    markReadingStop();
    const caption = stopTitle(node);
    const preview = stopPreview(node);
    const folio = `${number(index + 1)} / ${number(stops.length)}`;
    print.style.setProperty('--turn', String(fraction));
    print.style.setProperty('--altitude', String(Math.sin(Math.PI * fraction)));
    count.textContent = folio;
    title.textContent = passages ? '' : caption;
    // For diagrams or lists without a public excerpt, show the adjoining
    // heading as context. Never read a widget's contents into the preview.
    excerpt.textContent =
      preview ||
      (index < last
        ? `${root.dataset.next} · ${stopTitle(stops[index + 1])}`
        : `${root.dataset.previous} · ${stopTitle(stops[index - 1])}`);
    excerpt.classList.toggle('return-context', !preview);
    jump.href = `#${encodeURIComponent(node.id)}`;
    range.value = String(index + 1);
    range.setAttribute('aria-valuetext', `${folio} · ${caption}`);
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === last));
    if (source === 'button') status.textContent = `${folio} · ${passages ? preview : caption}`;
    if (source === 'initial') return;
    // Keep the link and its focus ring stationary when stepping through previews.
    motion((full) =>
      source === 'range'
        ? []
        : [title, excerpt].map((text) =>
            text.animate(
              { opacity: [0.38, 1], transform: [full ? `translateX(${direction * 10}px)` : 'none', 'none'] },
              { duration: full ? 320 : 150, easing: 'ease-out' },
            ),
          ),
    );
  };
  print.hidden = false;
  // A native range can emit input on touch-down, before the browser knows
  // whether the reader is scrolling. Defer that value until a tap or horizontal drag.
  let touch: { start: PointerEvent; original: number; pending: number; dragging: boolean } | undefined;
  range.addEventListener(
    'pointerdown',
    (event) => {
      if (event.isPrimary && event.pointerType === 'touch') {
        touch = { start: event, original: index, pending: index, dragging: false };
      }
    },
    { signal },
  );
  range.addEventListener(
    'input',
    () => {
      const value = range.valueAsNumber - 1;
      if (touch && !touch.dragging) {
        touch.pending = value;
        range.value = String(index + 1);
        return;
      }
      select(value, 'range');
    },
    { signal },
  );
  range.addEventListener(
    'pointermove',
    (event) => {
      if (!touch || touch.dragging || touch.start.pointerId !== event.pointerId) return;
      const dx = Math.abs(touch.start.clientX - event.clientX);
      const dy = Math.abs(touch.start.clientY - event.clientY);
      if (dx <= 9 || dx < dy * 1.2) return;
      touch.dragging = true;
      select(touch.pending, 'range');
    },
    { signal },
  );
  const finish = (event: PointerEvent) => {
    if (!touch || touch.start.pointerId !== event.pointerId) return;
    if (event.type === 'pointercancel') select(touch.original, 'range');
    else if (!touch.dragging) select(touch.pending, 'range');
    touch = undefined;
  };
  range.addEventListener('pointerup', finish, { signal });
  range.addEventListener('pointercancel', finish, { signal });
  previous.addEventListener('click', () => select(index - 1, 'button'), { signal });
  next.addEventListener('click', () => select(index + 1, 'button'), { signal });
  // Reuse the directory's chapter changes rather than measuring the entire post on each scroll.
  // The reader's own preview survives a jump and Back, even as the reading line moves.
  const follow = (current: number) => {
    print.style.setProperty('--reading-stop', String(Math.max(0, current) / last));
    here = current;
    if (!previewing && !touch) select(current, 'initial');
    markReadingStop();
  };
  follow(currentReadingStop(stops));
  article.addEventListener(
    'reading:chapter',
    (event) => follow(stops.findIndex((stop) => stop.id === (event as CustomEvent<string>).detail)),
    { signal },
  );
  let returnPoint: { from: string; to: string; top: number } | undefined;
  jump.addEventListener(
    'click',
    (event) => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      // Let ClientRouter register the fragment so Back stays in this document.
      if (location.href === jump.href) {
        // A repeated fragment would otherwise leave this article on Back.
        history.replaceState(history.state, '', location.pathname + location.search);
      }
      returnPoint = { from: location.href, to: jump.href, top: print.getBoundingClientRect().top };
      stops[index].tabIndex = -1;
    },
    { signal },
  );
  window.addEventListener(
    'hashchange',
    (event) => {
      if (!returnPoint || event.oldURL !== returnPoint.to) return;
      const saved = returnPoint;
      returnPoint = undefined;
      if (event.newURL !== saved.from) return;
      // A lazy diagram above the print may have resized since the jump.
      const top = scrollY + print.getBoundingClientRect().top - saved.top;
      window.scrollTo({ top, behavior: 'instant' });
      jump.focus({ preventScroll: true });
    },
    { signal },
  );
  document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
}
