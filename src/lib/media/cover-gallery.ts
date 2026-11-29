import galleryManifest from "./cover-gallery.json";
import {
  COVER_GALLERY_PLACEHOLDER,
  resolveCoverGallery,
  selectCoverPath,
  type CoverGalleryEntry,
} from "./cover-gallery-core";

const availableGalleryFiles = new Set(
  Object.keys(import.meta.glob("/public/img/gallery/*.{avif,jpg,jpeg,png,webp}")).map((path) =>
    path.replace(/^\/public/, ""),
  ),
);

const manifestEntries = (galleryManifest as { version: number; entries: unknown[] }).entries;

/** Only manifest entries with valid provenance and a checked-in local image are exposed. */
export const coverGallery: CoverGalleryEntry[] = resolveCoverGallery(manifestEntries, availableGalleryFiles);
export const coverGalleryPaths = coverGallery.map((entry) => entry.file);

/** Keep existing post-card APIs safe while the licensed photo catalogue is being populated. */
export const defaultCoverList = coverGalleryPaths.length > 0 ? coverGalleryPaths : [COVER_GALLERY_PLACEHOLDER];

export function getCoverForKey(key: string): string {
  return selectCoverPath(key, coverGallery) ?? COVER_GALLERY_PLACEHOLDER;
}
