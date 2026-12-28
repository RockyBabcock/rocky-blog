import { bindPrintDrag, printMotion, printPart } from '@lib/print-motion';
import { $imageLightboxData } from '@store/modal';

function expose(incoming: HTMLImageElement, outgoing: HTMLImageElement, side: number, full: boolean) {
  const timing: KeyframeAnimationOptions = {
    duration: full ? 890 : 210,
    easing: full ? 'cubic-bezier(.23,.36,.2,1)' : 'ease-out',
    fill: 'both',
  };
  // The mask is wider than the photograph. Its solid ends entirely cover
  // the frame at rest, including the opening image's wider desktop crop.
  const feather = full && CSS.supports('mask-image', 'linear-gradient(black, transparent)');
  const lens = feather
    ? {
        maskImage: `linear-gradient(to ${side > 0 ? 'right' : 'left'},transparent 37%, #000 63%)`,
        maskSize: '280% 100%',
        maskRepeat: 'no-repeat',
      }
    : {};
  return [
    outgoing.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 1, transform: full ? `translateX(${-side * 2}%) scale(1.052)` : 'none' },
      ],
      timing,
    ),
    incoming.animate(
      [
        {
          ...lens,
          zIndex: 1,
          opacity: feather ? 1 : 0,
          maskPosition: side > 0 ? '0% 0%' : '100% 0%',
          transform: full ? `translateX(${side * 2}%) scale(1.085)` : 'none',
        },
        { ...lens, zIndex: 1, opacity: 1, maskPosition: side > 0 ? '100% 0%' : '0% 0%', transform: 'none' },
      ],
      timing,
    ),
  ];
}

// Firefox can reject decode() before a newly inserted <picture> has chosen
// its first candidate. Wait for load, including when the request is cached.
async function decodePlate(image: HTMLImageElement, signal: AbortSignal, sourceChanged = false) {
  if (sourceChanged || !image.complete || !image.currentSrc) {
    await new Promise<void>((resolve, reject) => {
      const cleanup = () => {
        image.removeEventListener('load', loaded);
        image.removeEventListener('error', failed);
        signal.removeEventListener('abort', failed);
      };
      function loaded() {
        cleanup();
        resolve();
      }
      function failed() {
        cleanup();
        reject(new Error('Plate unavailable'));
      }
      image.addEventListener('load', loaded);
      image.addEventListener('error', failed);
      signal.addEventListener('abort', failed, { once: true });
    });
  }
  await image.decode();
}

