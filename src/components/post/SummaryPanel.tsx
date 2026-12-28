/**
 * Summary Panel Component
 *
 * 显示文章手写摘要面板，支持打字机动画展示
 * 支持 prefers-reduced-motion 可访问性
 */

import { ErrorBoundary, InlineErrorFallback } from '@components/common';
import { Icon } from '@components/ui/icon';
import { useIsMounted } from '@hooks/useIsMounted';
import { useMotionLevel } from '@hooks/useMotionLevel';
import { useTranslation } from '@hooks/useTranslation';
import { cn } from '@lib/utils';
import { memo, type RefObject, useCallback, useEffect, useRef, useState } from 'react';

const SummaryPanelContent = memo(
  ({
    isExpanded,
    summary,
    isTyping,
    textRef,
  }: {
    isExpanded: boolean;
    summary: string;
    isTyping: boolean;
    textRef: RefObject<HTMLSpanElement | null>;
  }) => {
    return (
      <div
        id="summary-panel-content"
        aria-hidden={!isExpanded}
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: isExpanded ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div className="text-foreground/86 px-4 py-3.5 text-[0.9rem] leading-[1.75]">
            {/* 屏幕阅读器专用 */}
            <span className="sr-only">{summary}</span>

            {/* 视觉展示 - 通过 ref 直接更新 DOM，避免频繁重渲染 */}
            <p aria-hidden="true" className="grid">
              {isTyping && <span className="invisible col-start-1 row-start-1">{summary}</span>}
              <span className="col-start-1 row-start-1">
                <span ref={textRef}>{summary}</span>
                {isTyping && <span className="typewriter-cursor" />}
              </span>
            </p>
          </div>
        </div>
      </div>
    );
  },
);

export interface SummaryPanelProps {
  /** 摘要文本 */
  summary: string;
  /** 打字机每个字符的间隔时间（毫秒），默认 25 */
  typingSpeed?: number;
  /** 自定义类名 */
  className?: string;
  /** 页面语言；SSR 岛屿必须传入以避免水合文本不匹配 */
  locale?: string;
}

function SummaryPanel({ summary, typingSpeed = 25, className, locale }: SummaryPanelProps) {
  // The full deck is in the static HTML. Offer collapse only once React can handle it.
  const ready = useIsMounted();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const hasAnimatedRef = useRef(false);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const textRef = useRef<HTMLSpanElement | null>(null);

  const { t } = useTranslation(locale);
  const label = t('summary.description');

  const motionDisabled = useMotionLevel() === 'reduced';

  // 清理动画
  const clearAnimation = useCallback(() => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  // 使用 requestAnimationFrame 的打字机效果 - 直接操作 DOM
  const startTyping = useCallback(() => {
    if (!textRef.current) return;

    // 如果用户偏好减少动画，或已经播放过动画，直接显示全部
    if (motionDisabled || hasAnimatedRef.current) {
      textRef.current.textContent = summary;
      setIsTyping(false);
      hasAnimatedRef.current = true;
      return;
    }

    setIsTyping(true);
    textRef.current.textContent = '';
    startTimeRef.current = performance.now();

    let previousCharIndex = -1;
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTimeRef.current;
      const charIndex = Math.floor(elapsed / typingSpeed);

      if (charIndex < summary.length && textRef.current) {
        if (charIndex !== previousCharIndex) {
          textRef.current.textContent = summary.slice(0, charIndex + 1);
          previousCharIndex = charIndex;
        }
        animationRef.current = requestAnimationFrame(animate);
      } else {
        if (textRef.current) {
          textRef.current.textContent = summary;
        }
        setIsTyping(false);
        hasAnimatedRef.current = true;
        animationRef.current = null;
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [summary, typingSpeed, motionDisabled]);

  useEffect(() => {
    if (!motionDisabled || !isExpanded) return;
    clearAnimation();
    if (textRef.current) textRef.current.textContent = summary;
    setIsTyping(false);
    hasAnimatedRef.current = true;
  }, [motionDisabled, isExpanded, summary, clearAnimation]);

  // 展开/收起
  const handleToggle = useCallback(() => {
    if (isExpanded) {
      clearAnimation();
      setIsExpanded(false);
      setIsTyping(false);
    } else {
      setIsExpanded(true);
      startTyping();
    }
  }, [isExpanded, clearAnimation, startTyping]);

  // 组件卸载时清理
  useEffect(() => {
    return () => clearAnimation();
  }, [clearAnimation]);

  return (
    <ErrorBoundary FallbackComponent={InlineErrorFallback}>
      <div
        className={cn(
          'editorial-ledger-surface hover:border-primary/45 overflow-hidden rounded-md transition-colors',
          isExpanded && 'border-t-primary/55',
          className,
        )}
      >
        {/* 触发按钮 */}
        <button
          type="button"
          disabled={!ready}
          onClick={handleToggle}
          className={cn(
            'flex w-full cursor-pointer items-center justify-between px-4 py-2.5 transition-colors duration-200',
            'hover:bg-primary/[0.04] focus-visible:ring-primary/50 outline-none focus-visible:ring-2 focus-visible:ring-inset',
            isExpanded && 'border-border/75 border-b',
          )}
          aria-expanded={isExpanded}
          aria-controls="summary-panel-content"
        >
          <div className="text-foreground/90 flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.15em] uppercase">
            <Icon icon="ri:book-2-line" className="text-primary size-3.5" aria-hidden="true" />
            <span>{label}</span>
          </div>
          <Icon
            icon="ri:arrow-down-s-line"
            className={cn('text-muted-foreground size-4 transition-transform duration-300', isExpanded && 'rotate-180')}
            aria-hidden="true"
          />
        </button>
        <SummaryPanelContent isExpanded={isExpanded} summary={summary} isTyping={isTyping} textRef={textRef} />
      </div>
    </ErrorBoundary>
  );
}

export default SummaryPanel;
