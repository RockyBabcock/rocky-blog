/**
 * Route names that cannot be claimed by user configuration.
 *
 * Lives in the config layer (not `constants/router`) so pure normalizers and
 * `astro.config.mjs` can consume it without importing the assembly layer.
 */

export const RESERVED_ROUTES = new Set([
  // Static pages
  'about',
  'categories',
  'tags',
  'post',
  'posts',
  'archives',
  'shelf',
  '404',
  // Special files
  'sitemap.xml',
  'sitemap-index.xml',
  'robots.txt',
  'favicon.ico',
  'favicon.svg',
  'apple-touch-icon.png',
  'rocky-blog.jpg',
  // Astro internals (prevent potential conflicts)
  '_astro',
  '_actions',
  '_image',
  '_server-islands',
  '@fs',
  'api',
]);