export function installPlates() {
  const panel = document.querySelector<HTMLElement>('.home-plates');
  const dial = panel?.querySelector<HTMLElement>('.plate-dial');
  const banner = document.querySelector<HTMLElement>('.cover-hero--homepage #banner-box');
  if (!panel || !dial?.inert || !banner?.firstElementChild) return;
  const hero = panel.closest<HTMLElement>('.cover-hero--homepage');
  if (!hero) return;
  const links = panel.querySelectorAll<HTMLAnchorElement>('.plate-source');
  const expand = printPart<HTMLAnchorElement>(panel, '.plate-expand');
  const status = printPart(panel, '[role="status"]');
  const number = printPart(panel, '.plate-position b');
  const picks = dial.querySelectorAll<HTMLButtonElement>('[data-frame]');
  const templates = panel.querySelectorAll('template');
  const frames = new Map<number, Element>([[0, banner.firstElementChild]]);
  const controller = new AbortController();
  const { signal } = controller;
  const pictures = printMotion(signal);
  const labels = printMotion(signal);
  const wrap = (index: number) => (index + links.length) % links.length;
  const active = () => printPart<HTMLImageElement>(banner, 'img:not(.plate-inactive)');
  let current = 0;
  let requested = 0;
  let generation = 0;
  let drag: { target: number; fraction: number; image?: HTMLImageElement } | undefined;

  // Full-resolution alternatives remain in inert templates until requested.
  const load = async (target: number) => {
    let frame = frames.get(target);
    if (!frame) {
      const source = templates[target - 1]?.content.firstElementChild;
      if (!source) throw new Error('Missing photographic plate');
      frame = document.importNode(source, true);
      frames.set(target, frame);
    }
    const image = frame instanceof HTMLImageElement ? frame : printPart<HTMLImageElement>(frame, 'img');
    if (!frame.isConnected) {
      image.classList.add('plate-inactive');
      banner.append(frame);
    }
    try {
      await decodePlate(image, signal);
      return image;
    } catch (error) {
      // Keep the same portrait/landscape selection, but retry using WebP.
      const sources = frame.querySelectorAll('source[type="image/avif"]');
      if (signal.aborted || !sources.length || image.currentSrc.endsWith('.webp')) throw error;
      for (const source of sources) source.remove();
      // The failed request may still be marked complete until selection runs.
      await decodePlate(image, signal, true);
      return image;
    }
  };

  // A drag and its release share one load and at most one fallback.
  const pending = new Map<number, Promise<HTMLImageElement>>();
  const prepare = (target: number) => {
    const existing = pending.get(target);
    if (existing) return existing;
    const request = load(target)
      .catch((error) => {
        if (target !== 0) {
          frames.get(target)?.remove();
          frames.delete(target);
        }
        throw error;
      })
      .finally(() => pending.delete(target));
    pending.set(target, request);
    return request;
  };

  const setLoading = (target?: number) => {
    if (target === undefined) dial.removeAttribute('aria-busy');
    else dial.setAttribute('aria-busy', 'true');
    picks.forEach((pick, i) => {
      if (i === target) pick.setAttribute('aria-busy', 'true');
      else pick.removeAttribute('aria-busy');
    });
  };

  const change = async (step: number, restore = false) => {
    const target = wrap(requested + step);
    requested = target;
    const ticket = ++generation;
    status.textContent = '';
    if (target === current) {
      setLoading();
      pictures.recoil();
      return;
    }
    setLoading(target);
    let next: HTMLImageElement;
    try {
      next = await prepare(target);
    } catch {
      if (ticket !== generation || signal.aborted) return;
      pictures.reset();
      requested = current;
      status.textContent = panel.dataset.error ?? '';
      return;
    } finally {
      if (ticket === generation) setLoading();
    }
    if (ticket !== generation || signal.aborted || !panel.isConnected) return;
    const previous = active();
    previous.classList.add('plate-inactive');
    next.classList.remove('plate-inactive');
    links[current].inert = true;
    links[target].inert = false;
    const file = links[target].dataset.file;
    if (file) expand.href = file;
    picks.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === target));
    });
    number.textContent = String(target + 1).padStart(2, '0');
    hero.style.setProperty('--plate-index', String(target));
    current = target;
    if (restore) return;
    pictures.commit(target, (full) => expose(next, previous, Math.sign(step), full));
    labels.commit(target, (full) =>
      Array.from(links[target].children).map((line, i) =>
        line.animate(
          { opacity: [0, 1], transform: [full ? 'translateY(8px)' : 'none', 'none'] },
          { duration: full ? 440 : 170, delay: full ? 65 + i * 50 : 0, fill: 'backwards', easing: 'ease-out' },
        ),
      ),
    );
    history.replaceState({ ...history.state, homePlate: links[target].dataset.plateId }, '');
  };

  const stopDrag = bindPrintDrag({
    signal,
    surface: hero,
    accepts: (target, pointer) => {
      // The archive line sits in the swipe area on phones. A tap still follows its link.
      if (pointer === 'touch' && target.closest('.hero-scroll-cue, .hero-masthead-meta')) return true;
      return !target.closest('a,button,.home-plates') && (pointer !== 'mouse' || !target.closest('h1,p'));
    },
    preview(side, fraction) {
      const target = wrap(current + side);
      const scrub = () => {
        if (drag?.target === target && drag.image) {
          const incoming = drag.image;
          pictures.seek(target, drag.fraction, () => expose(incoming, active(), side, true));
        }
      };
      if (target === drag?.target) {
        drag.fraction = fraction;
        scrub();
        return;
      }
      generation++;
      requested = current;
      setLoading();
      pictures.reset();
      const preview = { target, fraction };
      drag = preview;
      void prepare(target)
        .then((image) => {
          if (drag !== preview || signal.aborted) return;
          drag.image = image;
          scrub();
        })
        .catch(() => {
          // A preview is speculative. Retry on release and only announce a committed failure.
        });
    },
    release(side) {
      drag = undefined;
      if (side) void change(side);
      else pictures.recoil();
    },
  });
  // Browsing the originals is speculative until the viewer closes. Pass the final choice
  // through the same decode guard as a swipe, including when another request is in flight.
  const unlisten = $imageLightboxData.listen((viewer, previous) => {
    if (viewer || !previous || !panel.isConnected) return;
    const target = [...links].findIndex((link) => link.dataset.file === previous.src);
    if (target >= 0) void change(target - requested);
  });
  signal.addEventListener('abort', unlisten, { once: true });
  dial.inert = false;
  document.addEventListener('astro:before-swap', () => controller.abort(), { once: true });
  dial.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button');
    if (!button) return;
    stopDrag();
    const frame = button.dataset.frame;
    void change(frame === undefined ? Number(button.dataset.step) : Number(frame) - requested);
  });
  dial.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    stopDrag();
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    if ((event.target as Element).closest('[data-frame]')) picks[wrap(requested + step)].focus({ preventScroll: true });
    void change(step);
  });
  const saved = [...links].findIndex((link) => link.dataset.plateId === history.state?.homePlate);
  if (saved > 0) void change(saved, true);
}
