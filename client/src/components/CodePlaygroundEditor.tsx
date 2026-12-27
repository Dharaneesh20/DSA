import Editor, { type OnMount } from '@monaco-editor/react';
import { useEffect, useRef, useState } from 'react';
import { PROGRAMMING_LANGUAGES, type ProgrammingLanguage } from '../types/auth';

interface CodePlaygroundEditorProps {
  code: string;
  defaultCode: string;
  language: ProgrammingLanguage;
  highlightedLine?: number | null;
  onChangeCode: (nextCode: string) => void;
  onChangeLanguage: (nextLang: ProgrammingLanguage) => void;
}

const MONACO_LANGUAGE_MAP: Record<ProgrammingLanguage, string> = {
  C: 'c',
  'C++': 'cpp',
  Java: 'java',
  'C#': 'csharp',
  Python: 'python',
};

export function CodePlaygroundEditor({
  code,
  defaultCode,
  language,
  highlightedLine,
  onChangeCode,
  onChangeLanguage,
}: CodePlaygroundEditorProps) {
  const [copied, setCopied] = useState(false);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
  const decorationIdsRef = useRef<string[]>([]);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    if (highlightedLine && highlightedLine > 0) {
      decorationIdsRef.current = editor.deltaDecorations(decorationIdsRef.current, [
        {
          range: new monaco.Range(highlightedLine, 1, highlightedLine, 1),
          options: {
            isWholeLine: true,
            className: 'bg-violet-500/20 border-l-2 border-violet-400',
          },
        },
      ]);
      editor.revealLineInCenterIfOutsideViewport(highlightedLine);
    } else {
      decorationIdsRef.current = editor.deltaDecorations(decorationIdsRef.current, []);
    }
  }, [highlightedLine, code]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <div className="card overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#222222] bg-[#0D0D0D] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {PROGRAMMING_LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onChangeLanguage(lang)}
              className={`rounded-none border px-2.5 py-1 font-mono text-xs font-semibold transition ${
                language === lang
                  ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-[#A78BFA]'
                  : 'border-[#262626] bg-[#141414] text-[#A1A1AA] hover:border-[#3A3A3A] hover:text-white'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangeCode(defaultCode)}
            className="rounded-none border border-[#262626] bg-[#141414] px-2.5 py-1 text-xs font-semibold text-[#E4E4E7] hover:border-[#3A3A3A] hover:text-white"
          >
            Reset Code
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="rounded-none border border-[#262626] bg-[#141414] px-2.5 py-1 text-xs font-semibold text-[#E4E4E7] hover:border-[#7C3AED] hover:text-white"
          >
            {copied ? 'Copied' : 'Copy Code'}
          </button>
        </div>
      </div>

      <div className="h-[340px] w-full">
        <Editor
          height="100%"
          language={MONACO_LANGUAGE_MAP[language]}
          value={code}
          theme="vs-dark"
          onChange={(val) => onChangeCode(val ?? '')}
          onMount={handleMount}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>
    </div>
  );
}
