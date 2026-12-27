// Scrolling a row under a resting cursor fires pointerenter. Wait for a
// mouse move on the row itself and cancel the invitation on scroll or click.
export function indexPreview(signal: AbortSignal, delay: number) {
  let timer = 0;
  const cancel = () => {
    window.clearTimeout(timer);
    timer = 0;
  };
  signal.addEventListener('abort', cancel, { once: true });
  window.addEventListener('scroll', cancel, { signal, passive: true });
  document.addEventListener('keydown', cancel, { signal, capture: true });
  document.addEventListener('pointerdown', cancel, { signal, capture: true });
  return (row: HTMLElement, preview: () => void) => {
    row.addEventListener(
      'pointermove',
      (event) => {
        if (timer || event.pointerType !== 'mouse' || event.buttons) return;
        timer = window.setTimeout(() => {
          timer = 0;
          preview();
        }, delay);
      },
      { signal, passive: true },
    );
    row.addEventListener('pointerleave', cancel, { signal });
  };
}
