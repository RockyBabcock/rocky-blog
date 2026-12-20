/**
 * Lazy-loading shell for the Sonner Toaster.
 *
 * Keeps initial page bundles free of Sonner until a user action actually requests a toast.
 */

import { useIsMounted } from '@hooks/useIsMounted';
import { $toasterRequested } from '@lib/toast';
import { useStore } from '@nanostores/react';
import { lazy, Suspense } from 'react';
import type { ToasterProps } from 'sonner';

const SonnerToasterContent = lazy(() => import('./SonnerToasterContent'));

function Toaster(props: ToasterProps) {
  const requested = useStore($toasterRequested);
  // The store survives Astro navigation, while every server-rendered host starts empty.
  const mounted = useIsMounted();
  if (!mounted || !requested) return null;

  return (
    <Suspense fallback={null}>
      <SonnerToasterContent {...props} />
    </Suspense>
  );
}

export { Toaster };
