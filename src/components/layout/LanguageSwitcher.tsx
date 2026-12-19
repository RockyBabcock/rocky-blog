/**
 * LanguageSwitcher Component
 *
 * Dropdown for switching between locales.
 * Uses i18n config to display available locales and navigates
 * to the locale-aware alternate URL.
 *
 * Derives currentPath from the live URL so it stays correct
 * after Astro View Transition navigations.
 */

import { Icon } from '@components/ui/icon';
import Popover from '@components/ui/popover';
import { cn } from '@lib/utils';
import { memo, useCallback, useSyncExternalStore } from 'react';
import { getAlternateUrl, getLocaleFromUrl, localeEntries, localizedPath } from '@/i18n';
import { NavMenu } from './NavMenu';

/** Subscribe to pathname changes via Astro's `astro:page-load` event. */
function subscribePathname(callback: () => void) {
  document.addEventListener('astro:page-load', callback);
  return () => document.removeEventListener('astro:page-load', callback);
}

function getPathname() {
  return window.location.pathname;
}

interface LanguageSwitcherProps {
  /** Initial locale code from SSR (e.g., 'zh', 'en') */
  locale: string;
  /** Initial pathname from SSR so hydration matches on non-default locales */
  currentPath?: string;
  className?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LanguageSwitcherComponent = ({
  locale: ssrLocale,
  currentPath: ssrPath,
  className,
  open,
  onOpenChange,
}: LanguageSwitcherProps) => {
  const initialPath = ssrPath ?? localizedPath('/', ssrLocale);
  const currentPath = useSyncExternalStore(subscribePathname, getPathname, () => initialPath);

  // Derive locale from live URL so it stays in sync after View Transition navigations
  const locale = getLocaleFromUrl(currentPath);

  // Find current locale label
  const currentLabel = localeEntries.find((l) => l.code === locale)?.label ?? locale;

  const renderDropdownContent = useCallback(
    ({ close }: { close: () => void }) => {
      const availableAttr =
        typeof document !== 'undefined'
          ? document.querySelector<HTMLElement>('[data-available-locales]')?.dataset.availableLocales
          : undefined;
      const isNotFound = typeof document !== 'undefined' && document.querySelector('[data-not-found]');
      const availableSet = availableAttr ? new Set(availableAttr.split(',').filter(Boolean)) : null;

      return (
        <NavMenu
          items={localeEntries.map((entry) => ({
            key: entry.code,
            href: getAlternateUrl(isNotFound ? '/' : currentPath, entry.code),
            label: availableSet && !availableSet.has(entry.code) ? `${entry.label} ·` : entry.label,
            current: entry.code === locale,
          }))}
          onSelect={close}
        />
      );
    },
    [locale, currentPath],
  );

  // Don't render if only one locale is configured
  if (localeEntries.length <= 1) {
    return null;
  }

  return (
    <Popover
      open={open}
      onOpenChange={onOpenChange}
      placement="bottom-end"
      trigger="hover"
      render={renderDropdownContent}
      className="nav-popover"
    >
      <button
        type="button"
        className={cn(
          'flex-center ease-out-quart size-10 cursor-pointer rounded-full transition-[background-color,scale] duration-200 hover:bg-current/15 active:scale-90',
          className,
        )}
        aria-label={`Language: ${currentLabel}`}
        aria-haspopup="true"
        aria-expanded={open}
      >
        {/* 图标数据异步加载，固定尺寸容器保证 SSR/加载前后几何不变，避免 popover 重定位 */}
        <span className="inline-flex size-7 items-center justify-center">
          <Icon icon="ri:translate" className="size-7" />
        </span>
      </button>
    </Popover>
  );
};

const LanguageSwitcher = memo(LanguageSwitcherComponent);

export default LanguageSwitcher;
