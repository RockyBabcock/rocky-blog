/**
 * Tag-related utility functions
 */

import type { BlogPost } from 'types/blog';
import { encodeSlug } from '../url';

/**
 * Normalize a tag to lowercase for case-insensitive comparison
 */
export const normalizeTag = (tag: string) => tag.toLowerCase();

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

  cached = posts.reduce<Record<string, number>>((acc, post) => {
    const uniquePostTags = new Set((post.data.tags ?? []).map(normalizeTag));
    uniquePostTags.forEach((tag) => {
      acc[tag] = (acc[tag] ?? 0) + 1;
    });
    return acc;
  }, {});

  tagsCache.set(posts, cached);
  return cached;
};
