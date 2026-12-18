/**
 * Settings defaults, localStorage keys, and WenKai font metadata.
 *
 * Single source of truth shared by the settings store and the FOUC-prevention script in
 * Layout.astro. Kept free of nanostores so Layout.astro can import it at build time without
 * pulling store side effects into the SSR bundle.
 */

export const FONT_PRESETS = ['editorial', 'serif', 'system', 'wenkai'] as const;
export type FontPreset = (typeof FONT_PRESETS)[number];

export const READER_DEFAULTS = {
  fontPreset: 'editorial' as FontPreset,
  fontSize: 16,
  lineHeight: 1.8,
  measure: null as number | null,
  justify: false,
};

/** Starting point when the user leaves automatic width through the stepper. */
export const READER_CUSTOM_MEASURE = 65;

export const GENERAL_DEFAULTS = {
  scrollProgress: true,
  wave: true,
};

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export const STORAGE_KEYS = {
  fontPreset: 'reader-font-preset',
  fontSize: 'reader-font-size',
  lineHeight: 'reader-line-height',
  measure: 'reader-measure',
  justify: 'reader-justify',
  scrollProgress: 'site-scroll-progress',
  motionLevel: 'site-motion-level',
  /** Boolean switch replaced by `motionLevel`; a stored `'true'` still maps to the reduced level. */
  legacyMasterMotion: 'site-master-motion',
  wave: 'site-wave',
} as const;

/** WenKai WebFont loaded on demand from jsDelivr; see docs/adr/0003. */
export const WENKAI_STYLESHEET_ID = 'lxgw-wenkai-webfont';
export const WENKAI_STYLESHEET_HREF = 'https://cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@1.7.0/style.css';

/** Legacy localStorage key prefixes written by retired runtime font injectors. */
export const LEGACY_FONT_CACHE_PREFIXES = ['font_cache_', 'rocky-blog:font-cache', 'chill-round', 'rounded-font'] as const;

/** Normalize a stored font preset value, smoothly migrating retired `'round'` or unknown values to `'editorial'`. */
export function resolveStoredFontPreset(stored: string | null | undefined): {
  preset: FontPreset;
  migrated: boolean;
} {
  if (stored && (FONT_PRESETS as readonly string[]).includes(stored)) {
    return { preset: stored as FontPreset, migrated: false };
  }
  return {
    preset: READER_DEFAULTS.fontPreset,
    migrated: stored !== null && stored !== undefined,
  };
}

/** Purge obsolete cached font-CSS entries from localStorage without touching active preferences. */
export function purgeLegacyFontCache(storage: Pick<Storage, 'length' | 'key' | 'removeItem'>): number {
  const keysToRemove: string[] = [];
  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (!key) continue;
    if (LEGACY_FONT_CACHE_PREFIXES.some((prefix) => key.startsWith(prefix))) {
      keysToRemove.push(key);
    }
  }
  for (const key of keysToRemove) {
    storage.removeItem(key);
  }
  return keysToRemove.length;
}
