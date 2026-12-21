/** Candidates arrive newest first, scoped to a single site edition. No tracking or random ordering. */
export interface ReadingTopic {
  slug: string;
  categories: string[];
  tags: string[];
  protected: boolean;
}

export type Connection = { kind: 'tag' | 'category'; label: string } | { kind: 'latest'; label?: never };

export function readingPath<T extends ReadingTopic>(current: ReadingTopic, posts: T[]) {
  const ownTags = new Map(current.tags.map((tag) => [tag.toLowerCase(), tag]));
  const seen = new Set([current.slug]);
  const candidates = [];
  for (const post of posts) {
    if (seen.has(post.slug) || post.protected) continue;
    seen.add(post.slug);
    const otherTags = new Set(post.tags.map((tag) => tag.toLowerCase()));
    const tags = [...ownTags.values()].filter((tag) => otherTags.has(tag.toLowerCase()));
    let depth = 0;
    while (depth < current.categories.length && current.categories[depth] === post.categories[depth]) depth++;
    const reason: Connection = tags.length
      ? { kind: 'tag', label: tags[0] }
      : depth
        ? { kind: 'category', label: post.categories[depth - 1] }
        : { kind: 'latest' };
    candidates.push({ post, reason, depth, shared: tags.length });
  }
  return candidates.sort((a, b) => b.shared - a.shared || b.depth - a.depth).slice(0, 3);
}
