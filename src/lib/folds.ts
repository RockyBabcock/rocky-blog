// One key per route language and post. No separate list of marked articles to keep in sync.
export const foldStorageKey = (locale: string, slug: string) => `rocky-blog:folds:v1:${locale}:${slug}`;

export function readFoldIds(raw: string | null) {
  if (!raw) return new Set<string>();
  try {
    const ids: unknown = JSON.parse(raw);
    return new Set<string>(Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []);
  } catch {
    return new Set<string>();
  }
}
