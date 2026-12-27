import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  tutorClient,
  type TutorMessageItem,
  type TutorModelsResponse,
  type TutorSessionSummary,
} from '../api/tutorClient';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { useAuth } from '../context/AuthContext';
import { EXPLANATION_STYLES, type ExplanationStyle } from '../types/auth';

const SUGGESTED_TOPICS = [
  'Arrays & Memory Fundamentals',
  'Two Pointers & Sliding Window',
  'Linked Lists',
  'Stacks & Queues',
  'Binary Trees & BST',
  'Graphs, BFS & DFS',
  'Dynamic Programming',
];

export function TutorPage() {
  const { preferences, updatePreferences } = useAuth();

  const [modelsInfo, setModelsInfo] = useState<TutorModelsResponse | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [sessions, setSessions] = useState<TutorSessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>(undefined);
  const [topicTitle, setTopicTitle] = useState<string>(SUGGESTED_TOPICS[0]);
  const [messages, setMessages] = useState<TutorMessageItem[]>([]);
  const [totalTokens, setTotalTokens] = useState<number>(0);

  const [input, setInput] = useState('');
  const [includeResearch, setIncludeResearch] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showPersona, setShowPersona] = useState(false);
  const [personaMd, setPersonaMd] = useState<string>('');
  const [feedbackSent, setFeedbackSent] = useState<Record<number, boolean>>({});

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const loadInitialData = useCallback(async () => {
    const [modelsRes, sessionsRes, personaRes] = await Promise.allSettled([
      tutorClient.getModels(),
      tutorClient.getSessions(),
      tutorClient.getPersona(),
    ]);

    if (modelsRes.status === 'fulfilled') {
      setModelsInfo(modelsRes.value);
      setSelectedModel(modelsRes.value.activeModel ?? '');
    }
    if (sessionsRes.status === 'fulfilled') {
      setSessions(sessionsRes.value.sessions);
    }
    if (personaRes.status === 'fulfilled') {
      setPersonaMd(personaRes.value.markdown);
    }
  }, []);

  useEffect(() => {
    void loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSelectSession(sessionId: string) {
    setError(null);
    try {
      const res = await tutorClient.getSession(sessionId);
      setActiveSessionId(res.session.id);
      setTopicTitle(res.session.topicTitle);
      setMessages(res.session.messages);
      setTotalTokens(res.session.totalTokensUsed);
      setFeedbackSent({});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load session.');
    }
  }

  function handleNewSession() {
    setActiveSessionId(undefined);
    setMessages([]);
    setTotalTokens(0);
    setFeedbackSent({});
    setError(null);
  }

  async function handleStrategyChange(style: ExplanationStyle) {
    try {
      await updatePreferences({ preferredExplanationStyle: style });
      const personaRes = await tutorClient.getPersona();
      setPersonaMd(personaRes.markdown);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update teaching style.');
    }
  }

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || streaming) return;

    setError(null);
    setInput('');
    setStreaming(true);

    const userMsg: TutorMessageItem = {
      role: 'user',
      content: trimmed,
      tokenCount: Math.ceil(trimmed.length / 4),
      createdAt: new Date().toISOString(),
    };

    const assistantPlaceholder: TutorMessageItem = {
      role: 'assistant',
      content: '',
      sources: [],
      tokenCount: 0,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await tutorClient.streamChat({
        sessionId: activeSessionId,
        topicTitle,
        message: trimmed,
        model: selectedModel || undefined,
        includeResearch,
        signal: controller.signal,
        onMeta: (meta) => {
          setActiveSessionId(meta.sessionId);
          setMessages((prev) => {
            const copy = [...prev];
            const last = copy[copy.length - 1];
            if (last && last.role === 'assistant') {
              copy[copy.length - 1] = {
                ...last,
                strategyUsed: meta.strategyUsed,
                sources: meta.sources,
              };
            }
            return copy;
          });
        },
        onToken: (delta) => {
          setMessages((prev) => {
            const copy = [...prev];
            const last = copy[copy.length - 1];
            if (last && last.role === 'assistant') {
              copy[copy.length - 1] = {
                ...last,
                content: last.content + delta,
              };
            }
            return copy;
          });
        },
        onDone: (donePayload) => {
          setActiveSessionId(donePayload.sessionId);
          setTotalTokens(donePayload.totalTokensUsed);
        },
      });

      const [sessionsRes, personaRes] = await Promise.allSettled([
        tutorClient.getSessions(),
        tutorClient.getPersona(),
      ]);
      if (sessionsRes.status === 'fulfilled') setSessions(sessionsRes.value.sessions);
      if (personaRes.status === 'fulfilled') setPersonaMd(personaRes.value.markdown);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError(err instanceof Error ? err.message : 'Tutor request failed.');
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }
  }

  async function handleFeedback(
    idx: number,
    strategy: ExplanationStyle | undefined,
    helpful: boolean,
  ) {
    if (!strategy || strategy === 'adaptive') return;
    try {
      await tutorClient.sendFeedback(strategy, helpful);
      setFeedbackSent((prev) => ({ ...prev, [idx]: true }));
      const personaRes = await tutorClient.getPersona();
      setPersonaMd(personaRes.markdown);
    } catch {
      // Non-blocking feedback
    }
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
      {/* Left Sidebar: Topic, Model, Strategy, Sessions */}
      <aside className="glass-surface flex w-full shrink-0 flex-col gap-5 rounded-2xl p-5 lg:w-72">
        <div className="flex items-center justify-between">
          <h1 className="text-sm font-semibold text-white">AI DSA Tutor</h1>
          <button
            type="button"
            onClick={handleNewSession}
            className="rounded-lg bg-indigo-500/20 px-2.5 py-1 text-xs font-medium text-indigo-200 ring-1 ring-indigo-400/30 hover:bg-indigo-500/30"
          >
            + New
          </button>
        </div>

        {/* Topic Selector */}
        <div>
          <label htmlFor="tutor-topic" className="block text-[11px] font-medium text-slate-400">
            Active DSA Topic
          </label>
          <select
            id="tutor-topic"
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
            disabled={Boolean(activeSessionId)}
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-xs text-slate-100 outline-none focus:border-indigo-400/60 disabled:opacity-60"
          >
            {SUGGESTED_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Local Model Selector */}
        <div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-slate-400">LM Studio Model</span>
            <span
              className={
                modelsInfo?.status === 'connected' ? 'text-emerald-300' : 'text-rose-300'
              }
            >
              {modelsInfo?.status === 'connected' ? 'Local Ready' : 'Offline'}
            </span>
          </div>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 font-mono text-[11px] text-slate-200 outline-none"
          >
            {modelsInfo?.loadedModels.length ? (
              modelsInfo.loadedModels.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))
            ) : (
              <option value="">No local model loaded</option>
            )}
          </select>
        </div>

        {/* Teaching Strategy */}
        <div>
          <label htmlFor="tutor-strategy" className="block text-[11px] font-medium text-slate-400">
            Teaching Strategy
          </label>
          <select
            id="tutor-strategy"
            value={preferences?.preferredExplanationStyle ?? 'adaptive'}
            onChange={(e) => void handleStrategyChange(e.target.value as ExplanationStyle)}
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-xs capitalize text-slate-100 outline-none"
          >
            {EXPLANATION_STYLES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Previous Sessions */}
        <div className="border-t border-white/10 pt-4">
          <div className="text-[11px] font-medium text-slate-400">Recent Sessions</div>
          <div className="mt-2 max-h-56 space-y-1.5 overflow-y-auto">
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-500">No tutor sessions yet.</p>
            ) : (
              sessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => void handleSelectSession(s.id)}
                  className={`w-full rounded-xl px-3 py-2 text-left text-xs transition ${
                    activeSessionId === s.id
                      ? 'bg-indigo-500/20 text-white ring-1 ring-indigo-400/30'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="truncate font-medium">{s.topicTitle}</div>
                  <div className="text-[10px] text-slate-500">
                    {s.activeStrategy} · {s.totalTokensUsed} tok
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* Main Chat Panel */}
      <main className="glass-surface-elevated flex min-h-[75vh] flex-1 flex-col rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div>
            <div className="text-sm font-semibold text-white">{topicTitle}</div>
            <div className="text-[11px] text-slate-400">
              {preferences?.knowledgeLevel ?? 'Student'} ·{' '}
              <span className="font-mono text-cyan-200">
                {preferences?.preferredLanguage ?? 'Python'}
              </span>{' '}
              · Session tokens: <span className="font-mono">{totalTokens}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPersona((v) => !v)}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            {showPersona ? 'Hide Persona Memory' : 'View Persona (persona.md)'}
          </button>
        </div>

        {error && (
          <div className="mx-5 mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-white/15 bg-slate-950/40 p-6 text-center">
              <p className="text-sm font-medium text-slate-200">
                Ask your personal DSA tutor anything about {topicTitle}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                Responses use your local LM Studio model, adapt to your persona, and refuse
                non-DSA topics.
              </p>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={`${idx}-${m.createdAt}`}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-3xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'whitespace-pre-wrap bg-indigo-500/25 text-white ring-1 ring-indigo-400/30'
                      : 'border border-white/10 bg-slate-950/70 text-slate-200'
                  }`}
                >
                  {m.role === 'assistant' ? (
                    m.content ? (
                      <MarkdownRenderer content={m.content} />
                    ) : streaming && idx === messages.length - 1 ? (
                      <span className="text-slate-400">Thinking...</span>
                    ) : null
                  ) : (
                    m.content
                  )}
                </div>

                {m.role === 'assistant' && m.content && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    {m.strategyUsed && (
                      <span className="rounded-md bg-white/5 px-2 py-0.5 capitalize text-slate-400">
                        {m.strategyUsed}
                      </span>
                    )}
                    {m.sources && m.sources.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {m.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-md border border-cyan-400/20 bg-cyan-500/10 px-2 py-0.5 text-cyan-200 hover:bg-cyan-500/20"
                          >
                            {src.title.slice(0, 36)}
                          </a>
                        ))}
                      </div>
                    )}
                    {m.strategyUsed && m.strategyUsed !== 'adaptive' && !feedbackSent[idx] && (
                      <span className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleFeedback(idx, m.strategyUsed, true)}
                          className="hover:text-emerald-300"
                        >
                          Helpful
                        </button>
                        <span>·</span>
                        <button
                          type="button"
                          onClick={() => void handleFeedback(idx, m.strategyUsed, false)}
                          className="hover:text-rose-300"
                        >
                          Try another style
                        </button>
                      </span>
                    )}
                    {feedbackSent[idx] && (
                      <span className="text-emerald-400">Preference recorded</span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={(e) => void handleSend(e)} className="border-t border-white/10 p-4">
          <div className="mb-2.5 flex items-center justify-between text-xs text-slate-400">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={includeResearch}
                onChange={(e) => setIncludeResearch(e.target.checked)}
                className="rounded border-white/20 bg-slate-900 text-indigo-500"
              />
              <span>Include SearXNG web research (for external references)</span>
            </label>
          </div>

          <div className="flex gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask about ${topicTitle} in ${preferences?.preferredLanguage ?? 'Python'}...`}
              className="flex-1 rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-400/60"
            />
            {streaming ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="rounded-xl bg-rose-500/80 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-xl bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-400 disabled:opacity-50"
              >
                Send
              </button>
            )}
          </div>
        </form>
      </main>

      {/* Optional Persona Markdown Drawer */}
      {showPersona && (
        <aside className="glass-surface w-full shrink-0 rounded-2xl p-5 lg:w-80">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-mono text-xs font-semibold text-indigo-200">persona.md</h2>
            <button
              type="button"
              onClick={() => setShowPersona(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <pre className="mt-3 max-h-[68vh] overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-300">
            {personaMd || 'Persona file not initialized yet.'}
          </pre>
        </aside>
      )}
    </div>
  );
}
