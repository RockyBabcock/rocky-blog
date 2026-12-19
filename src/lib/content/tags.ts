/**
 * Tag-related utility functions
 */

import type { BlogPost } from 'types/blog';
import { encodeSlug } from '../url';
import { getTagsWithArchives } from './index-tags';

/**
 * Normalize a tag to lowercase for case-insensitive comparison
 */
export const normalizeTag = (tag: string) => tag.toLowerCase();

const tagLabels = new Map(
  Object.entries({
    astro: 'Astro',
    css: 'CSS',
    markdown: 'Markdown',
    tailwind: 'Tailwind',
    html: 'HTML',
    javascript: 'JavaScript',
    typescript: 'TypeScript',
    github: 'GitHub',
    mdx: 'MDX',
    react: 'React',
    mermaid: 'Mermaid',
    shiki: 'Shiki',
    vite: 'Vite',
    'content collections': 'Content Collections',
    infographic: 'Infographic',
  }),
);

export const displayTag = (tag: string) => tagLabels.get(normalizeTag(tag)) ?? tag;

/**
 * Convert a tag to a URL-safe slug.
 * Replaces `/` with `-` for filesystem compatibility.
 */
export const toTagParam = (tag: string) => normalizeTag(tag).replace(/\//g, '-');

export const tagToSlug = (tag: string) => encodeSlug(toTagParam(tag));

/**
 * Build a tag URL path, e.g. C# -> /tags/c%23.
 */
export const buildTagPath = (tag: string) => `/tags/${tagToSlug(tag)}`;

/** WeakMap cache: reuse tag counts when the same posts array reference is passed. */
const tagsCache = new WeakMap<BlogPost[], Record<string, number>>();

/**
 * Get tag usage counts, counting a tag at most once per post.
 * Keys are normalized so case differences do not create separate tags.
 */
export const getAllTags = (posts: BlogPost[]) => {
  let cached = tagsCache.get(posts);
  if (cached) return cached;

  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of new Set((post.data.tags ?? []).map(normalizeTag))) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  cached = Object.fromEntries(counts);

  tagsCache.set(posts, cached);
  return cached;
};

/** Validate a single locale before Astro writes two archives to the same output path. */
export function getTagArchiveEntries(counts: Readonly<Record<string, number>>, locale: string) {
  const owners = new Map<string, string>();
  return getTagsWithArchives(counts).map((tag) => {
    const param = toTagParam(tag);
    const previous = owners.get(param);
    if (previous !== undefined) {
      throw new Error(`[${locale}] Tag archive collision: "${previous}" and "${tag}" both use ${buildTagPath(tag)}`);
    }
    owners.set(param, tag);
    return { params: { tag: param }, props: { tag } };
  });
}
