/**
 * Lazily loaded Sonner Toaster host.
 * Mounted on demand by `src/components/ui/sonner.tsx` once the first toast is requested.
 */

import { Icon } from '@components/ui/icon';
import { useIsDarkTheme } from '@hooks/useIsDarkTheme';
import { $toasterReady } from '@lib/toast';
import { useEffect } from 'react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

export default function SonnerToasterContent(props: ToasterProps) {
  const isDark = useIsDarkTheme();

  useEffect(() => {
    $toasterReady.set(true);
    return () => {
      $toasterReady.set(false);
    };
  }, []);

  return (
    <Sonner
      theme={isDark ? 'dark' : 'light'}
      className="toaster group"
      position="bottom-right"
      gap={12}
      icons={{
        success: <Icon icon="ri:checkbox-circle-line" className="size-4" />,
        info: <Icon icon="ri:information-line" className="size-4" />,
        warning: <Icon icon="ri:alert-line" className="size-4" />,
        error: <Icon icon="ri:error-warning-line" className="size-4" />,
        loading: <Icon icon="ri:loader-4-line" className="size-4 animate-spin" />,
      }}
      style={
        {
          '--normal-bg': 'hsl(var(--popover))',
          '--normal-text': 'hsl(var(--popover-foreground))',
          '--normal-border': 'hsl(var(--border))',
          '--border-radius': 'var(--radius)',
        } as React.CSSProperties
      }
      {...props}
    />
  );
}
