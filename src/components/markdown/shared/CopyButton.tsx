/**
 * Copy button with animated checkmark feedback.
 * Uses useCopyToClipboard hook for state management.
 */

import { Icon } from '@components/ui/icon';
import { useCopyToClipboard } from '@hooks/useCopyToClipboard';
import { useTranslation } from '@hooks/useTranslation';
import { cn } from '@lib/utils';
import { CheckIcon } from './icons';

interface CopyButtonProps {
  text: string;
  labelOverride?: string;
  className?: string;
  showLabel?: boolean;
}

export function CopyButton({ text, className, showLabel, labelOverride }: CopyButtonProps) {
  const { copied, failed, copy } = useCopyToClipboard();
  const { t } = useTranslation();

  const label = failed ? t('common.copyFailed') : copied ? t('common.copied') : (labelOverride ?? t('common.copy'));

  return (
    <button
      type="button"
      onClick={() => copy(text)}
      className={cn(
        'text-muted-foreground flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md transition-colors',
        'hover:bg-accent hover:text-accent-foreground active:scale-95',
        showLabel ? 'tablet:px-0 gap-2 px-3 py-1.5' : 'size-11',
        copied && 'text-primary',
        className,
      )}
      aria-label={label}
      aria-live="polite"
      title={label}
    >
      {copied ? <CheckIcon /> : <Icon icon={failed ? 'ri:error-warning-line' : 'ri:file-copy-line'} className="size-4" />}
      {showLabel && <span className="tablet:hidden text-sm">{label}</span>}
    </button>
  );
}
