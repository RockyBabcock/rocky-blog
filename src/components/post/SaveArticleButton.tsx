/**
 * SaveArticleButton — Accessible Bookmark / Reading Shelf toggle for the Article Reading Toolbar.
 *
 * Communicates saved state through both icon form (outline vs filled bookmark), text label,
 * `aria-pressed`, and a gentle Sonner toast notification.
 */

import { Icon } from '@components/ui/icon';
import { useIsMounted } from '@hooks/useIsMounted';
import { useTranslation } from '@hooks/useTranslation';
import { isArticleSaved } from '@lib/saved-articles';
import { showToast } from '@lib/toast';
import { cn } from '@lib/utils';
import { useStore } from '@nanostores/react';
import {
  $savedArticles,
  $savedArticlesStorageAvailable,
  initSavedArticles,
  toggleSavedArticleItem,
} from '@store/saved-articles';
import { useEffect, useState } from 'react';

interface SaveArticleButtonProps {
  slug: string;
  title: string;
  url: string;
  locale: string;
  uiLocale?: string;
  category?: string;
  description?: string;
  cover?: string;
  publishedAt?: string;
  readingTime?: string;
}

export default function SaveArticleButton({
  slug,
  title,
  url,
  locale,
  uiLocale = locale,
  category,
  description,
  cover,
  publishedAt,
  readingTime,
}: SaveArticleButtonProps) {
  const { t } = useTranslation(uiLocale);
  const isMounted = useIsMounted();
  const savedArticles = useStore($savedArticles);
  const storageAvailable = useStore($savedArticlesStorageAvailable);
  const [liveMessage, setLiveMessage] = useState('');

  useEffect(() => {
    initSavedArticles();
  }, []);

  const saved = isMounted && isArticleSaved(savedArticles, slug, locale);
  const disabled = isMounted && !storageAvailable;
  const shortLabel = saved ? t('bookmark.saved') : t('bookmark.save');
  const actionLabel = saved ? t('bookmark.removeArticle') : t('bookmark.saveArticle');

  const handleToggle = async () => {
    if (disabled) return;
    const { saved: nextSaved, persisted } = toggleSavedArticleItem({
      slug,
      title,
      url,
      locale,
      category,
      description,
      cover,
      publishedAt,
      readingTime,
    });

    const msg = !persisted
      ? t('bookmark.storageUnavailable')
      : nextSaved
        ? t('bookmark.toastSaved')
        : t('bookmark.toastRemoved');

    setLiveMessage(msg);
    await showToast(persisted ? 'success' : 'error', msg);
  };

  return (
    <div className="flex shrink-0 items-center">
      <button
        type="button"
        onClick={() => void handleToggle()}
        disabled={disabled}
        aria-pressed={saved}
        aria-label={`${shortLabel} · ${actionLabel}`}
        title={isMounted ? (disabled ? t('bookmark.storageUnavailable') : actionLabel) : undefined}
        data-save-article-btn
        data-saved={saved ? 'true' : 'false'}
        className={cn(
          'focus-visible:ring-primary/50 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 outline-none focus-visible:ring-2 active:scale-[0.97] md:min-h-10 md:min-w-10 md:justify-center',
          disabled && 'cursor-not-allowed opacity-50',
          saved
            ? 'bg-primary text-primary-foreground border-primary/85 hover:bg-primary/90'
            : 'bg-card/80 text-foreground/80 border-border hover:border-primary/40 hover:bg-primary/[0.06] hover:text-primary',
        )}
      >
        <Icon icon={saved ? 'ri:bookmark-fill' : 'ri:bookmark-line'} aria-hidden="true" className="size-3.5 shrink-0" />
        <span className="hidden sm:inline">{shortLabel}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {liveMessage}
      </span>
    </div>
  );
}
