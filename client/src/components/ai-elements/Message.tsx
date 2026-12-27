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
    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-gray-600">
      {strategyUsed && (
        <span className="rounded-md border border-[#E0E0E0] bg-white px-2 py-0.5 font-medium capitalize text-gray-700">
          {strategyUsed}
        </span>
      )}

      {status === 'cancelled' && (
        <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
          Stopped
        </span>
      )}

      {status === 'failed' && (
        <span className="rounded-md border border-rose-300 bg-rose-50 px-2 py-0.5 font-medium text-rose-800">
          Interrupted
        </span>
      )}

      {content && (
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="rounded-md border border-[#E0E0E0] bg-white px-2 py-0.5 font-medium text-gray-700 hover:bg-gray-100"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      )}

      {isLastAssistant && !isStreaming && status === 'failed' && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-md border border-rose-300 bg-rose-50 px-2 py-0.5 font-semibold text-rose-700 hover:bg-rose-100"
        >
          Retry
        </button>
      )}

      {isLastAssistant && !isStreaming && status !== 'failed' && onRegenerate && (
        <button
          type="button"
          onClick={onRegenerate}
          className="rounded-md border border-[#C7D2FE] bg-[#EEF2FF] px-2 py-0.5 font-semibold text-[#4338CA] hover:bg-indigo-100"
        >
          Regenerate
        </button>
      )}

      {strategyUsed && strategyUsed !== 'adaptive' && onFeedback && !feedbackSent && (
        <span className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onFeedback(true)}
            className="font-semibold text-emerald-700 hover:underline"
          >
            Helpful
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => onFeedback(false)}
            className="font-semibold text-rose-700 hover:underline"
          >
            Try another style
          </button>
        </span>
      )}

      {feedbackSent && <span className="font-semibold text-emerald-700">Preference recorded</span>}
    </div>
  );
}
