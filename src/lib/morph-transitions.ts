/**
 * Shared-element choreography for Astro's ClientRouter.
 *
 * Elements marked with `data-morph` carry a `transition:name` that pairs them across pages
 * (post card title ⇄ post cover title). Only a pair with both ends on screen keeps its name;
 * every other marked element is unnamed for that navigation, so unpaired titles never
 * linger above the page cross-fade and a far-away end never swoops across the viewport.
 * The incoming end skips its load-time `motion-rise` so the morph is its only motion.
 */

import { isMotionDisabled, readMotionLevel, subscribeMotionLevel } from '@lib/motion-level';
import { articleSource } from '@lib/reading-origin';

const MORPH_SELECTOR = '[data-morph]';

export function postTitleMorphName(slug: string): string {
  return `post-title-${slug}`;
}

function morphElements(root: ParentNode): NodeListOf<HTMLElement> {
  return root.querySelectorAll<HTMLElement>(MORPH_SELECTOR);
}

function isOnScreen(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < window.innerHeight &&
    rect.left < window.innerWidth
  );
}

function unname(element: HTMLElement): void {
  element.style.viewTransitionName = 'none';
  element.removeAttribute('data-photo-flight');
  element.removeAttribute('data-return-print');
}

// The photograph travels, while captions and credits stay in their own type size.
// Never pair two cards or two headers, even when translations share a slug.
const PHOTO = 'journal-photo';
const PHOTO_SELECTOR = '[data-photo-key]';

function visiblePlate(element: HTMLElement) {
  return !element.closest('[hidden], [inert]') && isOnScreen(element);
}

const printArea = (link?: Element) =>
  link?.closest('[data-shelf-card], [data-folio], .note-side, .post-pagination-card, .featured-lead-card');

function pairPhoto(incoming: Document, traverse: boolean, source?: Element, returning?: Element) {
  const current = document.querySelectorAll<HTMLElement>(PHOTO_SELECTOR);
  for (const plate of current) unname(plate);
  if (isMotionDisabled() || document.documentElement.classList.contains('focus-mode')) return;
  // A saved article may appear in both the reading spread and the grid.
  const origin = printArea(source);
  const destination = printArea(returning);
  const targets = Array.from(incoming.querySelectorAll<HTMLElement>(PHOTO_SELECTOR));
  for (const plate of current) {
    const key = plate.dataset.photoKey;
    if (!key || (origin && !origin.contains(plate)) || !visiblePlate(plate)) continue;
    const image =
      plate instanceof HTMLImageElement ? plate : plate.querySelector<HTMLImageElement>('img:not([data-current=false])');
    if (!image?.naturalWidth) continue;
    const target = targets.find(
      (other) =>
        other.dataset.photoKey === key &&
        (!destination || destination.contains(other)) &&
        other.classList.contains('cover-hero') !== plate.classList.contains('cover-hero') &&
        // A history traversal restores the selected spread before the swap.
        (!other.closest('[hidden], [inert]') ||
          (traverse &&
            other.closest(
              '.issue-print, .featured-lead-card, .writing-proof, [data-section-sheet], .tag-selection, .archive-calendar-grid',
            ))),
    );
    if (!target) continue;
    const cover = plate.classList.contains('cover-hero') ? plate : target;
    if (readMotionLevel() === 'lively') cover.setAttribute('data-photo-flight', '');
    // Returning thumbnails may still be lazy and outside the parser's viewport.
    const incomingImage = target instanceof HTMLImageElement ? target : target.querySelector('img');
    if (incomingImage) incomingImage.loading = 'eager';
    plate.style.viewTransitionName = PHOTO;
    target.style.viewTransitionName = PHOTO;
    return { target, sourceRect: plate.getBoundingClientRect() };
  }
}

/**
 * The UA morphs every named group by animating its width and height, which only runs on the main
 * thread, so a flying title stalls whenever a long incoming page is still rendering. Each morph is
 * replaced by its transform-only equivalent, which the compositor runs on its own: the group only
 * translates, and the image pair (laid out at the final width) scales from its top-left corner.
 * Old and new images are sized from the group width alone, so the result is pixel-identical.
 */
function compositeGroupMorphs(transition: ViewTransition): void {
  const replacements: Animation[] = [];
  for (const animation of document.getAnimations()) {
    const effect = animation.effect;
    if (!(effect instanceof KeyframeEffect)) continue;
    const group = effect.pseudoElement;
    if (!group?.startsWith('::view-transition-group(') || group === '::view-transition-group(root)') continue;

    // Photos change aspect ratio. Let the UA interpolate their crop in both axes.
    if (group === `::view-transition-group(${PHOTO})`) continue;
    const [from, to] = effect.getKeyframes();
    const fromWidth = Number.parseFloat(String(from?.width));
    const toWidth = Number.parseFloat(String(to?.width));
    const { duration, delay } = effect.getTiming();
    if (!from || !to || !fromWidth || !toWidth || typeof duration !== 'number' || duration <= 0) continue;

    const timing: KeyframeAnimationOptions = { duration, delay, easing: from.easing ?? 'linear', fill: 'both' };
    const target = effect.target ?? document.documentElement;
    animation.cancel();
    replacements.push(
      target.animate([{ transform: from.transform }, { transform: to.transform }], { ...timing, pseudoElement: group }),
    );
    replacements.push(
      target.animate([{ transform: `scale(${fromWidth / toWidth})` }, { transform: 'none' }], {
        ...timing,
        pseudoElement: group.replace('-group(', '-image-pair('),
      }),
    );
  }
  // fill:both keeps animations alive even after the pseudo-elements disappear.
  const release = () => {
    for (const animation of replacements) animation.cancel();
  };
  void transition.finished.then(release, release);
}

