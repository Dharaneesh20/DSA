import { useRef, type FormEvent, type KeyboardEvent } from 'react';

export function Suggestions({
  items,
  onSelect,
}: {
  items: string[];
  onSelect: (prompt: string) => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap justify-center gap-2">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onSelect(item)}
          className="rounded-full border border-[#C7D2FE] bg-white px-3 py-1.5 text-xs font-medium text-[#4338CA] transition hover:bg-[#EEF2FF]"
        >
          {item}
        </button>
      ))}
    </div>
  );
}

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  isStreaming: boolean;
  includeResearch: boolean;
  onToggleResearch: (checked: boolean) => void;
  placeholder: string;
}

export function PromptInput({
  value,
  onChange,
  onSubmit,
  onStop,
  isStreaming,
  includeResearch,
  onToggleResearch,
  placeholder,
}: PromptInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim() || isStreaming) return;
    onSubmit();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isStreaming) {
        onSubmit();
      }
    }
  }

  return (
    <form onSubmit={handleFormSubmit} className="border-t border-[#E0E0E0] bg-white p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-700">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={includeResearch}
            onChange={(e) => onToggleResearch(e.target.checked)}
            className="rounded border-gray-300 text-[#4F46E5]"
          />
          <span>Include SearXNG web research (for external references)</span>
        </label>
        <span className="text-[11px] text-gray-500">Enter to send · Shift+Enter for new line</span>
      </div>

      <div className="flex items-end gap-2.5">
        <textarea
          ref={textareaRef}
          rows={2}
          aria-label="Ask DSA tutor"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="max-h-36 min-h-[44px] flex-1 resize-y rounded-xl border border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2.5 text-sm text-gray-900 placeholder-gray-500"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            className="rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            className="button px-5 py-2.5 text-xs disabled:opacity-50"
          >
            Send
          </button>
        )}
      </div>
    </form>
  );
}
