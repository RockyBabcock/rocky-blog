/**
 * Navigator Component
 *
 * Navigation header with scroll-based visibility control.
 * Uses useScrollTrigger hook for optimized scroll handling.
 */

import ThemeToggle from '@components/theme/ThemeToggle';
import { Icon } from '@components/ui/icon';
import { RESERVED_ROUTES } from '@constants/router';
import { configuredSeriesSlugs, enabledSeriesSlugs, routers } from '@constants/site-config';
import { useGlideIndicator } from '@hooks/useGlideIndicator';
import { useIsMounted } from '@hooks/useIsMounted';
import { useIsTablet } from '@hooks/useMediaQuery';
import { useScrollTrigger } from '@hooks/useScrollTrigger';
import { filterNavItems, getValidExternalNavUrl } from '@lib/utils';
import { useStore } from '@nanostores/react';
import { $isReadingOpen, openModal } from '@store/modal';
import { $savedArticles, initSavedArticles } from '@store/saved-articles';
import { memo, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { defaultLocale, localizedPath, resolveNavName, stripLocaleFromPath, t } from '@/i18n';
import DropdownNav from './DropdownNav';
import LanguageSwitcher from './LanguageSwitcher';
import { SearchTrigger } from './SearchTrigger';

interface NavigatorProps {
  currentPath: string;
  locale?: string;
}

// Pre-filter navigation items at module load (config is static)
const filteredRouters = filterNavItems(routers, configuredSeriesSlugs, enabledSeriesSlugs, RESERVED_ROUTES);
const internalRouters = filteredRouters.filter((item) => !item.external);
const externalRouters = filteredRouters.filter((item) => item.external);

const navKey = (item: (typeof filteredRouters)[number]) =>
  `nav:${item.external ? 'ext:' : ''}${item.nameKey ?? item.name ?? item.path ?? item.url ?? ''}`;
const languageMenuKey = 'language';

// Reserve the icon slot during hydration to keep hover targets stable.
function NavIcon({ name }: { name: string }) {
  return (
    <span className="mr-1.5 inline-flex h-4 w-4 shrink-0 items-center justify-center">
      <Icon icon={name} className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

interface ButtonLinkProps {
  url: string;
  label: string;
  isActive: boolean;
  glideKey: string;
  onIntent: () => void;
  children: React.ReactNode;
}

function ButtonLink({ url, label, isActive, glideKey, onIntent, children }: ButtonLinkProps) {
  return (
    <a
      href={url}
      aria-label={label}
      aria-current={isActive ? 'page' : undefined}
      data-glide-key={glideKey}
      onPointerEnter={onIntent}
      onFocus={onIntent}
      className="nav-item-link relative flex items-center whitespace-nowrap"
    >
      {children}
    </a>
  );
}

const Navigator = memo(function Navigator({ currentPath, locale = defaultLocale }: NavigatorProps) {
  const { isBeyond, direction } = useScrollTrigger({
    triggerDistance: 0.45,
    throttleMs: 80,
  });

  const isMounted = useIsMounted();
  const isTablet = useIsTablet();
  // Built pages keep their trailing slash ("/about/"); configured nav paths have none.
  const pagePath = currentPath.replace(/(.)\/$/, '$1');
  const strippedPath = stripLocaleFromPath(pagePath);
  const isPostPageMobile = isTablet && strippedPath.startsWith('/post/');

  const firstScrollRef = useRef(true);
  const [intent, setIntent] = useState<string | null>(null);
  // Share one open menu across pointer and keyboard sessions. A nav dropdown also holds the pill on its trigger.
  const readingOpen = useStore($isReadingOpen);
  const saved = useStore($savedArticles);
  useEffect(() => {
    initSavedArticles();
  }, []);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const activeItem = internalRouters.find((item) =>
    item.children?.length
      ? item.children.some((child) => child.path && strippedPath.startsWith(child.path))
      : item.path === strippedPath,
  );
  const activeKey = activeItem ? navKey(activeItem) : null;
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  useGlideIndicator(navRef, indicatorRef, intent ?? (openKey === languageMenuKey ? null : openKey) ?? activeKey);

  useEffect(() => {
    // Portals live outside the persisted island; close them before Astro replaces the body.
    const closeForNavigation = () => {
      flushSync(() => {
        setOpenKey(null);
        setIntent(null);
      });
    };
    document.addEventListener('astro:before-preparation', closeForNavigation);
    document.addEventListener('astro:before-swap', closeForNavigation);
    return () => {
      document.removeEventListener('astro:before-preparation', closeForNavigation);
      document.removeEventListener('astro:before-swap', closeForNavigation);
    };
  }, []);

  // Apply with-background class based on scroll position
  useEffect(() => {
    document.getElementById('site-header')?.classList.toggle('with-background', isBeyond);
  }, [isBeyond]);

  // Handle header visibility based on scroll
  useEffect(() => {
    const siteHeader = document.getElementById('site-header');
    const mobileMenuContainer = document.getElementById('mobile-menu-container');

    // Skip first scroll
    if (firstScrollRef.current) {
      firstScrollRef.current = false;
      return;
    }

    // Post page mobile: keep header visible during scroll
    if (isPostPageMobile) {
      // Ensure header is visible
      siteHeader?.classList.remove('-translate-y-full');
      mobileMenuContainer?.classList.remove('-translate-y-full');
      return;
    }

    // Normal behavior: hide on scroll down, show on scroll up
    if (direction === 'down') {
      siteHeader?.classList.add('-translate-y-full');
      mobileMenuContainer?.classList.add('-translate-y-full');
    } else if (direction === 'up') {
      siteHeader?.classList.remove('-translate-y-full');
      mobileMenuContainer?.classList.remove('-translate-y-full');
    }
  }, [direction, isPostPageMobile]);

  const unavailableLabel = t(locale, 'nav.projectLinkUnavailable');

  return (
    <div className="tablet:col-start-3 tablet:grow-0 tablet:justify-self-end flex min-w-0 grow items-center">
      {/* Desktop navigation */}
      <nav
        ref={navRef}
        className="tablet:hidden relative isolate flex min-w-0 grow items-center"
        onPointerLeave={() => setIntent(null)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setIntent(null);
        }}
      >
        <span ref={indicatorRef} aria-hidden="true" className="nav-indicator" />
        {internalRouters.map((item) => {
          const displayName = resolveNavName(item.nameKey, item.name, locale);
          const key = navKey(item);
          if (item.children?.length) {
            return (
              <DropdownNav
                key={item.path ?? item.name}
                item={item}
                currentPath={pagePath}
                locale={locale}
                glideKey={key}
                onIntent={() => setIntent(key)}
                open={openKey === key}
                onOpenChange={(open) => setOpenKey((current) => (open ? key : current === key ? null : current))}
              />
            );
          }
          if (!item.path || !displayName) return null;
          const localizedUrl = item.localeIndependent ? item.path : localizedPath(item.path, locale);
          return (
            <ButtonLink
              key={item.path}
              url={localizedUrl}
              label={displayName}
              isActive={item.path === strippedPath}
              glideKey={key}
              onIntent={() => setIntent(key)}
            >
              {item.icon && <NavIcon name={item.icon} />}
              {displayName}
            </ButtonLink>
          );
        })}

        {externalRouters.length > 0 && (
          <>
            <span className="nav-project-divider" aria-hidden="true" />
            <div className="nav-project-group" data-nav-project-group="true">
              {externalRouters.map((item) => {
                const displayName = resolveNavName(item.nameKey, item.name, locale);
                if (!displayName) return null;
                const key = navKey(item);
                const validUrl = getValidExternalNavUrl(item);

                if (!validUrl) {
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled
                      aria-disabled="true"
                      aria-label={`${displayName} (${unavailableLabel})`}
                      title={isMounted ? unavailableLabel : undefined}
                      data-tooltip-interactive="false"
                      data-nav-external="true"
                      data-nav-unavailable="true"
                      className="nav-item-link nav-external-link is-unavailable relative flex items-center whitespace-nowrap"
                    >
                      {item.icon && <NavIcon name={item.icon} />}
                      <span>{displayName}</span>
                      <Icon
                        icon="ri:arrow-right-up-line"
                        className="nav-external-arrow ml-0.5 size-3 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  );
                }

                return (
                  <a
                    key={key}
                    href={validUrl}
                    aria-label={displayName}
                    data-glide-key={key}
                    data-nav-external="true"
                    onPointerEnter={() => setIntent(key)}
                    onFocus={() => setIntent(key)}
                    className="nav-item-link nav-external-link relative flex items-center whitespace-nowrap"
                  >
                    {item.icon && <NavIcon name={item.icon} />}
                    <span>{displayName}</span>
                    <Icon
                      icon="ri:arrow-right-up-line"
                      className="nav-external-arrow ml-0.5 size-3 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </div>
          </>
        )}
      </nav>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <a
          href={localizedPath('/shelf', locale)}
          onClick={(event) => {
            if (
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey ||
              !document.querySelector('#reading-drawer[data-ready]')
            )
              return;
            event.preventDefault();
            setOpenKey(null);
            openModal('reading');
          }}
          aria-expanded={readingOpen}
          aria-controls="reading-drawer"
          aria-haspopup="dialog"
          data-reading-button
          aria-label={
            isMounted && saved.length
              ? `${t(locale, 'shelf.title')} · ${t(locale, 'shelf.countLabel', { count: saved.length })}`
              : t(locale, 'shelf.title')
          }
          title={t(locale, 'shelf.title')}
          className="flex-center size-10 rounded-full hover:bg-current/15"
        >
          <Icon icon="ri:bookmark-3-line" className="size-5" aria-hidden="true" />
          {isMounted && saved.length > 0 && (
            <span key={saved.length} className="bookmark-total" aria-hidden="true">
              {saved.length}
            </span>
          )}
        </a>
        <SearchTrigger locale={locale} />
        <div className="tablet:hidden flex-center">
          <LanguageSwitcher
            locale={locale}
            currentPath={pagePath}
            open={openKey === languageMenuKey}
            onOpenChange={(open) =>
              setOpenKey((current) => (open ? languageMenuKey : current === languageMenuKey ? null : current))
            }
          />
        </div>
        <ThemeToggle locale={locale} />
      </div>
    </div>
  );
});

export default Navigator;
