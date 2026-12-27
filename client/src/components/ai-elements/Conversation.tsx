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
          className="absolute bottom-4 right-5 rounded-none border border-[#7C3AED]/40 bg-[#141414] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#A78BFA] shadow-lg transition hover:bg-[#1C1C1C]"
        >
          ↓ Latest messages
        </button>
      )}
    </div>
  );
}
