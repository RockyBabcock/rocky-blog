/**
 * FocusModeToggle — Toggles distraction-free Focus Reading Mode on post pages.
 *
 * - Renders a compact button in the article toolbar
 * - When active, renders a chapter bar with progress, navigation and reading controls
 * - Supports `Shift+F` toggle (outside editable inputs) and `Esc` exit (when no modal is open)
 * - Resets automatically when navigating off a post page
 */

import { Icon } from '@components/ui/icon';
import { useIsMounted } from '@hooks/useIsMounted';
import { useTranslation } from '@hooks/useTranslation';
import { isEditableTarget } from '@lib/commands';
import { cn } from '@lib/utils';
import { useStore } from '@nanostores/react';
import { $isFocusMode, exitFocusMode, toggleFocusMode } from '@store/focus-mode';
import { $isAnyModalOpen } from '@store/modal';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FocusBar } from './FocusBar';

interface FocusModeToggleProps {
  locale: string;
}

export default function FocusModeToggle({ locale }: FocusModeToggleProps) {
  const { t } = useTranslation(locale);
  const isMounted = useIsMounted();
  const isFocusMode = useStore($isFocusMode);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape' && $isFocusMode.get() && !$isAnyModalOpen.get()) {
        event.preventDefault();
        exitFocusMode();
        return;
      }
      if (
        event.shiftKey &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        event.key.toLowerCase() === 'f' &&
        !$isAnyModalOpen.get() &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault();
        toggleFocusMode();
      }
    };

    const onBeforeSwap = () => exitFocusMode();

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('astro:before-swap', onBeforeSwap);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('astro:before-swap', onBeforeSwap);
      exitFocusMode();
    };
  }, []);

  const label = isFocusMode ? t('focus.exit') : t('focus.enter');

  return (
    <>
      <button
        type="button"
        onClick={toggleFocusMode}
        aria-pressed={isFocusMode}
        aria-label={label}
        title={isMounted ? label : undefined}
        data-focus-toggle
        className={cn(
          'focus-visible:ring-primary/50 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 outline-none focus-visible:ring-2 active:scale-[0.97] md:min-h-10 md:min-w-10 md:justify-center',
          isFocusMode
            ? 'bg-primary border-primary text-primary-foreground hover:bg-primary/90'
            : 'bg-card/80 border-border text-foreground/80 hover:border-primary/40 hover:bg-primary/[0.06] hover:text-primary',
        )}
      >
        <Icon
          icon={isFocusMode ? 'ri:fullscreen-exit-line' : 'ri:book-open-line'}
          aria-hidden="true"
          className="size-3.5 shrink-0"
        />
        <span className="hidden sm:inline">{label}</span>
      </button>

      {isMounted && isFocusMode && createPortal(<FocusBar locale={locale} />, document.body)}
    </>
  );
}
