import { readMotionLevel } from '@lib/motion-level';

/** Keep deliberate turns on this history entry. A passing pointer is only a preview. */
export function mountTopicPrints(section: HTMLElement) {
  const all = section.querySelector<HTMLButtonElement>('[data-turn-all]');
  const prints = [...section.querySelectorAll<HTMLElement>('[data-topic]')];
  if (!all || !prints.length) return;

  const controller = new AbortController();
  const { signal } = controller;
  const saved = history.state?.topicPrints;
  const pinned = new Set<string>(Array.isArray(saved) ? saved : []);
  const save = () => {
    history.replaceState({ ...history.state, topicPrints: [...pinned] }, '');
  };
  const syncAll = () => {
    all.toggleAttribute(
      'data-showing-index',
      prints.every((print) => print.hasAttribute('data-open')),
    );
  };

  const turns = prints.map((print) => {
    const id = print.dataset.topic ?? '';
    const stage = print.querySelector<HTMLElement>('.topic-stage');
    const toggle = print.querySelector<HTMLButtonElement>('.topic-turn');
    const back = print.querySelector<HTMLElement>('.topic-back');
    if (!stage || !toggle || !back) throw new Error('Incomplete topic print');
    let timer: number | undefined;
    let preview = false;
    let canPreview = true;
    const stopTimer = () => {
      window.clearTimeout(timer);
      timer = undefined;
    };

    function render(open: boolean, delay = 0) {
      stopTimer();
      print.style.setProperty('--turn-delay', `${delay}ms`);
      print.toggleAttribute('data-open', open);
      back?.toggleAttribute('inert', !open);
      toggle?.setAttribute('aria-expanded', String(open));
    }
    function turn(open: boolean, delay = 0) {
      preview = false;
      canPreview = !stage?.matches(':hover');
      if (open) pinned.add(id);
      else pinned.delete(id);
      render(open, delay);
    }
    toggle.hidden = false;
    render(pinned.has(id));
    toggle.addEventListener(
      'click',
      () => {
        turn(!print.hasAttribute('data-open'));
        syncAll();
        save();
      },
      { signal },
    );

    // Keyboard focus never moves to or stays on the hidden side.
    print.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape' || !print.hasAttribute('data-open')) return;
        toggle.focus({ preventScroll: true });
        turn(false);
        syncAll();
        save();
      },
      { signal },
    );
    const keepPreview = () => {
      if (!preview) return;
      preview = false;
      pinned.add(id);
      save();
    };
    back.addEventListener('focusin', keepPreview, { signal });
    back.addEventListener('click', keepPreview, { capture: true, signal });

    // Wait for real mouse movement and intent. Scrolling past a print, tapping it
    // or exploring with a keyboard should never start a delayed flip.
    stage.addEventListener(
      'pointermove',
      (event) => {
        if (
          event.pointerType !== 'mouse' ||
          !canPreview ||
          pinned.has(id) ||
          preview ||
          event.buttons ||
          readMotionLevel() !== 'lively'
        )
          return;
        if (toggle.contains(event.target as Node)) {
          stopTimer();
          return;
        }
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        stage.style.setProperty('--light-x', `${Math.round(x * 100)}%`);
        stage.style.setProperty('--light-y', `${Math.round(y * 100)}%`);
        if (timer !== undefined) return;
        timer = window.setTimeout(() => {
          timer = undefined;
          if (readMotionLevel() !== 'lively' || !stage.matches(':hover') || stage.matches(':focus-within')) return;
          preview = true;
          render(true);
          syncAll();
        }, 520);
      },
      { signal },
    );
    stage.addEventListener('pointerdown', stopTimer, { signal });
    stage.addEventListener(
      'click',
      (event) => {
        if (!print.hasAttribute('data-open') && !toggle.contains(event.target as Node)) toggle.click();
      },
      { signal },
    );
    stage.addEventListener(
      'pointerleave',
      () => {
        stopTimer();
        canPreview = true;
        if (preview) {
          preview = false;
          render(false);
          syncAll();
        }
      },
      { signal },
    );
    window.addEventListener('scroll', stopTimer, { passive: true, signal });
    signal.addEventListener('abort', stopTimer, { once: true });
    return turn;
  });

  all.hidden = false;
  syncAll();
  all.addEventListener(
    'click',
    () => {
      const open = !all.hasAttribute('data-showing-index');
      const stagger = readMotionLevel() === 'lively' ? 55 : 0;
      turns.forEach((turn, index) => {
        turn(open, Math.min(index, 5) * stagger);
      });
      syncAll();
      save();
    },
    { signal },
  );
  document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
}
