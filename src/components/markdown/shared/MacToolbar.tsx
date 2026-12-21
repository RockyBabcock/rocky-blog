/**
 * Shared Mac-style toolbar component for code blocks, mermaid, and infographic diagrams.
 * Renders traffic lights + language label on the left, action buttons (children) on the right.
 */

import { Icon } from '@components/ui/icon';
import { useTranslation } from '@hooks/useTranslation';
import { cn } from '@lib/utils';
import { TrafficLights } from './TrafficLights';

interface MacToolbarProps {
  language: string;
  lineCount?: number;
  selection?: React.ReactNode;
  title?: string;
  url?: string;
  linkText?: string;
  className?: string;
  children?: React.ReactNode;
  onClose?: () => void;
  onFullscreen?: () => void;
}

export function MacToolbar({
  language,
  lineCount,
  selection,
  title,
  url,
  linkText,
  className,
  children,
  onClose,
  onFullscreen,
}: MacToolbarProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        'flex shrink-0 flex-col rounded-t-xl border border-b-0 border-(--code-border) bg-(--code-toolbar)',
        onClose && 'tablet:rounded-none',
        className,
      )}
    >
      <div className="tablet:pl-3 flex min-h-13 min-w-0 items-center justify-between pr-2 pl-4">
        {lineCount !== undefined ? (
          <div className="code-index" aria-live="polite">
            {selection ?? (
              <>
                <strong title={language}>{language}</strong>
                {lineCount > 1 && <small>{t('code.lines', { n: lineCount })}</small>}
              </>
            )}
          </div>
        ) : (
          <div className="flex min-w-0 items-center gap-3 py-2">
            <div className="tablet:hidden shrink-0">
              <TrafficLights onFullscreen={onFullscreen} />
            </div>
            <span
              className="text-muted-foreground/80 truncate font-mono text-[0.6875rem] tracking-[0.08em] uppercase"
              title={language}
            >
              {language}
            </span>
          </div>
        )}
        {(children || onClose) && (
          <div className="tablet:[&_button]:min-h-11 tablet:[&_button]:min-w-11 ml-auto flex shrink-0 items-center py-1">
            {children}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-muted-foreground hover:bg-accent hover:text-accent-foreground flex size-11 shrink-0 items-center justify-center rounded-md transition-colors active:scale-95"
                aria-label={t('common.close')}
                title={t('common.close')}
              >
                <Icon icon="ri:close-line" className="size-5" />
              </button>
            )}
          </div>
        )}
      </div>
      {(title || url) && (
        <div className="code-block-title">
          {title && <span>{title}</span>}
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer">
              {linkText || url}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
