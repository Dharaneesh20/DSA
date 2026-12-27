import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

interface ConversationProps {
  children: ReactNode;
  isStreaming: boolean;
  scrollKey: string | number;
  className?: string;
}

export function Conversation({ children, isStreaming, scrollKey, className = '' }: ConversationProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 64;
    setAutoScroll(nearBottom);
    setShowScrollBtn(!nearBottom);
  }, []);

  const scrollToBottom = useCallback((smooth = true) => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
    setAutoScroll(true);
    setShowScrollBtn(false);
  }, []);

  useEffect(() => {
    if (autoScroll) {
      scrollToBottom(!isStreaming);
    }
  }, [scrollKey, isStreaming, autoScroll, scrollToBottom]);

  return (
    <div className={`relative flex min-h-0 flex-1 flex-col ${className}`}>
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 space-y-5 overflow-y-auto p-5"
      >
        {children}
      </div>

      {showScrollBtn && (
        <button
          type="button"
          onClick={() => scrollToBottom(true)}
          aria-label="Scroll to bottom"
          className="absolute bottom-4 right-5 rounded-full border border-[#C7D2FE] bg-white px-3 py-1.5 text-xs font-semibold text-[#4338CA] shadow-[var(--elevation-3)] transition hover:bg-[#EEF2FF]"
        >
          ↓ Latest messages
        </button>
      )}
    </div>
  );
}
