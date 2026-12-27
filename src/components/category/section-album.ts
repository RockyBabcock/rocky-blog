import { indexPreview } from '@lib/index-preview';
import { journalMotion } from '@lib/journal-motion';
import { bindPrintDrag, printMotion, printPart } from '@lib/print-motion';

const number = (i: number) => String(i).padStart(2, '0');

export function bindSectionAlbum(root: HTMLElement) {
  const picks = [...root.querySelectorAll<HTMLButtonElement>('[data-section-pick]')];
  if (!picks.length || root.hasAttribute('data-bound')) return;
  root.setAttribute('data-bound', '');
  const controller = new AbortController();
  const { signal } = controller;
  const motion = journalMotion();
  const stage = printPart(root, '.album-window');
  const strip = printPart(root, '.section-proofs');
  const arrows = printPart(root, '.index-stepper');
  const label = printPart(root, '[data-section-label]');
  const counter = printPart(root, '.album-counter');
  const status = printPart(root, '[role="status"]');
  const note = printPart(root, '.section-note p');
  const proofs = [...strip.querySelectorAll<HTMLButtonElement>('[data-proof]')];
  const sheets = new Map(
    [...stage.querySelectorAll<HTMLElement>('[data-section-sheet]')].map((sheet) => [sheet.dataset.sectionSheet, sheet]),
  );
  const groupSlugs = picks.map((pick) => JSON.parse(pick.dataset.articles ?? '[]') as string[]);
  // The image on each sheet belongs to that article permanently. A late
  // response can refine its own proof, never a different selection.
  const loading = new WeakSet<HTMLImageElement>();
  function sharpen(image: HTMLImageElement, proof?: HTMLButtonElement) {
    const cover = image.dataset.cover;
    if (!cover || !proof || loading.has(image)) return;
    const thumb = printPart<HTMLImageElement>(proof, 'img').src;
    const fallback = () => {
      if (signal.aborted) return;
      loading.delete(image);
      if (image.src !== thumb) image.src = thumb;
    };
    loading.add(image);
    if (image.getAttribute('src') === cover) {
      if (image.complete && !image.naturalWidth) fallback();
      else image.addEventListener('error', fallback, { once: true, signal });
      return;
    }
    const full = new Image();
    full.src = cover;
    void full.decode().then(() => {
      if (signal.aborted) return;
      image.addEventListener('error', fallback, { once: true, signal });
      image.src = cover;
    }, fallback);
  }
  let group = -1;
  let current = 0;
  const onPreview = indexPreview(signal, 110);
  const drag = printMotion(signal);
  const remember = () => history.replaceState({ ...history.state, sectionPrint: groupSlugs[group][current] }, '');
  function show(nextGroup: number, next: number, source: 'initial' | 'pointer' | 'control') {
    const slugs = groupSlugs[nextGroup];
    const index = (next + slugs.length) % slugs.length;
    if (group === nextGroup && index === current) return;
    const forward = group === nextGroup ? next > current : nextGroup > group;
    const slug = slugs[index];
    const sheet = sheets.get(slug);
    if (!sheet) return;
    const outgoing = stage.querySelector<HTMLImageElement>('article:not([hidden]) .album-frame img');
    const picked = picks[nextGroup];
    note.textContent = sheet.dataset.summary ?? '';
    note.lang = printPart(sheet, 'strong').lang;
    const image = printPart<HTMLImageElement>(sheet, 'img');
    const frame = printPart(sheet, '.album-frame');
    if (group !== nextGroup) {
      for (const button of picks) button.setAttribute('aria-pressed', String(button === picked));
      label.textContent = printPart(picked, '.category-toc-name').textContent;
      for (const proof of proofs) proof.hidden = !slugs.includes(proof.dataset.proof ?? '');
      arrows.hidden = strip.hidden = slugs.length < 2;
    }
    group = nextGroup;
    current = index;
    for (const proof of proofs) proof.setAttribute('aria-pressed', String(proof.dataset.proof === slug));
    const selected = proofs.find((item) => item.dataset.proof === slug);
    sharpen(image, selected);
    if (selected && !strip.hidden) {
      const left = selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2;
      strip.scrollTo({ left, behavior: 'instant' });
    }
    for (const item of sheets.values()) item.hidden = item !== sheet;
    counter.textContent = `${number(current + 1)} / ${number(slugs.length)}`;
    if (source === 'control') {
      status.textContent = `${label.textContent} · ${counter.textContent} · ${printPart(sheet, 'strong').textContent}`;
      remember();
    }
    if (source === 'initial') return;
    motion((full) => {
      if (!full) return [sheet.animate({ opacity: [0.6, 1] }, { duration: 150 })];
      const ease = 'cubic-bezier(.18,.74,.22,1)';
      // Keep the previous print under the moving edge while the next cover sharpens.
      const layers: Animation[] = [];
      if (outgoing) {
        const overlay = outgoing.cloneNode(false) as HTMLImageElement;
        overlay.className = 'departing-print';
        frame.append(overlay);
        const wipe = overlay.animate(
          {
            clipPath: ['inset(0)', forward ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)'],
            transform: ['none', `translateX(${forward ? -5 : 5}%)`],
          },
          { duration: 550, easing: ease },
        );
        void wipe.finished.then(
          () => overlay.remove(),
          () => overlay.remove(),
        );
        layers.push(wipe);
      }
      return [
        ...layers,
        note.animate({ opacity: [0.15, 1], transform: ['translateY(6px)', 'none'] }, { duration: 400, easing: ease }),
        image.animate({ transform: [`scale(1.1) translateX(${forward ? 3 : -3}%)`, 'none'] }, { duration: 720, easing: ease }),
        printPart(sheet, '.section-caption').animate(
          { opacity: [0.25, 1], transform: ['translateY(9px)', 'none'] },
          { duration: 370, easing: ease },
        ),
      ];
    });
  }
  const restore = history.state?.sectionPrint;
  const start = Math.max(
    0,
    groupSlugs.findIndex((slugs) => slugs.includes(restore)),
  );
  show(start, Math.max(0, groupSlugs[start].indexOf(restore)), 'initial');
  const selectGroup = (i: number, source: 'pointer' | 'control') => {
    if (i !== group) show(i, 0, source);
    else if (source === 'control') remember();
  };
  picks.forEach((pick, i) => {
    pick.hidden = false;
    const row = pick.closest<HTMLElement>('li') ?? pick;
    onPreview(row, () => {
      if (stage.querySelector(':focus-visible') || strip.querySelector(':focus-visible')) return;
      selectGroup(i, 'pointer');
    });
    pick.addEventListener('click', () => selectGroup(i, 'control'), { signal });
  });
  for (const proof of proofs)
    proof.addEventListener('click', () => show(group, groupSlugs[group].indexOf(proof.dataset.proof ?? ''), 'control'), {
      signal,
    });
  function step(dir: number) {
    show(group, current + dir, 'control');
  }
  for (const btn of arrows.querySelectorAll<HTMLButtonElement>('button'))
    btn.addEventListener('click', () => step(Number(btn.dataset.step)), { signal });
  printPart(root, '.section-album').addEventListener(
    'keydown',
    (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const onThumb = strip.contains(e.target as Node);
      const onPhoto = stage.contains(e.target as Node);
      step(e.key === 'ArrowRight' ? 1 : -1);
      if (onThumb) printPart(strip, '[aria-pressed=true]').focus({ preventScroll: true });
      if (onPhoto) printPart(stage, 'article:not([hidden]) a').focus({ preventScroll: true });
    },
    { signal },
  );
  bindPrintDrag({
    surface: stage,
    signal,
    accepts: (target) => !!target.closest('.album-frame') && groupSlugs[group].length > 1,
    preview: (side, amount) => {
      drag.seek(side, amount, () => {
        const frame = printPart(stage, 'article:not([hidden]) .album-frame');
        return [
          frame.animate({ transform: ['none', `translateX(${-side * 16}%) rotate(${-side * 3}deg)`] }, { duration: 410 }),
        ];
      });
    },
    release: (side) => {
      if (!side) return drag.recoil();
      drag.reset();
      step(side);
    },
  });
  stage.addEventListener('click', remember, { signal });
  document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
}
