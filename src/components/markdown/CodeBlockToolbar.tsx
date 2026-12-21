/**
 * Code block toolbar rendered via portal into a wrapper created by ContentEnhancer.
 * Supports range copy, wrapping and fullscreen, without changing the original source.
 */

import { CopyButton } from '@components/markdown/shared/CopyButton';
import { MacToolbar } from '@components/markdown/shared/MacToolbar';
import { Icon } from '@components/ui/icon';
import { useElementVisibility } from '@hooks/useElementVisibility';
import { useTranslation } from '@hooks/useTranslation';
import { extractCode, extractCodeClassName, extractCodeHTML, extractLanguage } from '@lib/content-enhancer-utils';
import { cn } from '@lib/utils';
import { openModal } from '@store/modal';
import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useCodeLines } from './shared/useCodeLines';

interface CodeBlockToolbarProps {
  preElement: HTMLElement;
  enableCopy?: boolean;
  enableFullscreen?: boolean;
}

export function CodeBlockToolbar(props: CodeBlockToolbarProps) {
  const isVisible = useElementVisibility(props.preElement.parentElement ?? props.preElement);
  return isVisible ? <RenderedCodeBlockToolbar {...props} /> : null;
}

function RenderedCodeBlockToolbar({ preElement, enableCopy = true, enableFullscreen = true }: CodeBlockToolbarProps) {
  const { t } = useTranslation();
  const info = useMemo(
    () => ({
      language: extractLanguage(preElement),
      code: extractCode(preElement),
      codeHTML: extractCodeHTML(preElement),
      preClassName: preElement.className,
      preStyle: preElement.getAttribute('style') || '',
      codeClassName: extractCodeClassName(preElement),
      title: preElement.dataset.title,
      url: preElement.dataset.url,
      linkText: preElement.dataset.linkText,
    }),
    [preElement],
  );

  // The build-time transformer owns the collapsibility decision; the wrapper class is its output.
  const collapsible = useMemo(() => preElement.parentElement?.classList.contains('code-collapsible') ?? false, [preElement]);
  const [collapsed, setCollapsed] = useState(collapsible);
  const [wrap, setWrap] = useState(false);
  const lines = useCodeLines(preElement, info.code, enableCopy, collapsed);
  useLayoutEffect(() => {
    preElement.toggleAttribute('data-wrap', wrap);
    if (wrap) preElement.querySelector('code')?.scrollTo(0, 0);
    return () => preElement.removeAttribute('data-wrap');
  }, [preElement, wrap]);

  useLayoutEffect(() => {
    const wrapper = preElement.parentElement;
    if (!wrapper || !collapsible) return;
    wrapper.classList.toggle('code-collapsed', collapsed);
    return () => wrapper.classList.remove('code-collapsed');
  }, [preElement, collapsible, collapsed]);

  // Make the full toolbar clickable while preserving button and link behavior.
  useEffect(() => {
    const wrapper = preElement.parentElement;
    if (!wrapper || !collapsible) return;
    const toolbar = wrapper.querySelector('.code-block-wrapper-toolbar-mount');
    const handleBarClick = (event: Event) => {
      // Buttons and title links keep their own behavior instead of toggling the block.
      if ((event.target as HTMLElement).closest('button, a')) return;
      setCollapsed((prev) => !prev);
    };
    toolbar?.addEventListener('click', handleBarClick);
    return () => toolbar?.removeEventListener('click', handleBarClick);
  }, [preElement, collapsible]);

  const handleFullscreen = () => {
    openModal('codeFullscreen', info);
  };

  return (
    <>
      <MacToolbar
        language={info.language}
        lineCount={lines.count}
        selection={lines.heading}
        title={info.title}
        url={info.url}
        linkText={info.linkText}
        onFullscreen={enableFullscreen ? handleFullscreen : undefined}
      >
        {collapsible && (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="text-muted-foreground hover:bg-accent hover:text-accent-foreground flex size-11 shrink-0 items-center justify-center rounded-md transition-colors active:scale-95"
            aria-label={collapsed ? t('code.expand') : t('code.collapse')}
            aria-expanded={!collapsed}
            title={collapsed ? t('code.expand') : t('code.collapse')}
          >
            <Icon
              icon="ri:arrow-down-s-line"
              className={cn('size-4 transition-transform duration-200', !collapsed && 'rotate-180')}
            />
          </button>
        )}
        <button
          type="button"
          aria-pressed={wrap}
          data-code-wrap
          aria-label={t('code.wrapLines')}
          title={t('code.wrapLines')}
          onClick={() => setWrap(!wrap)}
        >
          <Icon icon="ri:text-wrap" aria-hidden="true" />
        </button>
        {enableFullscreen && (
          <button
            type="button"
            onClick={(event) => {
              // Safari does not focus buttons on tap; record the return target before opening the dialog.
              event.currentTarget.focus({ preventScroll: true });
              handleFullscreen();
            }}
            className="text-muted-foreground hover:bg-accent hover:text-accent-foreground flex size-11 shrink-0 items-center justify-center rounded-md transition-colors active:scale-95"
            aria-label={t('code.fullscreen')}
            title={t('code.fullscreen')}
          >
            <Icon icon="ri:fullscreen-line" className="size-4" />
          </button>
        )}
        {enableCopy && <CopyButton key={lines.label} text={lines.text} labelOverride={lines.copyLabel} />}
      </MacToolbar>
      {collapsible && collapsed && (
        <button
          type="button"
          className="code-block-expand-overlay"
          onClick={() => setCollapsed(false)}
          aria-label={t('code.expand')}
          title={t('code.expand')}
        >
          <span className="code-block-expand-overlay-icon">
            <Icon icon="ri:arrow-down-s-line" className="size-4" />
            {t('code.expand')}
          </span>
        </button>
      )}
    </>
  );
}
