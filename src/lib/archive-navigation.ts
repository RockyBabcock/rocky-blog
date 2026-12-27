import { navigate } from 'astro:transitions/client';
import { indexPreview, onIndexReady } from '@lib/index-preview';
import { journalMotion } from '@lib/journal-motion';
import { getScrollBehavior } from '@lib/motion-level';
import { printPart } from '@lib/print-motion';

function bindCalendar(root: HTMLElement, signal: AbortSignal) {
  const grid = root.querySelector<HTMLElement>('.archive-calendar-grid');
  if (!grid) return;
  const caption = printPart(root, '[data-slide-caption]');
  const link = printPart<HTMLAnchorElement>(caption, '[data-slide-link]');
  const credit = printPart<HTMLAnchorElement>(caption, '[data-slide-credit]');
  const date = printPart(caption, '[data-slide-date]');
  const arrows = printPart(caption, '.index-stepper');
  const motion = journalMotion();
  const cells = [...grid.querySelectorAll<HTMLAnchorElement>('a[data-month]')];
  const panel = new Map(cells.map((cell) => [cell.dataset.periodTarget, cell]));
  let current: HTMLAnchorElement | undefined;
  let available: HTMLAnchorElement[] = [];
  const onPreview = indexPreview(signal, 95);
  function select(cell: HTMLAnchorElement, mode: 'filter' | 'pointer' | 'control') {
    const photo = cell.querySelector<HTMLImageElement>('img:not([hidden])');
    if (!cell.hasAttribute('href') || !photo || (current === cell && mode !== 'filter')) return;
    current?.removeAttribute('data-viewing');
    current = cell;
    cell.setAttribute('data-viewing', '');
    const { label, slide, title, edition, source, credit: name } = photo.dataset;
    date.textContent = label ?? '';
    link.href = slide ?? '';
    link.textContent = title ?? '';
    link.lang = edition ?? '';
    credit.hidden = !source || !name;
    if (source && name) {
      credit.href = source;
      credit.textContent = name;
    }
    if (mode === 'control') printPart(caption, '[role="status"]').textContent = `${date.textContent} · ${link.textContent}`;
    if (mode !== 'filter')
      motion((full) => [
        link.animate(
          { opacity: [0.44, 1], transform: [full ? 'translateY(5px)' : 'none', 'none'] },
          { duration: full ? 300 : 130, easing: 'ease-out' },
        ),
      ]);
  }
  function refresh() {
    available = [];
    for (const group of root.querySelectorAll<HTMLElement>('.timeline-month-group')) {
      const cell = panel.get(group.id);
      if (!cell) continue;
      const first = group.querySelector('.post-row:not([hidden]) .post-row-title')?.getAttribute('href');
      for (const image of cell.querySelectorAll<HTMLImageElement>('[data-slide]')) image.hidden = image.dataset.slide !== first;
      if (first) available.push(cell);
    }
    caption.hidden = !available.length;
    arrows.hidden = available.length < 2;
    current?.removeAttribute('data-viewing');
    const saved = history.state?.archivePrint;
    const previous = available.find(
      (cell) => cell.querySelector<HTMLImageElement>('img:not([hidden])')?.dataset.slide === saved,
    );
    if (available.length) select(previous ?? available[0], 'filter');
  }
  for (const cell of cells) {
    onPreview(cell, () => select(cell, 'pointer'));
    cell.addEventListener('focus', () => select(cell, 'pointer'), { signal });
  }
  for (const button of arrows.querySelectorAll<HTMLButtonElement>('button')) {
    button.addEventListener(
      'click',
      () => {
        if (!current || !available.length) return;
        const index = available.indexOf(current) + Number(button.dataset.step);
        select(available[(index + available.length) % available.length], 'control');
      },
      { signal },
    );
  }
  link.addEventListener(
    'click',
    () => {
      history.replaceState({ ...history.state, archivePrint: link.getAttribute('href') }, '');
    },
    { signal },
  );
  grid.addEventListener('archive:filtered', refresh, { signal });
  refresh();
}

export function setupArchiveNavigation(): void {
  let dispose: (() => void) | undefined;
  function init(): void {
    dispose?.();
    const archive = document.querySelector<HTMLElement>('[data-archive]');
    if (!archive) return;
    const controller = new AbortController();
    bindCalendar(archive, controller.signal);
    archive.addEventListener(
      'click',
      async (event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          !(event.target instanceof Element)
        )
          return;
        const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
        const target = link?.hash && document.getElementById(link.hash.slice(1));
        if (!link || !target) return;
        event.preventDefault();
        // The ClientRouter owns history indices and scroll restoration across pages.
        await navigate(link.hash, { sourceElement: link, state: { collection: history.state?.collection } });
        if (controller.signal.aborted || !target.isConnected) return;
        target.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
        target.focus({ preventScroll: true });
      },
      { signal: controller.signal },
    );
    dispose = () => controller.abort();
  }
  onIndexReady(init);
  document.addEventListener('astro:before-swap', () => {
    dispose?.();
    dispose = undefined;
  });
}
