/**
 * useHeadingTree Hook
 *
 * Scans the article for headings and builds the hierarchical TOC tree.
 * Tree shape and traversal helpers live in `@lib/toc`.
 *
 * @example
 * ```tsx
 * const headings = useHeadingTree();
 * ```
 */

import { headingSelector, shortPassages, stopTitle } from '@lib/reading-landmarks';
import { buildHeadingTree, type Heading } from '@lib/toc';
import { useEffect, useState } from 'react';

/** Slug fallback for headings the markdown pipeline left without an id */
function fallbackId(text: string, index: number): string {
  return (
    text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim() || `heading-${index}`
  );
}

/**
 * Hook to build the heading tree from article content.
 * Rebuilds on page navigation and after encrypted content is decrypted.
 */
export function useHeadingTree(): Heading[] {
  const [headings, setHeadings] = useState<Heading[]>([]);

  useEffect(() => {
    const buildTree = () => {
      const article = document.querySelector('article');
      if (!article) {
        setHeadings([]);
        return;
      }

      const elements = Array.from(article.querySelectorAll<HTMLElement>(headingSelector));
      if (elements.length === 0) {
        setHeadings(
          shortPassages(article).map((node) => ({
            id: node.id,
            text: stopTitle(node),
            level: 2,
            passage: true,
            children: [],
          })),
        );
        return;
      }

      // HeadingList numbers the tree in document order.
      setHeadings(
        buildHeadingTree(
          elements.map((element, index) => {
            const text = element.textContent || '';
            if (!element.id) element.id = fallbackId(text, index);
            return { id: element.id, text, level: parseInt(element.tagName.substring(1), 10) };
          }),
        ),
      );
    };

    buildTree();
    document.addEventListener('astro:page-load', buildTree);
    document.addEventListener('content:decrypted', buildTree);
    return () => {
      document.removeEventListener('astro:page-load', buildTree);
      document.removeEventListener('content:decrypted', buildTree);
    };
  }, []);

  return headings;
}
