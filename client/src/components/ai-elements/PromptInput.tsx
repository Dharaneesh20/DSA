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
          className="rounded-none border border-[#262626] bg-[#141414] px-3 py-1.5 text-xs font-medium text-[#D4D4D8] transition hover:border-[#7C3AED]/50 hover:text-white"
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
  selectedLanguage?: string;
  selectedModel?: string;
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
  selectedLanguage,
  selectedModel,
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
    <form onSubmit={handleFormSubmit} className="border-t border-[#1E1E1E] bg-[#0D0D0D] p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1A1AA]">
        <label className="inline-flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={includeResearch}
            onChange={(e) => onToggleResearch(e.target.checked)}
            className="rounded-none border-[#333333] bg-[#141414] text-[#7C3AED]"
          />
          <span>Include SearXNG web research</span>
        </label>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#71717A]">
          {selectedLanguage && (
            <span className="rounded-none border border-[#262626] bg-[#141414] px-1.5 py-0.5 font-semibold text-[#A78BFA]">
              {selectedLanguage}
            </span>
          )}
          {selectedModel && (
            <span className="hidden max-w-[160px] truncate rounded-none border border-[#262626] bg-[#141414] px-1.5 py-0.5 text-[#A1A1AA] sm:inline">
              {selectedModel}
            </span>
          )}
          <span className="hidden sm:inline">Enter to send · Shift+Enter newline</span>
        </div>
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
          className="max-h-36 min-h-[44px] flex-1 resize-y rounded-none border border-[#262626] bg-[#141414] px-3.5 py-2.5 text-sm text-white placeholder-[#52525B]"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            className="rounded-none border border-rose-500/40 bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            className="button px-5 py-2.5 text-xs"
          >
            Send →
          </button>
        )}
      </div>
    </form>
  );
}
