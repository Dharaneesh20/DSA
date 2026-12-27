import { useState, type ReactNode } from 'react';
import type { ExplanationStyle } from '../../types/auth';

export function Message({
  role,
  children,
}: {
  role: 'user' | 'assistant';
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col ${role === 'user' ? 'items-end' : 'items-start'}`}>
      {children}
    </div>
  );
}

interface MessageActionsProps {
  content: string;
  strategyUsed?: ExplanationStyle;
  isLastAssistant: boolean;
  isStreaming: boolean;
  status?: 'streaming' | 'completed' | 'failed' | 'cancelled';
  feedbackSent: boolean;
  onRegenerate?: () => void;
  onRetry?: () => void;
  onFeedback?: (helpful: boolean) => void;
}

export function MessageActions({
  content,
  strategyUsed,
  isLastAssistant,
  isStreaming,
  status,
  feedbackSent,
  onRegenerate,
  onRetry,
  onFeedback,
}: MessageActionsProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#A1A1AA]">
      {strategyUsed && (
        <span className="rounded-none border border-[#262626] bg-[#141414] px-2 py-0.5 uppercase text-[#A1A1AA]">
          {strategyUsed}
        </span>
      )}

      {status === 'cancelled' && (
        <span className="rounded-none border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 uppercase text-amber-300">
          Stopped
        </span>
      )}

      {status === 'failed' && (
        <span className="rounded-none border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 uppercase text-rose-400">
          Interrupted
        </span>
      )}

      {content && (
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="rounded-none border border-[#262626] bg-[#141414] px-2 py-0.5 uppercase text-[#D4D4D8] hover:border-[#3A3A3A] hover:text-white"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      )}

      {isLastAssistant && !isStreaming && status === 'failed' && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-none border border-rose-500/40 bg-rose-950/30 px-2 py-0.5 font-semibold uppercase text-rose-300 hover:bg-rose-950/50"
        >
          Retry
        </button>
      )}

      {isLastAssistant && !isStreaming && status !== 'failed' && onRegenerate && (
        <button
          type="button"
          onClick={onRegenerate}
          className="rounded-none border border-[#7C3AED]/40 bg-[#7C3AED]/12 px-2 py-0.5 font-semibold uppercase text-[#A78BFA] hover:bg-[#7C3AED]/20"
        >
          Regenerate
        </button>
      )}

      {strategyUsed && strategyUsed !== 'adaptive' && onFeedback && !feedbackSent && (
        <span className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onFeedback(true)}
            className="font-semibold uppercase text-emerald-400 hover:underline"
          >
            Helpful
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => onFeedback(false)}
            className="font-semibold uppercase text-rose-400 hover:underline"
          >
            Switch Style
          </button>
        </span>
      )}

      {feedbackSent && <span className="font-semibold uppercase text-emerald-400">Recorded</span>}
    </div>
  );
}
