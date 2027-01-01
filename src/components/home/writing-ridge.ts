import { indexPreview } from '@lib/index-preview';
import { journalMotion } from '@lib/journal-motion';
import { printPart } from '@lib/print-motion';

type Row = HTMLAnchorElement;
type Tick = HTMLButtonElement;

function bindPrint(root: HTMLElement) {
  const link = printPart<HTMLAnchorElement>(root, '.ridge-print');
  const frame = printPart(root, '.ridge-frame');
  const year = printPart(root, '.ridge-year');
  const title = printPart(link, 'strong');
  const date = printPart(link, '.ridge-date');
  const credit = printPart<HTMLAnchorElement>(root, 'figcaption a');
  const name = printPart(credit, 'span');
  const motion = journalMotion();
  let showing: Row | undefined;
  let generation = 0;
  const original = frame.querySelector('img');
  const clear = () => {
    frame.replaceChildren();
    credit.hidden = true;
  };
  if (original?.complete && !original.naturalWidth) clear();
  else
    original?.addEventListener(
      'error',
      () => {
        if (frame.lastElementChild === original) clear();
      },
      { once: true },
    );

  return (row: Row) => {
    if (showing === row) return;
    showing?.removeAttribute('data-viewing');
    showing = row;
    row.toggleAttribute('data-viewing', true);
    if (frame.dataset.photoKey === row.dataset.slug) return;
    const { cover, slug, source, credit: photographer, reading } = row.dataset;
    const copy = printPart(row, 'strong');
    link.href = row.getAttribute('href') ?? row.href;
    title.replaceChildren(...Array.from(copy.childNodes, (node) => node.cloneNode(true)));
    title.lang = copy.lang;
    year.textContent = row.closest<HTMLElement>('[data-period]')?.dataset.period ?? '';
    date.textContent = `${printPart(row, 'time').textContent} · ${reading}`;
    frame.dataset.photoKey = slug;
    // Keep the current print in place until the requested photo can be painted.
    const image = new Image(800, 600);
    image.alt = '';
    image.decoding = 'async';
    const request = ++generation;
    const active = () => request === generation && root.isConnected;
    image.onerror = () => {
      if (active()) clear();
    };
    image.onload = async () => {
      await image.decode().catch(() => {});
      if (!active()) return;
      const previous = frame.lastElementChild;
      frame.replaceChildren(...(previous ? [previous, image] : [image]));
      credit.hidden = !source || !photographer;
      if (source && photographer) {
        credit.href = source;
        name.textContent = photographer;
      }
      motion((full) => [
        image.animate(
          { opacity: [0, 1], transform: [full ? 'scale(1.035)' : 'none', 'none'] },
          { duration: full ? 440 : 120, easing: 'ease-out' },
        ),
      ]);
      const remove = () => previous?.remove();
      const fade = image.getAnimations()[0];
      if (fade) fade.finished.then(remove, remove);
      else remove();
    };
    if (cover) image.src = cover;
    else clear();
  };
}

