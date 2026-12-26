import { resolveLightboxSwipe } from './lightbox-gestures';
import { readMotionLevel, subscribeMotionLevel } from './motion-level';

export function printPart<T extends HTMLElement = HTMLElement>(parent: ParentNode, selector: string) {
  const part = parent.querySelector<T>(selector);
  if (!part) throw new Error(`Missing print element ${selector}`);
  return part;
}

type Direction = 1 | -1;

/**
 * Keep a single set of Web Animations for the gesture and its release.
 * The DOM always contains the committed state. Cancelling never has to
 * reconstruct the active link or wait for an animation to finish.
 */
export function printMotion(signal: AbortSignal) {
  let tracks: Animation[] = [];
  let preview: number | undefined;

  function reset() {
    for (const animation of tracks) animation.cancel();
    tracks = [];
    preview = undefined;
  }

  const unsubscribe = subscribeMotionLevel(reset);
  signal.addEventListener('abort', () => {
    unsubscribe();
    reset();
  });

  function settle(reverse: boolean) {
    preview = undefined;
    const group = tracks;
    for (const track of group) {
      if (reverse) track.playbackRate = -1.8;
      track.play();
    }
    void Promise.allSettled(group.map((track) => track.finished)).then(() => {
      if (group === tracks) reset();
    });
  }

  return {
    seek(index: number, fraction: number, create: () => Animation[]) {
      if (readMotionLevel() !== 'lively' || signal.aborted) return;
      if (preview !== index) {
        reset();
        preview = index;
        tracks = create();
        // A quadratic ease-out has an exact inverse. While held, map
        // distance back to time so that the paper stays under the finger.
        for (const track of tracks) {
          track.effect?.updateTiming({ easing: 'cubic-bezier(.333333,.666667,.666667,1)' });
          track.pause();
        }
      }
      const time = 1 - Math.sqrt(1 - fraction);
      for (const track of tracks) {
        track.currentTime = time * Number(track.effect?.getComputedTiming().endTime ?? 0);
      }
    },
    commit(index: number, create: (full: boolean) => Animation[]) {
      const level = readMotionLevel();
      if (level === 'reduced' || signal.aborted) return reset();
      if (preview !== index) {
        reset();
        tracks = create(level === 'lively');
      }
      settle(false);
    },
    recoil() {
      if (preview === undefined) return;
      if (!tracks[0]?.currentTime) reset();
      else settle(true);
    },
    reset,
  };
}

interface DragOptions {
  surface: HTMLElement;
  signal: AbortSignal;
  accepts: (target: Element, pointer: string) => boolean;
  preview: (side: Direction, fraction: number) => void;
  release: (side?: Direction) => void;
}

/** Lock only after clear horizontal intent. Let native scrolling, zoom and taps win by default. */
export function bindPrintDrag({ surface, signal, accepts, preview, release }: DragOptions) {
  let start: PointerEvent | null = null;
  let dragging = false;
  let suppressClick = false;

  function end(side?: Direction) {
    if (!start) return;
    const pointer = start.pointerId;
    start = null;
    if (surface.hasPointerCapture(pointer)) surface.releasePointerCapture(pointer);
    if (dragging || side) {
      suppressClick = true;
      dragging = false;
      surface.removeAttribute('data-dragging');
      release(side);
    }
  }

  surface.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary) {
        end();
        return;
      }
      suppressClick = false;
      if (event.button === 0 && accepts(event.target as Element, event.pointerType)) start = event;
    },
    { signal },
  );

  surface.addEventListener(
    'pointermove',
    (event) => {
      if (!start || event.pointerId !== start.pointerId) return;
      const dx = start.clientX - event.clientX;
      const dy = Math.abs(start.clientY - event.clientY);
      if (!dragging) {
        if (dy > 9 && dy >= Math.abs(dx)) return end();
        if (Math.abs(dx) <= 9 || Math.abs(dx) < dy * 1.2) return;
        dragging = true;
        surface.setPointerCapture(event.pointerId);
        surface.setAttribute('data-dragging', '');
      }
      if (readMotionLevel() === 'lively') {
        preview(dx > 0 ? 1 : -1, Math.min(0.84, Math.abs(dx) / surface.clientWidth));
      }
    },
    { signal },
  );

  surface.addEventListener(
    'pointerup',
    (event) => {
      if (!start || event.pointerId !== start.pointerId) return;
      const gesture = resolveLightboxSwipe(
        { x: event.clientX - start.clientX, y: event.clientY - start.clientY },
        event.timeStamp - start.timeStamp,
        { width: surface.clientWidth, height: surface.clientHeight },
      );
      end(gesture?.type === 'navigate' ? gesture.direction : undefined);
    },
    { signal },
  );
  const cancel = (event: PointerEvent) => {
    if (start?.pointerId === event.pointerId) end();
  };
  surface.addEventListener('pointercancel', cancel, { signal });
  surface.addEventListener(
    'lostpointercapture',
    (event) => {
      if (event.target === surface) cancel(event);
    },
    { signal },
  );
  surface.addEventListener(
    'pointerleave',
    (event) => {
      if (!dragging) cancel(event);
    },
    { signal },
  );
  surface.addEventListener(
    'click',
    (event) => {
      if (suppressClick && event.detail) {
        suppressClick = false;
        event.preventDefault();
        event.stopPropagation();
      }
    },
    { signal, capture: true },
  );
  window.addEventListener('blur', () => end(), { signal });
  return () => end();
}
