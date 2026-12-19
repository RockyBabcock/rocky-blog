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
    return parsed.protocol === 'https:' && (parsed.hostname === host || parsed.hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

function isSlug(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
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
  if (!isPhotoPage) return null;
  if (typeof value.verifiedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.verifiedAt)) return null;
  if (Number.isNaN(Date.parse(`${value.verifiedAt}T00:00:00Z`))) return null;

  return {
    id: value.id,
    file: `/img/gallery/${value.fileName}.webp`,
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

/** Drop malformed entries and entries whose checked-in local image is missing. */
export function resolveCoverGallery(entries: readonly unknown[], availableFiles: ReadonlySet<string>): CoverGalleryEntry[] {
  const seenIds = new Set<string>();
  const seenFiles = new Set<string>();

  return entries.flatMap((entry) => {
    const valid = validateCoverGalleryEntry(entry);
    if (!valid || !availableFiles.has(valid.file) || seenIds.has(valid.id) || seenFiles.has(valid.file)) return [];
    seenIds.add(valid.id);
    seenFiles.add(valid.file);
    return [valid];
  });
}

// These names refer only to resolved local records. Keep the opening image and its preload in sync.
const plateIds = ['matterhorn-alpenglow-clouds', 'sculpted-sea-of-dunes', 'glacier-night-sky'];

export function selectHomePlates(entries: readonly CoverGalleryEntry[]): CoverGalleryEntry[] {
  return plateIds.flatMap((id) => entries.filter((entry) => entry.id === id));
}

/** Stable entry selection keeps article imagery and photo credits consistent across builds and locales. */
export function selectCoverEntry(key: string, entries: readonly CoverGalleryEntry[]): CoverGalleryEntry | undefined {
  if (entries.length === 0) return undefined;
  if (key === 'homepage') {
    const opening = selectHomePlates(entries).at(0);
    if (opening) return opening;
  }
  // The hashed Tools cover is also the opening plate. Give the category a distinct photograph.
  if (key === 'tools') {
    const pavilion = entries.find((entry) => entry.id === 'coastal-modernist-pavilion');
    if (pavilion) return pavilion;
  }
  let hash = 2166136264;
  for (const character of key) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  // 32-bit Murmur3 avalanche finalizer prevents short slug/category keys from clustering into the same bucket.
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return entries[(hash >>> 0) % entries.length];
}

/** Backward-compatible path selector for existing image consumers. */
export function selectCoverPath(key: string, entries: readonly CoverGalleryEntry[]): string | undefined {
  return selectCoverEntry(key, entries)?.file;
}

export const COVER_GALLERY_PLACEHOLDER = '/img/gallery/_placeholder.svg';
