/**
 * Hook for clipboard copy with visual feedback state.
 * Encapsulates the copy-to-clipboard logic and manages the "copied" state timer.
 */

import { copyText } from '@lib/clipboard';
import { useCallback, useEffect, useRef, useState } from 'react';

const FEEDBACK_DURATION = 2000;

export function useCopyToClipboard() {
  const [result, setResult] = useState<boolean | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Clear pending timeout on unmount to prevent setState on unmounted component
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const copy = useCallback(async (text: string) => {
    const success = await copyText(text);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setResult(success);
    timeoutRef.current = setTimeout(() => setResult(null), FEEDBACK_DURATION);
  }, []);

  return { copied: result === true, failed: result === false, copy };
}
