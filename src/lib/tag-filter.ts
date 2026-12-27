import { onIndexReady } from '@lib/index-preview';
import { journalMotion } from '@lib/journal-motion';
import { printPart } from '@lib/print-motion';
import { openSearchWithQuery } from '@store/modal';

function bindTags(cloud: HTMLElement, signal: AbortSignal) {
  const input = printPart<HTMLInputElement>(cloud, '[data-tag-filter]');
  const form = printPart<HTMLFormElement>(cloud, '.tag-filter');
  const submit = printPart(cloud, '[data-tag-search]');
  const empty = printPart(cloud, '[data-tag-empty]');
  const singles = cloud.querySelector<HTMLDetailsElement>('details');
  const tags = [...cloud.querySelectorAll<HTMLElement>('[data-tag]')];
  const selection = printPart(cloud, '.tag-selection');
  const rows = [...selection.querySelectorAll<HTMLElement>('[data-keys]')].map((node) => ({
    node,
    keys: JSON.parse(node.dataset.keys ?? '[]') as string[],
  }));
  const pair = printPart(selection, '.tag-pair');
  const related = [...pair.querySelectorAll<HTMLButtonElement>('[data-pair]')];
  const labels = new Map(related.map((button) => [button.dataset.pair ?? '', button.textContent]));
  const motion = journalMotion();
  const saved = history.state?.lexicon;
  let primary: string = saved?.primary ?? '';
  let secondary: string = saved?.secondary ?? '';
  let expanded = Boolean(saved?.expanded);
  input.value = typeof saved?.query === 'string' ? saved.query : '';
  const remember = () =>
    history.replaceState({ ...history.state, lexicon: { primary, secondary, query: input.value, expanded } }, '');

  function display(animate: boolean) {
    const matches = rows.filter((row) => row.keys.includes(primary));
    // Only surface tag combinations that really occur in this edition.
    const options = new Set(matches.flatMap((row) => row.keys));
    options.delete(primary);
    if (!options.has(secondary)) secondary = '';
    for (const tag of tags) tag.querySelector('button')?.setAttribute('aria-pressed', String(tag.dataset.tag === primary));
    for (const button of related) {
      button.hidden = !options.has(button.dataset.pair ?? '');
      button.setAttribute('aria-pressed', String(button.dataset.pair === secondary));
    }
    pair.hidden = !options.size;
    const visible = matches.filter((row) => !secondary || row.keys.includes(secondary));
    selection.hidden = visible.length === 0;
    const active = new Set(visible.map((row) => row.node));
    for (const { node } of rows) node.hidden = !active.has(node);
    printPart(selection, '[data-tag-label]').textContent = [primary, secondary]
      .filter(Boolean)
      .map((key) => labels.get(key))
      .join(' × ');
    printPart(selection, '[data-tag-total]').textContent = String(visible.length).padStart(2, '0');
    if (animate)
      motion((full) =>
        visible
          .slice(0, 6)
          .map(({ node }, i) =>
            node.animate(
              { opacity: [0.38, 1], transform: [full ? 'translateY(9px)' : 'none', 'none'] },
              { duration: full ? 360 : 130, delay: full ? i * 36 : 0, easing: 'ease-out', fill: 'backwards' },
            ),
          ),
      );
  }
  function filter(initial = false) {
    const query = input.value.trim().toLowerCase();
    const shown = tags.filter((tag) => {
      tag.hidden = !(tag.dataset.tag ?? '').includes(query);
      return !tag.hidden;
    });
    if (singles) {
      const count = shown.filter((tag) => singles.contains(tag)).length;
      singles.hidden = !count;
      printPart(singles, 'summary').textContent = singles.dataset.label?.replace('{count}', String(count)) ?? '';
      singles.open = !singles.hidden && (!!query || expanded);
    }
    submit.hidden = !query;
    empty.hidden = shown.length > 0;
    if (!initial || !shown.some((tag) => tag.dataset.tag === primary)) {
      primary = shown.find((tag) => tag.dataset.tag === query)?.dataset.tag ?? shown[0]?.dataset.tag ?? '';
      secondary = '';
    }
    display(!initial);
    if (!initial) remember();
  }
  for (const tag of tags) {
    const pick = tag.querySelector('button');
    if (!pick) continue;
    pick.hidden = false;
    pick.addEventListener(
      'click',
      () => {
        primary = tag.dataset.tag ?? '';
        secondary = '';
        display(true);
        remember();
      },
      { signal },
    );
  }
  for (const button of related)
    button.addEventListener(
      'click',
      () => {
        const key = button.dataset.pair ?? '';
        secondary = secondary === key ? '' : key;
        display(true);
        remember();
      },
      { signal },
    );
  singles?.addEventListener(
    'toggle',
    () => {
      if (!input.value.trim()) {
        expanded = singles.open;
        remember();
      }
    },
    { signal },
  );
  form.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      if (input.value.trim()) openSearchWithQuery(input.value.trim());
    },
    { signal },
  );
  input.addEventListener('input', () => filter(), { signal });
  form.hidden = false;
  filter(true);
}

export function setupTagFilter() {
  onIndexReady(() => {
    const cloud = document.querySelector<HTMLElement>('[data-tag-cloud]');
    if (!cloud) return;
    const controller = new AbortController();
    bindTags(cloud, controller.signal);
    document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
  });
}
