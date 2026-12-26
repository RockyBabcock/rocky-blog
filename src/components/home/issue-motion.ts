import { journalMotion } from '@lib/journal-motion';
import { bindPrintDrag, printMotion, printPart } from '@lib/print-motion';

export function selectIssue(band: HTMLElement, index: number) {
  for (const selector of ['.issue-proof', '.issue-print', '.issue-contents nav']) {
    band.querySelectorAll<HTMLElement>(selector).forEach((item, i) => {
      item.inert = i !== index;
    });
  }
  for (const button of band.querySelectorAll<HTMLElement>('[data-issue]')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.issue) === index));
  }
}

function leaf(outgoing: HTMLElement, incoming: HTMLElement, direction: number, full: boolean) {
  if (!full)
    return [
      outgoing.animate({ visibility: ['visible', 'visible'] }, { duration: 190 }),
      incoming.animate({ zIndex: [1, 1], opacity: [0, 1] }, { duration: 190 }),
    ];
  const side = Math.sign(direction);
  const hinge = side > 0 ? 'left center' : 'right center';
  const timing: KeyframeAnimationOptions = {
    duration: 760,
    easing: 'cubic-bezier(.3,.32,.18,1)',
    fill: 'both',
  };
  // Both prints are visible for a preview, but only the committed issue is interactive.
  // Rotate the near leaf towards the reader and let its cast shadow travel with the edge.
  const lift = (angle: number) => `perspective(2200px) rotateY(${-side * angle}deg) scaleX(${1 - angle / 135})`;
  return [
    outgoing.animate(
      [
        { visibility: 'visible', zIndex: 2, transformOrigin: hinge, transform: lift(0) },
        { visibility: 'visible', zIndex: 2, transformOrigin: hinge, transform: lift(89.95) },
      ],
      timing,
    ),
    incoming.animate(
      [
        { visibility: 'visible', zIndex: 1, transform: 'scale(1.035)' },
        { visibility: 'visible', zIndex: 1, transform: 'none' },
      ],
      timing,
    ),
    printPart(outgoing, '.paper-sheen').animate(
      [
        { opacity: 0, transform: `translateX(${side * 75}%)` },
        { opacity: 0.86, offset: 0.47 },
        { opacity: 0.06, transform: `translateX(${-side * 66}%)` },
      ],
      timing,
    ),
    printPart(incoming, '.paper-shade').animate(
      [
        { opacity: 0.85, transform: `translateX(${side * 55}%)` },
        { opacity: 0.6, offset: 0.6 },
        { opacity: 0, transform: `translateX(${-side * 62}%)` },
      ],
      timing,
    ),
  ];
}

export function bindSeries(band: HTMLElement) {
  const picker = band.querySelector<HTMLElement>('.issue-picker');
  if (!picker?.hidden) return;
  const buttons = [...picker.querySelectorAll<HTMLButtonElement>('[data-issue]')].reverse();
  const prints = band.querySelectorAll<HTMLElement>('.issue-print');
  const proofs = band.querySelectorAll<HTMLElement>('.issue-proof');
  const contents = band.querySelectorAll<HTMLElement>('.issue-contents nav');
  const cover = printPart(band, '.issue-prints');
  const corner = printPart<HTMLButtonElement>(cover, '.issue-corner');
  const olderLabel = corner.getAttribute('aria-label');
  const cornerText = printPart(corner, 'span');
  const strip = printPart(picker, '.issue-numbers');
  const controller = new AbortController();
  const motion = journalMotion();
  const pages = printMotion(controller.signal);
  const wrap = (i: number) => (i + buttons.length) % buttons.length;
  let current = buttons.findIndex((button) => button.getAttribute('aria-pressed') === 'true');
  function syncPicker() {
    const button = buttons[current];
    strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2;
    const older = buttons[wrap(current + 1)];
    cornerText.textContent = `Vol. ${older.textContent?.trim()}`;
    corner.setAttribute('aria-label', `${older === buttons[0] ? corner.dataset.latest : olderLabel} · ${older.title}`);
  }
  function turn(index: number, direction: number, focus = false) {
    const next = wrap(index);
    if (next === current) return;
    const outgoing = prints[current];
    current = next;
    selectIssue(band, next);
    if (focus) buttons[next].focus({ preventScroll: true });
    syncPicker();
    pages.commit(next, (full) => leaf(outgoing, prints[next], direction, full));
    motion((full) => {
      const side = Math.sign(direction);
      const easing = 'cubic-bezier(.23,.68,.15,1)';
      if (!full)
        return [proofs[next], contents[next]].map((element) => element.animate({ opacity: [0, 1] }, { duration: 190 }));
      const effects = [
        contents[next].animate(
          { opacity: [0, 1], transform: ['translateY(7px)', 'none'] },
          { duration: 370, delay: 195, easing, fill: 'backwards' },
        ),
      ];
      Array.from(proofs[next].children).forEach((line, i) => {
        effects.push(
          line.animate(
            { opacity: [0, 1], transform: [`translateX(${side * 16}px)`, 'none'] },
            { duration: 390, delay: i * 48, easing, fill: 'backwards' },
          ),
        );
      });
      return effects;
    });
  }
  picker.hidden = false;
  corner.hidden = false;
  syncPicker();
  cover.addEventListener('dragstart', (event) => event.preventDefault());
  const stopDrag = bindPrintDrag({
    surface: band,
    signal: controller.signal,
    accepts: (target, pointer) =>
      !target.closest('button,.issue-picker,.issue-contents,.photo-credit-chip') &&
      (cover.contains(target) || (pointer === 'touch' && !!target.closest('.issue-proofs'))),
    preview(direction, fraction) {
      const target = wrap(current - direction);
      const progress = Math.min(0.84, (fraction * band.clientWidth) / cover.clientWidth);
      pages.seek(target, progress, () => leaf(prints[current], prints[target], direction, true));
    },
    release(direction) {
      if (direction) turn(current - direction, direction);
      else pages.recoil();
    },
  });
  corner.addEventListener('click', () => {
    stopDrag();
    turn(current + 1, -1);
  });
  picker.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button');
    if (!button) return;
    stopDrag();
    const index = Number(button.dataset.issue ?? current - Number(button.dataset.issueStep));
    turn(index, current - index);
  });
  picker.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    stopDrag();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    turn(current - step, step, true);
  });
  document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
}
