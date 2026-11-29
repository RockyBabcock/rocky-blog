import galleryManifest from './cover-gallery.json';
import {
  COVER_GALLERY_PLACEHOLDER,
  type CoverGalleryEntry,
  resolveCoverGallery,
  selectCoverEntry,
} from './cover-gallery-core';

const availableGalleryFiles = new Set(
  Object.keys(import.meta.glob('/public/img/gallery/*.{avif,jpg,jpeg,png,webp}')).map((path) => path.replace(/^\/public/, '')),
);

const manifestEntries = (galleryManifest as { version: number; entries: unknown[] }).entries;

/** Only manifest entries with valid provenance and a checked-in local image are exposed. */
export const coverGallery: CoverGalleryEntry[] = resolveCoverGallery(manifestEntries, availableGalleryFiles);
export const coverGalleryPaths = coverGallery.map((entry) => entry.file);

/** Return a complete record so page templates can render the photographer credit. */
export function getCoverEntryForKey(key: string, preferredTags: readonly string[] = []): CoverGalleryEntry | undefined {
  return selectCoverEntry(key, coverGallery, preferredTags);
}

/** Resolve a known local gallery asset to its provenance record. */
export function getCoverEntryByPath(file: string): CoverGalleryEntry | undefined {
  return coverGallery.find((entry) => entry.file === file);
}

/** Default-cover API retained for existing card components. */
export const defaultCoverList = coverGalleryPaths.length > 0 ? coverGalleryPaths : [COVER_GALLERY_PLACEHOLDER];

export function getCoverForKey(key: string, preferredTags: readonly string[] = []): string {
  return getCoverEntryForKey(key, preferredTags)?.file ?? COVER_GALLERY_PLACEHOLDER;
}
