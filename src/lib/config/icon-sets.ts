/**
 * Iconify collections bundled by astro-icon at build time.
 *
 * astro-icon only resolves icons from these sets, so config-provided icon names
 * are validated against this list. Adding a set requires
 * installing `@iconify-json/<set>` as well.
 */
export const BUNDLED_ICON_SETS = ['gg', 'fa6-regular', 'fa6-solid', 'ri'] as const;
