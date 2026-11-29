import type { RouterItem } from '@lib/config/types';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// =============================================================================
// Navigation Utilities
// =============================================================================

/**
 * Extract the base slug from a navigation path
 * @param path - Navigation path (e.g., '/weekly', '/reading?page=1')
 * @returns Normalized slug or null if invalid
 * @example normalizeNavSlug('/weekly') => 'weekly'
 * @example normalizeNavSlug('/posts/1') => null (has nested path)
 */
export function normalizeNavSlug(path: string): string | null {
  const trimmed = path.trim();
  if (!trimmed.startsWith('/')) return null;

  // Remove query string and hash, then trailing slashes
  const basePath = trimmed.split(/[?#]/)[0].replace(/\/+$/, '');
  if (!basePath || basePath === '/') return null;

  const slug = basePath.slice(1); // Remove leading '/'
  // Only return single-segment paths (no nested routes)
  if (!slug || slug.includes('/')) return null;

  return slug.toLowerCase();
}

/**
 * Return the safe absolute HTTP(S) URL for an external navigation item, or `null` if unavailable.
 */
export function getValidExternalNavUrl(item: Pick<RouterItem, 'external' | 'url'>): string | null {
  if (!item.external || typeof item.url !== 'string') return null;
  const trimmed = item.url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname) {
      return parsed.href;
    }
  } catch {
    // Fall through to null
  }
  return null;
}

/**
 * Filter navigation items based on enabled series slugs.
 * Preserves external project entries (including unconfigured `url: null` entries)
 * and removes items pointing to disabled series routes.
 */
export function filterNavItems(
  items: RouterItem[],
  configuredSlugs: Set<string>,
  enabledSlugs: Set<string>,
  reservedSlugs: Set<string>,
): RouterItem[] {
  return items
    .map((item) => {
      // External project entries bypass internal series-slug filtering and stay visible even when url is null.
      if (item.external) {
        return { ...item, children: undefined };
      }

      // Recursively filter children first
      const children = item.children ? filterNavItems(item.children, configuredSlugs, enabledSlugs, reservedSlugs) : undefined;
      const slug = item.path ? normalizeNavSlug(item.path) : null;

      // Filter out disabled series routes
      if (slug && configuredSlugs.has(slug) && !enabledSlugs.has(slug)) {
        return null;
      }

      // Filter out empty parent items (no path and no children)
      if (!item.path && (!children || children.length === 0)) {
        return null;
      }

      return children && children.length > 0 ? { ...item, children } : { ...item, children: undefined };
    })
    .filter((item): item is RouterItem => Boolean(item));
}
