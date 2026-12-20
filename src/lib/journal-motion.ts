import { readMotionLevel, subscribeMotionLevel } from '@lib/motion-level';

/** One cancellable transition per spread. New input always supersedes the old motion. */
export function journalMotion() {
  let running: Animation[] = [];
  const cancel = () => {
    for (const animation of running) animation.cancel();
    running = [];
  };
  const stop = subscribeMotionLevel(cancel);
  document.addEventListener(
    'astro:before-swap',
    () => {
      cancel();
      stop();
    },
    { once: true },
  );
  return (play: (full: boolean) => Animation[]) => {
    cancel();
    const level = readMotionLevel();
    if (level !== 'reduced') running = play(level === 'lively');
  };
}

export function revealStory(container: HTMLElement, side: number, full: boolean) {
  const easing = 'cubic-bezier(.21,.7,.15,1)';
  if (!full) return [container.animate({ opacity: [0.3, 1] }, { duration: 170 })];
  const effects: Animation[] = [];
  const image = container.querySelector('img');
  if (image) {
    effects.push(
      image.animate(
        [
          {
            transform: `scale(1.08) translateX(${side * 2}%)`,
            clipPath: side > 0 ? 'inset(0 0 0 55%)' : 'inset(0 55% 0 0)',
            opacity: 0.55,
          },
          { transform: 'none', clipPath: 'inset(0 0 0 0)', opacity: 1 },
        ],
        { duration: 640, easing },
      ),
    );
  }
  const lines = container.querySelectorAll('.feature-text > *, figcaption, .proof-title, .proof-summary');
  lines.forEach((line, index) => {
    effects.push(
      line.animate(
        { opacity: [0, 1], transform: ['translateY(12px)', 'none'] },
        { duration: 420, delay: index * 42, easing, fill: 'backwards' },
      ),
    );
  });
  return effects;
}
