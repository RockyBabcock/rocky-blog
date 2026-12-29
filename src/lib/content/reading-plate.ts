import { getImage } from 'astro:assets';
import { Routes } from '@constants/router';
import { formatLocalizedDate } from '@lib/date';
import { getCoverSelectionForKey } from '@lib/media/cover-gallery';
import { type ReadingTopic, readingPath } from '@lib/reading-path';
import { resolveResponsiveImage, responsiveImageQuality } from '@lib/responsive-image';
import { routeBuilder } from '@lib/route';
import { localizedPath, t } from '@/i18n';
import type { BlogPost } from '@/types/blog';
import {
  getCategoryArr,
  getPostDescription,
  getPostLastCategory,
  getPostLocale,
  getPostReadingTime,
  getPostSlug,
  translateCategoryName,
} from '../content';
import { memoize } from './cache';

function topicOf(entry: BlogPost): ReadingTopic & { entry: BlogPost } {
  return {
    entry,
    slug: getPostSlug(entry),
    tags: entry.data.tags ?? [],
    categories: getCategoryArr(entry.data.categories?.[0]),
    protected: Boolean(entry.data.password),
  };
}

// Only build-time gallery URLs and public metadata reach the client, never Markdown or saved cover URLs.
export function readingPlate(post: BlogPost, locale: string) {
  const slug = getPostSlug(post);
  // A calendar preview can show the subject date of a retrospective.
  return memoize('reading-plate', `${locale}:${slug}:${post.data.date.getTime()}`, async () => {
    const { file, entry } = getCoverSelectionForKey(slug);
    const image = await resolveResponsiveImage(file, 800);
    const resize = async (width: number) =>
      image
        ? (
            await getImage({
              src: image.src,
              width: Math.min(width, image.width),
              format: 'webp',
              quality: responsiveImageQuality,
            })
          ).src
        : file;
    const [cover, thumb] = await Promise.all([resize(800), resize(160)]);
    const category = getPostLastCategory(post).name;
    const minutes = Math.ceil(getPostReadingTime(post).minutes);
    return {
      slug,
      locale,
      original: getPostLocale(post),
      url: localizedPath(routeBuilder(Routes.Post, post), locale),
      title: post.data.title,
      description: getPostDescription(post, locale),
      category: category ? translateCategoryName(category, locale) : '',
      cover,
      thumb,
      photographer: entry?.photographer,
      source: entry?.sourceUrl,
      publishedAt: formatLocalizedDate(post.data.date, locale),
      minutes,
      readingTime: t(locale, 'post.readingTime', { time: minutes }),
      protected: Boolean(post.data.password),
    };
  });
}
export type ReadingPlate = Awaited<ReturnType<typeof readingPlate>>;

export function readingChoices(post: BlogPost, posts: BlogPost[]) {
  return post.data.password ? [] : readingPath(topicOf(post), posts.map(topicOf));
}

/** Keep the cover first and reuse the same selections as the article footer, once per photograph. */
export async function coverAlbum(post: BlogPost, posts: BlogPost[], locale: string) {
  const sequence = [post, ...readingChoices(post, posts).map((choice) => choice.post.entry)];
  const seen = new Set<string>();
  const photos = [];
  for (const candidate of sequence) {
    const { file, entry } = getCoverSelectionForKey(getPostSlug(candidate));
    if (!entry || seen.has(file)) continue;
    seen.add(file);
    const { thumb, url, title } = await readingPlate(candidate, locale);
    photos.push({
      src: file,
      alt: entry.alt,
      plate: { thumb, title, url, photographer: entry.photographer, source: entry.sourceUrl },
    });
  }
  return photos;
}
