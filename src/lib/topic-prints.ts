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
    let preview = false;

    function render(open: boolean, delay = 0) {
      print.style.setProperty('--turn-delay', `${delay}ms`);
      print.toggleAttribute('data-open', open);
      back?.toggleAttribute('inert', !open);
      toggle?.setAttribute('aria-expanded', String(open));
    }
    function turn(open: boolean, delay = 0) {
      preview = false;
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

    // Enter is synchronous, even on a stationary trackpad. A touch pointer
    // synthesizes pointerenter on contact and must remain tap-controlled.
    stage.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType !== 'mouse' || event.buttons || pinned.has(id) || stage.querySelector(':focus-visible')) return;
        preview = true;
        render(true);
        syncAll();
      },
      { signal },
    );
    stage.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse' || readMotionLevel() !== 'lively') return;
        const bounds = stage.getBoundingClientRect();
        stage.style.setProperty('--light-x', `${Math.round(event.clientX - bounds.left)}px`);
        stage.style.setProperty('--light-y', `${Math.round(event.clientY - bounds.top)}px`);
      },
      { signal },
    );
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
        if (preview) {
          preview = false;
          render(false);
          syncAll();
        }
      },
      { signal },
    );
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
