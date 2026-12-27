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
            className: 'bg-indigo-500/20 border-l-2 border-indigo-400',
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E0E0E0] bg-[#F5F5F5] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {PROGRAMMING_LANGUAGES.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onChangeLanguage(lang)}
              className={`rounded-none border px-2.5 py-1 font-mono text-xs font-semibold transition ${
                language === lang
                  ? 'border-[#3B82F6] bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'border-[#E0E0E0] bg-white text-gray-700 hover:bg-gray-50'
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
            className="rounded-none border border-[#E0E0E0] bg-white px-2.5 py-1 text-xs font-semibold text-gray-800 hover:bg-gray-50"
          >
            Reset Code
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="rounded-none border border-[#E0E0E0] bg-white px-2.5 py-1 text-xs font-semibold text-gray-800 hover:bg-gray-50"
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
