/** One in-memory trip per recent history entry. Never put search terms or a
 * redirect URL in a shared article link. A reload starts with a plain cover. */
interface Trip {
  url: string;
  index: number;
  target: string;
  href: string;
  occurrence: number;
  label: string;
  detail: string;
}

const linksTo = (root: Element, href: string) =>
  Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href]')).filter((link) => link.getAttribute('href') === href);

function departure(source: Element | undefined, from: URL, to: URL): Trip | undefined {
  const link = source?.closest<HTMLAnchorElement>('a[href]');
  const root = link?.closest<HTMLElement>('[data-reading-origin]');
  const href = link?.getAttribute('href');
  const index = history.state?.index;
  if (!link || !root || !href || !Number.isInteger(index) || from.origin !== to.origin || link.origin !== from.origin) return;
  const section = link.closest('section[aria-labelledby]')?.querySelector('h2 span');
  const category = root.querySelector('[data-section-label]');
  const tags = link.matches('.single-tag') ? link.firstChild : root.querySelector('[data-tag-label]');
  const issue = link.closest('.series-exhibition-band')?.querySelector('[data-issue][aria-pressed="true"]');
  const month = root.querySelector<HTMLElement>('[data-viewing]')?.dataset.periodTarget?.replace('month-', '');
  const label = section?.textContent?.trim() || root.dataset.readingOrigin || '';
  const detail = category
    ? [category.textContent, root.querySelector('.album-counter')?.textContent].join(' · ')
    : tags?.textContent?.trim() || issue?.textContent?.trim() || (link.matches('[data-slide-link]') ? month : '') || '';
  return { url: from.href, index, target: to.pathname, href, occurrence: linksTo(root, href).indexOf(link), label, detail };
}

export function setupReadingOrigin() {
  const trips = new Map<number, Trip>();
  document.addEventListener('astro:before-preparation', (event) => {
    if (event.navigationType !== 'push') return;
    const trip = departure(event.sourceElement, event.from, event.to);
    const startIndex = history.state?.index;
    document.addEventListener(
      'astro:before-swap',
      (swap) => {
        for (const index of trips.keys()) if (index > startIndex) trips.delete(index);
        if (!trip || swap.to.pathname !== trip.target || !swap.newDocument.querySelector('[data-previous-edition]')) return;
        trips.set(trip.index + 1, trip);
        if (trips.size > 12) trips.delete(Math.min(...trips.keys()));
      },
      { once: true, signal: event.signal },
    );
  });
  let returningFrom: string | undefined;
  document.addEventListener('astro:before-swap', (event) => {
    returningFrom = event.navigationType === 'traverse' && event.direction === 'back' ? event.from.pathname : undefined;
  });
  document.addEventListener('astro:after-swap', () => {
    const index = history.state?.index;
    const trip = trips.get(index);
    const slip = document.querySelector<HTMLAnchorElement>('[data-previous-edition]');
    if (slip && trip && trip.target === location.pathname) {
      slip.href = trip.url;
      const label = slip.querySelector('span');
      const detail = slip.querySelector('small');
      if (label) label.textContent = trip.label;
      if (detail) detail.textContent = trip.detail;
      const accessible = slip.dataset.previousEdition?.replace('{name}', trip.label) ?? trip.label;
      slip.setAttribute('aria-label', [accessible, trip.detail].filter(Boolean).join(' · '));
      slip.hidden = false;
      slip.addEventListener('click', (e) => {
        const distance = history.state?.index - trip.index;
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.ctrlKey ||
          e.metaKey ||
          e.altKey ||
          e.shiftKey ||
          !Number.isInteger(distance) ||
          distance < 1
        )
          return;
        e.preventDefault();
        history.go(-distance);
      });
    }
    const returning = trips.get(index + 1);
    const root = document.querySelector('[data-reading-origin]');
    if (!root || !returning || returning.target !== returningFrom || returning.url !== location.href) return;
    const link = linksTo(root, returning.href)[returning.occurrence];
    if (!link || link.closest('[hidden],[inert]') || !link.getClientRects().length) return;
    // Some home spread photographs are intentionally hidden from assistive
    // technology. In that case use the paired title as the keyboard target.
    const focus = link.matches('[aria-hidden="true"],[tabindex="-1"]')
      ? linksTo(root, returning.href).find(
          (el) => el.tabIndex >= 0 && !el.closest('[inert],[hidden]') && el.getClientRects().length,
        )
      : link;
    focus?.focus({ preventScroll: true });
  });
}
