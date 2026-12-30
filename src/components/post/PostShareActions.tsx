/**
 * PostShareActions — Compact, zero-Radix accessible article share menu.
 *
 * Actions:
 * - Copy canonical article link
 * - Copy Markdown formatted link `[Title](url)`
 * - System share (`navigator.share`) when supported, with automatic fallback to copy link
 */

import { Icon } from '@components/ui/icon';
import { useIsMounted } from '@hooks/useIsMounted';
import { useTranslation } from '@hooks/useTranslation';
import { copyText } from '@lib/clipboard';
import { buildCanonicalShareUrl, formatMarkdownShareLink } from '@lib/share';
import { showToast } from '@lib/toast';
import { cn } from '@lib/utils';
import { useCallback, useEffect, useId, useRef, useState } from 'react';

interface PostShareActionsProps {
  locale: string;
  title: string;
  description?: string;
}

export default function PostShareActions({ locale, title, description }: PostShareActionsProps) {
  const { t } = useTranslation(locale);
  const isMounted = useIsMounted();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'copied'>('idle');
  const [liveMessage, setLiveMessage] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const canNativeShare = isMounted && typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const dismissOutside = (event: Event) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        closeMenu(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      }
    };
    const handleNavigation = () => closeMenu(false);

    document.addEventListener('focusin', dismissOutside);
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('astro:before-preparation', handleNavigation);
    return () => {
      document.removeEventListener('focusin', dismissOutside);
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('astro:before-preparation', handleNavigation);
    };
  }, [open, closeMenu]);

  const focusMenuItem = (index: number) => {
    const items = menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    if (!items || items.length === 0) return;
    const wrapped = (index + items.length) % items.length;
    items[wrapped]?.focus();
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusMenuItem(currentIndex < 0 ? 0 : currentIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusMenuItem(currentIndex < 0 ? items.length - 1 : currentIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusMenuItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusMenuItem(items.length - 1);
    } else if (event.key === 'Tab') {
      closeMenu(false);
    }
  };

  const announce = async (message: string, isError = false) => {
    setLiveMessage(message);
    if (!isError) {
      setFeedback('copied');
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setFeedback('idle'), 1600);
    }
    await showToast(isError ? 'error' : 'success', message);
  };

  const handleCopyLink = async () => {
    closeMenu(true);
    const shareUrl = buildCanonicalShareUrl(window.location.href);
    const ok = await copyText(shareUrl);
    await announce(ok ? t('share.linkCopied') : t('share.failed'), !ok);
  };

  const handleCopyMarkdown = async () => {
    closeMenu(true);
    const markdown = formatMarkdownShareLink(title, window.location.href);
    const ok = await copyText(markdown);
    await announce(ok ? t('share.markdownCopied') : t('share.failed'), !ok);
  };

  const handleNativeShare = async () => {
    closeMenu(true);
    const shareUrl = buildCanonicalShareUrl(window.location.href);
    if (typeof navigator.share !== 'function') {
      await handleCopyLink();
      return;
    }
    try {
      await navigator.share({
        title,
        text: description || title,
        url: shareUrl,
      });
      await announce(t('share.shared'));
    } catch (error) {
      // User cancelling the OS share sheet is not an error.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      await handleCopyLink();
    }
  };

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => focusMenuItem(0));
      }
      return next;
    });
  };

  return (
    <div ref={containerRef} className="relative flex shrink-0 items-center">
      <button
        ref={triggerRef}
        type="button"
        data-share-trigger
        data-state={open ? 'open' : 'closed'}
        aria-label={t('share.title')}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        title={isMounted ? t('share.title') : undefined}
        onClick={handleToggle}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => focusMenuItem(0));
          }
        }}
        className={cn(
          'bg-card/80 text-foreground/80 border-border hover:border-primary/40 hover:bg-primary/[0.06] hover:text-primary data-[state=open]:border-primary/45 data-[state=open]:bg-primary/10 data-[state=open]:text-primary',
          'focus-visible:ring-primary/50 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 outline-none focus-visible:ring-2 active:scale-[0.97] md:min-h-10 md:min-w-10 md:justify-center',
        )}
      >
        <Icon
          icon={feedback === 'copied' ? 'ri:check-line' : 'ri:share-forward-line'}
          aria-hidden="true"
          className="size-3.5 shrink-0"
        />
        <span className="hidden sm:inline">{t('share.title')}</span>
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={t('share.title')}
          onKeyDown={handleMenuKeyDown}
          className="nav-popover absolute top-full right-0 z-50 mt-1.5 flex min-w-44 flex-col gap-0.5 p-1.5"
        >
          <button
            type="button"
            role="menuitem"
            data-share-copy-link
            onClick={() => void handleCopyLink()}
            className="text-popover-foreground hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors outline-none"
          >
            <Icon icon="ri:link" aria-hidden="true" className="text-muted-foreground size-4 shrink-0" />
            <span>{t('share.copyLink')}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            data-share-copy-md
            onClick={() => void handleCopyMarkdown()}
            className="text-popover-foreground hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors outline-none"
          >
            <Icon icon="ri:markdown-line" aria-hidden="true" className="text-muted-foreground size-4 shrink-0" />
            <span>{t('share.copyMarkdown')}</span>
          </button>
          {canNativeShare && (
            <button
              type="button"
              role="menuitem"
              onClick={() => void handleNativeShare()}
              className="text-popover-foreground hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors outline-none"
            >
              <Icon icon="ri:share-box-line" aria-hidden="true" className="text-muted-foreground size-4 shrink-0" />
              <span>{t('share.nativeShare')}</span>
            </button>
          )}
        </div>
      )}

      <span className="sr-only" aria-live="polite">
        {liveMessage}
      </span>
    </div>
  );
}
