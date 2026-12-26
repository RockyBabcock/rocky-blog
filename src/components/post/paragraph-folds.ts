import { copyText } from '@lib/clipboard';
import { foldStorageKey, readFoldIds } from '@lib/folds';

const number = (value: number) => String(value).padStart(2, '0');

// Required nodes belong to the same server-rendered template as this script.
function part<T extends HTMLElement = HTMLElement>(parent: ParentNode, selector: string): T {
  const element = parent.querySelector<T>(selector);
  if (!element) throw new Error(`Missing fold element ${selector}`);
  return element;
}

export function mountFolds(post: HTMLElement, dialog: HTMLDialogElement, signal: AbortSignal) {
  const tool = part<HTMLButtonElement>(post, '[data-fold-tool]');
  const notice = part<HTMLElement>(post, '.fold-notice');
  const list = part(dialog, 'ol');
  const hint = part<HTMLElement>(dialog, '[data-fold-hint]');
  const defaultHint = hint.textContent;
  const status = part(dialog, 'footer');
  const template = part<HTMLTemplateElement>(dialog, 'template');
  const labels = JSON.parse(dialog.dataset.labels ?? '{}') as Record<string, string>;
  const { postLocale, postSlug, postTitle } = post.dataset;
  if (!postLocale || !postSlug) return;
  const storageKey = foldStorageKey(postLocale, postSlug);
  const shelf = part<HTMLAnchorElement>(dialog, '[data-fold-shelf]');
  const passages = new Map<string, { paragraph: HTMLElement; tab: HTMLButtonElement; chapter: string }>();
  let selected = new Set<string>();
  let temporary = false;
  let timer: number | undefined;

  function read() {
    try {
      const ids = readFoldIds(localStorage.getItem(storageKey));
      selected = new Set([...ids].filter((id) => passages.has(id)));
    } catch {
      temporary = true;
    }
  }

  function refresh() {
    shelf.hidden = temporary || !selected.size;
    let n = 0;
    for (const [id, { tab, paragraph }] of passages) {
      const marked = selected.has(id);
      const label = (marked ? labels.undo : labels.add).replace('%n', String(++n));
      tab.setAttribute('aria-pressed', String(marked));
      tab.setAttribute('aria-label', label);
      tab.title = label;
      paragraph.toggleAttribute('data-folded', marked);
    }
    post.toggleAttribute('data-has-folds', selected.size > 0);
    for (const counter of post.querySelectorAll('[data-fold-count]')) {
      counter.textContent = selected.size ? number(selected.size) : '';
    }
  }

  function toggle(id: string) {
    if (!temporary) read();
    const remove = selected.delete(id);
    if (!remove) selected.add(id);
    try {
      if (selected.size) localStorage.setItem(storageKey, JSON.stringify([...selected]));
      else localStorage.removeItem(storageKey);
    } catch {
      temporary = true;
    }
    refresh();
    const message = temporary ? labels.temporary : remove ? labels.removed : labels.added;
    if (dialog.open) {
      renderList();
      status.textContent = message;
    } else {
      notice.textContent = message;
      window.clearTimeout(timer);
      timer = window.setTimeout(
        () => {
          notice.textContent = '';
        },
        temporary ? 4400 : 1900,
      );
    }
  }

  function renderList() {
    list.replaceChildren();
    hint.textContent = temporary ? labels.temporary : defaultHint;
    status.textContent = '';
    let index = 0;
    for (const [id, { paragraph, chapter }] of passages) {
      if (!selected.has(id)) continue;
      const item = part(template.content, 'li').cloneNode(true) as HTMLLIElement;
      const jump = part<HTMLAnchorElement>(item, 'a');
      // biome-ignore lint/performance/useDomNodeTextContent: retain visible line breaks in a copied passage.
      const text = paragraph.innerText.trim();
      part(item, '.fold-chapter span').textContent = number(++index);
      part(item, 'strong').textContent = chapter;
      part(item, 'p').textContent = text;
      jump.href = `#${id}`;
      jump.onclick = (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        dialog.close();
        paragraph.focus({ preventScroll: true });
      };
      part<HTMLButtonElement>(item, '[data-fold-copy]').onclick = async () => {
        const url = new URL(location.pathname, location.origin);
        url.hash = id;
        const quote = `> ${text.replaceAll('\n', '\n> ')}\n\n— ${postTitle} · ${url.href}`;
        const success = await copyText(quote);
        if (!item.isConnected || !dialog.open) return;
        status.textContent = success ? labels.copied : labels.failed;
        if (!success) {
          const fallback = part<HTMLTextAreaElement>(item, 'textarea');
          fallback.hidden = false;
          fallback.value = quote;
          fallback.select();
        }
      };
      part<HTMLButtonElement>(item, '[data-fold-remove]').onclick = () => {
        const i = Array.from(list.children).indexOf(item);
        toggle(id);
        (list.children[Math.min(i, list.childElementCount - 1)]?.querySelector('a') ?? dialog.querySelector('button'))?.focus();
      };
      list.append(item);
    }
  }

  let chapter = postTitle ?? '';
  for (const paragraph of post.querySelectorAll<HTMLElement>(
    'article.prose > .custom-content > :is(h2, h3, p[data-fold-target])',
  )) {
    if (paragraph.tagName !== 'P') {
      chapter = paragraph.textContent?.trim() || chapter;
      continue;
    }
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'fold-tab';
    tab.onclick = () => toggle(paragraph.id);
    paragraph.tabIndex = -1;
    paragraph.append(tab);
    passages.set(paragraph.id, { paragraph, tab, chapter });
  }
  if (!passages.size) return;
  read();
  refresh();
  tool.disabled = false;
  document.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element && event.target.closest('[data-fold-show]'))) return;
      renderList();
      dialog.showModal();
      list.parentElement?.scrollTo(0, 0);
    },
    { signal },
  );
  dialog.addEventListener(
    'click',
    (event) => {
      if (event.target === dialog || (event.target instanceof Node && shelf.contains(event.target))) dialog.close();
    },
    { signal },
  );
  window.addEventListener(
    'storage',
    (event) => {
      if (temporary || (event.key !== null && event.key !== storageKey)) return;
      read();
      refresh();
      if (dialog.open) renderList();
    },
    { signal },
  );
  signal.addEventListener('abort', () => {
    window.clearTimeout(timer);
    dialog.close();
    for (const { tab } of passages.values()) tab.remove();
  });
}