export function bindRidge(root: HTMLElement) {
  const chart = printPart(root, '.writing-ridge');
  if (!chart.hidden) return;
  const controls = printPart(root, '.ridge-controls');
  const output = printPart(controls, 'output');
  const filters = [...controls.querySelectorAll<Tick>('[data-year]')];
  const stepper = printPart(controls, '.index-stepper');
  const steps = [...stepper.querySelectorAll<Tick>('[data-step]')];
  const plots = [...root.querySelectorAll<HTMLElement>('[data-plot]')];
  const groups = [...root.querySelectorAll<HTMLElement>('[data-period]')];
  const rows = [...root.querySelectorAll<Row>('[data-month-post]')];
  const show = bindPrint(root);
  const motion = journalMotion();
  const lifecycle = new AbortController();
  document.addEventListener('astro:before-swap', () => lifecycle.abort(), { once: true });
  const invite = indexPreview(lifecycle.signal, 110);
  const ticks = (plot: HTMLElement) => [...plot.querySelectorAll<Tick>('button:enabled')];
  let current = plots[0];
  let selection: Tick | undefined;

  function highlight(tick?: Tick) {
    const month = tick?.dataset.month;
    output.textContent = (tick ?? selection)?.dataset.caption ?? current.dataset.summary ?? '';
    for (const btn of ticks(current)) btn.toggleAttribute('data-reading', btn === tick);
    for (const row of rows) {
      row.toggleAttribute(
        'data-match',
        !!month &&
          row.dataset.monthPost === month &&
          row.closest<HTMLElement>('[data-period]')?.dataset.period === current.dataset.plot,
      );
    }
  }

  function choose(year: string, month = '', remember = true) {
    const plot = plots.find((item) => item.dataset.plot === year) ?? plots[0];
    const changed = plot !== current;
    current = plot;
    const options = ticks(plot);
    selection = options.find((btn) => btn.dataset.month === month);
    for (const item of plots) {
      item.hidden = item !== current;
      for (const button of ticks(item)) button.setAttribute('aria-pressed', String(button === selection));
    }
    for (const button of steps) button.disabled = !options.length || (options.length === 1 && !!selection);
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.year === year));
    const visible: HTMLElement[] = [];
    for (const group of groups) {
      const items = [...group.querySelectorAll<Row>('[data-month-post]')];
      for (const row of items) {
        row.hidden = year
          ? group.dataset.period !== year || (!!selection && row.dataset.monthPost !== month)
          : row.dataset.initial !== 'yes';
      }
      group.hidden = !items.some((item) => !item.hidden);
      if (!group.hidden) visible.push(group);
      const counter = printPart(group, '[data-recent]');
      counter.textContent = (year ? (selection?.dataset.total ?? counter.dataset.all) : counter.dataset.recent) ?? '';
      const tail = group.querySelector<HTMLElement>('.year-tail');
      if (tail) tail.hidden = !!year;
    }
    highlight();
    const first = rows.find((row) => !row.hidden);
    if (first) show(first);
    if (!remember) return;
    history.replaceState({ ...history.state, writingPeriod: { year, month } }, '');
    motion((full) => {
      const effects = visible.map((group) =>
        group.animate(
          { opacity: [0.45, 1], transform: [full ? 'translateY(6px)' : 'none', 'none'] },
          { duration: full ? 250 : 130 },
        ),
      );
      if (full && changed)
        effects.push(
          printPart(plot, 'svg').animate(
            { clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'] },
            { duration: 480, easing: 'cubic-bezier(.2,.7,.1,1)' },
          ),
        );
      return effects;
    });
  }
  for (const filter of filters) filter.addEventListener('click', () => choose(filter.dataset.year ?? ''));
  for (const step of steps)
    step.addEventListener('click', () => {
      const options = ticks(current);
      const delta = Number(step.dataset.step);
      const i = selection ? options.indexOf(selection) : delta > 0 ? -1 : 0;
      const next = options[(i + delta + options.length) % options.length];
      if (next) choose(current.dataset.plot ?? '', next.dataset.month);
    });

  for (const plot of plots) {
    const buttons = ticks(plot);
    buttons.forEach((button, index) => {
      button.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') highlight(button);
      });
      button.addEventListener('pointerleave', () => highlight());
      button.addEventListener('focus', () => highlight(button));
      button.addEventListener('blur', () => highlight());
      button.addEventListener('click', () => choose(plot.dataset.plot ?? '', button === selection ? '' : button.dataset.month));
      button.addEventListener('keydown', (event) => {
        const go = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: buttons.length - 1 }[event.key];
        if (go === undefined) return;
        event.preventDefault();
        buttons[(go + buttons.length) % buttons.length].focus({ preventScroll: true });
      });
    });
  }
  const reset = () => highlight();
  for (const row of rows) {
    const preview = () => {
      if (row.hidden) return;
      show(row);
      if (row.closest<HTMLElement>('[data-period]')?.dataset.period === current.dataset.plot)
        highlight(ticks(current).find((btn) => btn.dataset.month === row.dataset.monthPost));
    };
    invite(row, preview);
    row.addEventListener('focus', preview);
    row.addEventListener('blur', reset);
    row.addEventListener('pointerleave', reset);
  }
  root.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !selection) return;
    event.preventDefault();
    event.stopPropagation();
    choose(current.dataset.plot ?? '');
    filters.find((filter) => filter.dataset.year === current.dataset.plot)?.focus({ preventScroll: true });
  });
  root.addEventListener('click', (event) => {
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('.ridge-print, [data-month-post]');
    if (!link) return;
    const period = history.state?.writingPeriod;
    history.replaceState({ ...history.state, writingPeriod: { ...period, story: link.pathname } }, '');
  });
  const saved = history.state?.writingPeriod;
  const previous = plots.find((plot) => plot.dataset.plot === saved?.year);
  choose(previous?.dataset.plot ?? '', previous ? saved.month : '', false);
  const story = rows.find((row) => !row.hidden && row.pathname === saved?.story);
  if (story) show(story);
  stepper.hidden = false;
  controls.hidden = false;
  chart.hidden = false;
}