export function setupMorphTransitions(): void {
  const clearTurn = () => {
    const root = document.documentElement;
    delete root.dataset.photoTurn;
    delete root.dataset.photoThumb;
    root.style.removeProperty('--print-travel');
  };
  let pairs = new Set<string>();
  let incomingPhoto: ReturnType<typeof pairPhoto>;
  let destination: { scrollY: number; scrollX: number } | undefined;
  let generation = 0;

  document.addEventListener('astro:before-preparation', (event) => {
    // scrollend from the outgoing article can fire after popstate, while the
    // previous page is being fetched. Take the entry's position before that race.
    const traversing = event.navigationType === 'traverse';
    const position =
      traversing && Number.isFinite(history.state?.scrollY)
        ? { scrollY: history.state.scrollY, scrollX: history.state.scrollX ?? 0 }
        : undefined;
    const load = event.loader;
    // Decide the pairs once the next page is fetched but before the old-state snapshot.
    event.loader = async () => {
      await load();
      if (event.signal.aborted) return;
      generation++;
      destination = position;
      const index = history.state?.index;
      const back = traversing && event.direction === 'back';
      const returning = back ? articleSource(event.newDocument, index, event.to, event.from) : undefined;
      const source = traversing && !back ? articleSource(document, index - 1, event.from, event.to) : event.sourceElement;
      incomingPhoto = !traversing && event.to.hash ? undefined : pairPhoto(event.newDocument, traversing, source, returning);
      // A full spread sets the title once, at the cover's final line breaks.
      // Leave it in the page on the print side, including its keyboard outline.
      const incoming = new Set(
        incomingPhoto && readMotionLevel() === 'lively'
          ? []
          : Array.from(morphElements(event.newDocument), (element) => element.dataset.morph),
      );
      pairs = new Set();
      for (const element of morphElements(document)) {
        element.style.viewTransitionName = '';
        const name = element.dataset.morph ?? '';
        if (incoming.has(name) && isOnScreen(element)) pairs.add(name);
        else unname(element);
      }
    };
  });

  document.addEventListener('astro:before-swap', (event) => {
    const transition = event.viewTransition;
    const photo = incomingPhoto?.target;
    const current = generation;
    if (photo?.hasAttribute('data-photo-flight')) {
      // Load enhancement chunks in parallel, but leave the camera move to
      // the compositor. Scope the barrier to this one incoming document.
      Object.assign(event.newDocument.body, { coverArrival: transition.finished });
    }
    const clearPhoto = () => {
      if (photo && generation === current) {
        clearTurn();
        unname(photo);
        if (photo.classList.contains('cover-hero'))
          for (const el of photo.querySelectorAll('.motion-rise')) el.classList.remove('motion-rise');
      }
    };
    void transition.finished.then(clearPhoto, clearPhoto);
    const stopReducedTransition = () => {
      if (isMotionDisabled()) transition.skipTransition();
    };
    const unsubscribe = subscribeMotionLevel(stopReducedTransition);
    stopReducedTransition();
    void transition.finished.then(unsubscribe, unsubscribe);
    transition.ready
      .then(() => {
        if (!isMotionDisabled()) compositeGroupMorphs(transition);
      })
      .catch(() => {});
    for (const element of morphElements(event.newDocument)) {
      if (pairs.has(element.dataset.morph ?? '')) element.classList.remove('motion-rise');
      else unname(element);
    }
  });

  // The new DOM is in place and scroll is restored; the new-state snapshot is still to come.
  document.addEventListener('astro:after-swap', () => {
    // Astro restores history via scrollTo(x, y), which can inherit smooth CSS
    // scrolling. Land at the stored position *before* measuring the returning plate.
    if (destination) {
      if (history.state?.scrollY !== destination.scrollY || history.state?.scrollX !== destination.scrollX) {
        history.replaceState({ ...history.state, ...destination }, '');
      }
      window.scrollTo({ top: destination.scrollY, left: destination.scrollX, behavior: 'instant' });
      destination = undefined;
    } else if (location.hash) {
      // Cross-page fragments should be in the incoming snapshot. Otherwise
      // smooth scrolling can animate through an entire long article first.
      document
        .querySelector('article.prose :is(h2, h3, p[data-fold-target]):target')
        ?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    clearTurn();
    if (incomingPhoto) {
      const { target, sourceRect } = incomingPhoto;
      if (!visiblePlate(target)) unname(target);
      else if (readMotionLevel() === 'lively') {
        const root = document.documentElement;
        const opening = target.classList.contains('cover-hero');
        const end = target.getBoundingClientRect();
        const [print, cover] = opening ? [sourceRect, end] : [end, sourceRect];
        root.dataset.photoTurn = opening ? 'open' : 'return';
        if (!opening) target.dataset.returnPrint = '';
        if (print.width < 240) root.dataset.photoThumb = '';
        root.style.setProperty('--print-travel', `${print.bottom - cover.bottom}px`);
      }
    }
    incomingPhoto = undefined;
    for (const element of morphElements(document)) {
      if (pairs.has(element.dataset.morph ?? '') && !isOnScreen(element)) unname(element);
    }
  });
}
