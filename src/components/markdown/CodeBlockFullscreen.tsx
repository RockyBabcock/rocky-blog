import { CopyButton } from '@components/markdown/shared/CopyButton';
import { MacToolbar } from '@components/markdown/shared/MacToolbar';
import { Icon } from '@components/ui/icon';
import { ModalLayer } from '@components/ui/ModalLayer';
import { useIsTablet } from '@hooks/useMediaQuery';
import { useRetainedValue } from '@hooks/useRetainedValue';
import { useTranslation } from '@hooks/useTranslation';
import { cn } from '@lib/utils';
import { useStore } from '@nanostores/react';
import { $codeFullscreenData, closeModal } from '@store/modal';
import { useEffect, useMemo, useState } from 'react';
import { useCodeLines } from './shared/useCodeLines';

function parseInlineStyles(styleString: string): React.CSSProperties {
  if (!styleString) return {};

  const styles: Record<string, string> = {};
  for (const declaration of styleString.split(';')) {
    const colonIndex = declaration.indexOf(':');
    if (colonIndex === -1) continue;

    const property = declaration.slice(0, colonIndex).trim();
    const value = declaration.slice(colonIndex + 1).trim();
    if (!property || !value) continue;

    const camelProperty = property.startsWith('--')
      ? property
      : property.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    styles[camelProperty] = value;
  }

  return styles as React.CSSProperties;
}

export default function CodeBlockFullscreen() {
  const liveData = useStore($codeFullscreenData);
  const data = useRetainedValue(liveData);
  const { t } = useTranslation();
  const isTablet = useIsTablet();
  const [wrapLines, setWrapLines] = useState(false);
  const [pre, setPre] = useState<HTMLPreElement | null>(null);
  const lines = useCodeLines(pre, data?.code ?? '');
  const content = useMemo(
    () =>
      data && (
        // biome-ignore lint/security/noDangerouslySetInnerHtml: Shiki output captured before the inline buttons mount.
        <code className={data.codeClassName} dangerouslySetInnerHTML={{ __html: data.codeHTML }} />
      ),
    [data],
  );

  useEffect(() => {
    if (liveData) pre?.scrollTo(0, 0);
  }, [liveData, pre]);

  if (!data) return null;

  return (
    <ModalLayer open={liveData !== null} onClose={closeModal} variant="sheet" ariaLabel={t('code.fullscreen')}>
      <MacToolbar
        lineCount={lines.count}
        selection={lines.heading}
        language={data.language}
        onClose={isTablet ? undefined : closeModal}
        className="tablet:rounded-none"
      >
        <button
          type="button"
          className="text-muted-foreground hover:bg-accent hover:text-accent-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground flex size-11 shrink-0 items-center justify-center rounded-md transition-colors"
          aria-label={t('code.wrapLines')}
          title={t('code.wrapLines')}
          aria-pressed={wrapLines}
          onClick={() => {
            setWrapLines((value) => !value);
            if (pre) pre.scrollLeft = 0;
          }}
        >
          <Icon icon="ri:text-wrap" className="size-5" />
        </button>
        <CopyButton key={lines.label} text={lines.text} labelOverride={lines.copyLabel} showLabel={!lines.range} />
      </MacToolbar>
      <pre
        ref={setPre}
        className={cn(data.preClassName, 'code-fullscreen-content')}
        data-wrap={wrapLines || undefined}
        style={parseInlineStyles(data.preStyle)}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to focus and scroll the code surface.
        tabIndex={0}
      >
        {content}
      </pre>
      <div className="tablet:block border-border hidden shrink-0 border-t p-3">
        <button
          type="button"
          onClick={closeModal}
          className="bg-primary/10 text-primary hover:bg-primary/20 active:bg-primary/25 flex min-h-11 w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-colors"
        >
          {t('common.close')}
        </button>
      </div>
    </ModalLayer>
  );
}
