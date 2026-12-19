import galleryManifest from './cover-gallery.json';
import {
  COVER_GALLERY_PLACEHOLDER,
  type CoverGalleryEntry,
  resolveCoverGallery,
  selectCoverEntry,
  selectHomePlates,
} from './cover-gallery-core';

const availableGalleryFiles = new Set(
  Object.keys(import.meta.glob('/public/img/gallery/*.{avif,jpg,jpeg,png,webp}')).map((path) => path.replace(/^\/public/, '')),
);

const manifestEntries = (galleryManifest as { version: number; entries: unknown[] }).entries;

/** Only manifest entries with valid provenance and a checked-in local image are exposed. */
export const coverGallery: CoverGalleryEntry[] = resolveCoverGallery(manifestEntries, availableGalleryFiles);
export const coverGalleryPaths = coverGallery.map((entry) => entry.file);

/** Keep existing post-card APIs safe while the licensed photo catalogue is being populated. */
export const defaultCoverList = coverGalleryPaths.length > 0 ? coverGalleryPaths : [COVER_GALLERY_PLACEHOLDER];

export interface CoverSelection {
  file: string;
  entry?: CoverGalleryEntry;
}

/** Resolve the local cover path and its provenance record in one deterministic lookup. */
export function getCoverSelectionForKey(key: string): CoverSelection {
  const entry = selectCoverEntry(key, coverGallery);
  return { file: entry?.file ?? COVER_GALLERY_PLACEHOLDER, entry };
}

export function getCoverEntryForKey(key: string): CoverGalleryEntry | undefined {
  return getCoverSelectionForKey(key).entry;
}

export function getCoverForKey(key: string): string {
  return getCoverSelectionForKey(key).file;
}

export const homePlates = selectHomePlates(coverGallery);
