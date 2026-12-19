/**
 * Home-page and feed post aggregation utilities.
 */

import type { BlogPost } from 'types/blog';
import { partitionHomePosts } from './post-helpers';
import { getSortedPosts } from './posts';
import { getEnabledSeries } from './series';

/**
 * 优化的首页数据获取 - 单次遍历获取所有需要的数据
 * @returns 包含高亮文章、置顶文章和普通文章的对象
 */
export async function getHomePagePosts(locale?: string): Promise<{
  highlightedPosts: BlogPost[];
  stickyPosts: BlogPost[];
  regularPosts: BlogPost[];
}> {
  const allPosts = await getSortedPosts(locale);
  return partitionHomePosts(allPosts, getEnabledSeries());
}
