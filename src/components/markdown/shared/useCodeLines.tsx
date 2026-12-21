import { useTranslation } from '@hooks/useTranslation';
import { type LineRange, pickLine, selectedCode } from '@lib/code-lines';
import { useLayoutEffect, useState } from 'react';
import './code-lines.css';

export function useCodeLines(pre: HTMLElement | null, source: string, enabled = true, collapsed = false) {
  const { t } = useTranslation();
  const [range, setRange] = useState<LineRange | null>(null);
  const start = range ? Math.min(range.anchor, range.end) : -1;
  const end = range ? Math.max(range.anchor, range.end) : -1;
  const label = start === end ? String(start + 1) : `${start + 1}–${end + 1}`;
  const count = source.split('\n').length;

  useLayoutEffect(() => {
    setRange(null);
    if (!source || !pre || !enabled || collapsed) return;
    const lines = Array.from(pre.querySelectorAll<HTMLElement>(':scope > code > .line'));
    if (!lines.length || lines.length !== count) return;
    const events = new AbortController();
    // Empty buttons keep Shiki text, native text selection and search offsets intact.
    const buttons = lines.map((line, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.lineNumber = String(i + 1).padStart(2, '0');
      button.setAttribute('aria-label', t('code.pick', { n: button.dataset.lineNumber }));
      button.setAttribute('aria-pressed', 'false');
      button.title = t('code.hint');
      button.tabIndex = i === 0 ? 0 : -1;
      button.addEventListener(
        'focus',
        () => {
          for (const other of buttons) other.tabIndex = other === button ? 0 : -1;
        },
        { signal: events.signal },
      );
      button.addEventListener('click', (e) => setRange((prev) => pickLine(prev, i, e.shiftKey)), { signal: events.signal });
      button.addEventListener(
        'keydown',
        (e) => {
          const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: lines.length - 1 }[e.key];
          if (next === undefined || !buttons[next]) return;
          e.preventDefault();
          buttons[next].focus();
          if (e.shiftKey) setRange((prev) => ({ anchor: prev?.anchor ?? i, end: next }));
        },
        { signal: events.signal },
      );
      line.append(button);
      return button;
    });
    pre.dataset.numbered = '';
    return () => {
      events.abort();
      delete pre.dataset.numbered;
      for (const button of buttons) button.remove();
      for (const line of lines) delete line.dataset.picked;
    };
  }, [pre, source, count, collapsed, enabled, t]);

  useLayoutEffect(() => {
    pre?.querySelectorAll<HTMLButtonElement>('button[data-line-number]').forEach((button, i) => {
      const picked = i >= start && i <= end;
      button.setAttribute('aria-pressed', String(picked));
      button.parentElement?.toggleAttribute('data-picked', picked);
    });
  }, [start, end, pre]);

  const clear = () => {
    pre?.querySelector<HTMLButtonElement>('[data-line-number][tabindex="0"]')?.focus({ preventScroll: true });
    setRange(null);
  };
  const heading = range ? (
    <button type="button" data-clear-lines onClick={clear} title={t('code.clear')} aria-label={`${label} · ${t('code.clear')}`}>
      {label} <span aria-hidden="true">×</span>
    </button>
  ) : null;
  return {
    count,
    heading,
    range,
    label,
    text: selectedCode(source, range),
    copyLabel: range ? t('code.copyLines', { lines: label }) : undefined,
  };
}
