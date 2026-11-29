export type CoverGalleryProvider = 'unsplash' | 'pexels' | 'wikimedia';
export type CoverGalleryLicense = 'unsplash' | 'pexels' | 'cc0-1.0';

export interface CoverGalleryEntry {
  id: string;
  file: string;
  title: string;
  alt: string;
  tags: string[];
  photographer: string;
  provider: CoverGalleryProvider;
  sourceUrl: string;
  downloadUrl: string;
  license: CoverGalleryLicense;
  licenseUrl: string;
  verifiedAt: string;
}

const LICENSE_URLS: Record<CoverGalleryLicense, string> = {
  unsplash: 'https://unsplash.com/license',
  pexels: 'https://www.pexels.com/license/',
  'cc0-1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
};

const PROVIDER_HOSTS: Record<CoverGalleryProvider, { source: string; download: string; license: CoverGalleryLicense }> = {
  unsplash: { source: 'unsplash.com', download: 'images.unsplash.com', license: 'unsplash' },
  pexels: { source: 'pexels.com', download: 'images.pexels.com', license: 'pexels' },
  wikimedia: { source: 'commons.wikimedia.org', download: 'upload.wikimedia.org', license: 'cc0-1.0' },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHttpsUrl(value: unknown, host: string): value is string {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && (parsed.hostname === host || parsed.hostname.endsWith('.' + host));
  } catch {
    return false;
  }
}

function isSlug(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

/** Validate provenance before an image can become a site cover. */
export function validateCoverGalleryEntry(value: unknown): CoverGalleryEntry | null {
  if (!isRecord(value)) return null;
  const provider = value.provider;
  if (provider !== 'unsplash' && provider !== 'pexels' && provider !== 'wikimedia') return null;
  const providerRule = PROVIDER_HOSTS[provider];
  const license = value.license;
  if (license !== 'unsplash' && license !== 'pexels' && license !== 'cc0-1.0') return null;
  if (license !== providerRule.license || value.licenseUrl !== LICENSE_URLS[license]) return null;
  if (!isSlug(value.id) || !isSlug(value.fileName)) return null;
  if (typeof value.title !== 'string' || !value.title.trim()) return null;
  if (typeof value.alt !== 'string' || !value.alt.trim()) return null;
  if (typeof value.photographer !== 'string' || !value.photographer.trim()) return null;
  if (
    !Array.isArray(value.tags) ||
    value.tags.length === 0 ||
    !value.tags.every((tag) => typeof tag === 'string' && tag.trim())
  )
    return null;
  if (!isHttpsUrl(value.sourceUrl, providerRule.source)) return null;
  if (!isHttpsUrl(value.downloadUrl, providerRule.download)) return null;

  const sourcePath = new URL(value.sourceUrl as string).pathname;
  const isPhotoPage =
    (provider === 'unsplash' && sourcePath.startsWith('/photos/')) ||
    (provider === 'pexels' && sourcePath.startsWith('/photo/')) ||
    (provider === 'wikimedia' && sourcePath.startsWith('/wiki/File:'));
  if (!isPhotoPage || !isCalendarDate(value.verifiedAt)) return null;

  return {
    id: value.id,
    file: '/img/gallery/' + value.fileName + '.webp',
    title: value.title.trim(),
    alt: value.alt.trim(),
    tags: value.tags.map((tag) => tag.trim()),
    photographer: value.photographer.trim(),
    provider,
    sourceUrl: value.sourceUrl,
    downloadUrl: value.downloadUrl,
    license,
    licenseUrl: LICENSE_URLS[license],
    verifiedAt: value.verifiedAt,
  };
}

/** Drop malformed, duplicate, or missing local assets before runtime selection. */
export function resolveCoverGallery(entries: readonly unknown[], availableFiles: ReadonlySet<string>): CoverGalleryEntry[] {
  const seenIds = new Set<string>();
  const seenFiles = new Set<string>();
  const resolved: CoverGalleryEntry[] = [];

  for (const candidate of entries) {
    const entry = validateCoverGalleryEntry(candidate);
    if (!entry || !availableFiles.has(entry.file) || seenIds.has(entry.id) || seenFiles.has(entry.file)) continue;
    seenIds.add(entry.id);
    seenFiles.add(entry.file);
    resolved.push(entry);
  }

  return resolved;
}

function hashKey(key: string): number {
  let hash = 2166136261;
  for (const character of key) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Select a stable cover, preferring photos whose subject tags match the post.
 * A stable hash among equally ranked candidates avoids reshuffling between builds/locales.
 */
export function selectCoverEntry(
  key: string,
  entries: readonly CoverGalleryEntry[],
  preferredTags: readonly string[] = [],
): CoverGalleryEntry | undefined {
  if (entries.length === 0) return undefined;

  const requestedTags = new Set(preferredTags.map((tag) => tag.trim().toLowerCase()).filter(Boolean));
  const ranked = entries.map((entry) => ({
    entry,
    score: entry.tags.reduce((total, tag) => total + (requestedTags.has(tag.toLowerCase()) ? 1 : 0), 0),
  }));
  const bestScore = Math.max(...ranked.map((item) => item.score));
  const candidates = bestScore > 0 ? ranked.filter((item) => item.score === bestScore).map((item) => item.entry) : [...entries];
  const context = [...requestedTags].sort().join(',');
  return candidates[hashKey(key + ':' + context) % candidates.length];
}

/** Stable path helper retained for callers that only need an image URL. */
export function selectCoverPath(
  key: string,
  entries: readonly CoverGalleryEntry[],
  preferredTags: readonly string[] = [],
): string | undefined {
  return selectCoverEntry(key, entries, preferredTags)?.file;
}

export const COVER_GALLERY_PLACEHOLDER = '/img/gallery/_placeholder.svg';
