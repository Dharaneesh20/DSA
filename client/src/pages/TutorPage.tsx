import { useCallback, useEffect, useRef, useState } from 'react';
import {
  tutorClient,
  type TutorMessageItem,
  type TutorModelsResponse,
  type TutorSessionSummary,
  type TutorStreamEvent,
} from '../api/tutorClient';
import { Conversation } from '../components/ai-elements/Conversation';
import { Loader } from '../components/ai-elements/Loader';
import { Message, MessageActions } from '../components/ai-elements/Message';
import { PromptInput, Suggestions } from '../components/ai-elements/PromptInput';
import { Reasoning } from '../components/ai-elements/Reasoning';
import { Response } from '../components/ai-elements/Response';
import { Sources } from '../components/ai-elements/Sources';
import { ToolPanel } from '../components/ai-elements/Tool';
import { useAuth } from '../context/AuthContext';
import { EXPLANATION_STYLES, type ExplanationStyle } from '../types/auth';

const SUGGESTED_TOPICS = [
  'Arrays & Memory Fundamentals',
  'Strings & Text Algorithms',
  'Singly Linked Lists',
  'Doubly Linked Lists',
  'Circular Linked Lists',
  'Two Pointers & Sliding Window',
  'Dynamic Programming',
];

const STARTER_SUGGESTIONS = [
  'Explain how contiguous memory makes indexing O(1).',
  'Walk through reversing a singly linked list step by step.',
  'How do two pointers solve the palindrome problem?',
  'Compare time and space complexity of array vs linked list.',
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

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showPersona, setShowPersona] = useState(false);
  const [personaMd, setPersonaMd] = useState<string>('');
  const [feedbackSent, setFeedbackSent] = useState<Record<number, boolean>>({});

  const abortRef = useRef<AbortController | null>(null);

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

  async function handleSelectSession(sessionId: string) {
    if (streaming) return;
    setError(null);
    setMobileSidebarOpen(false);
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
    if (streaming) return;
    setActiveSessionId(undefined);
    setMessages([]);
    setTotalTokens(0);
    setFeedbackSent({});
    setError(null);
    setMobileSidebarOpen(false);
  }

  async function handleClearSession() {
    if (streaming) return;
    if (!activeSessionId) {
      handleNewSession();
      return;
    }
    try {
      await tutorClient.deleteSession(activeSessionId);
      setSessions((prev) => prev.filter((s) => s.id !== activeSessionId));
      handleNewSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to clear conversation.');
    }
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

  function applyStreamEvent(event: TutorStreamEvent) {
    setMessages((prev) => {
      const copy = [...prev];
      const lastIdx = copy.length - 1;
      const last = copy[lastIdx];
      if (!last || last.role !== 'assistant') return prev;

      switch (event.type) {
        case 'meta':
          setActiveSessionId(event.sessionId);
          copy[lastIdx] = {
            ...last,
            messageId: event.messageId,
            strategyUsed: event.strategyUsed,
            sources: event.sources.length > 0 ? event.sources : last.sources,
          };
          return copy;

        case 'thinking-summary':
          copy[lastIdx] = {
            ...last,
            reasoning: {
              summary: event.content,
              stages: last.reasoning?.stages ?? [],
            },
          };
          return copy;

        case 'stage-update': {
          const stages = [...(last.reasoning?.stages ?? [])];
          const existingIdx = stages.findIndex((s) => s.id === event.id);
          if (existingIdx >= 0) {
            stages[existingIdx] = { ...stages[existingIdx], status: event.status };
          } else {
            stages.push({ id: event.id, title: event.title, status: event.status });
          }
          copy[lastIdx] = {
            ...last,
            reasoning: {
              summary: last.reasoning?.summary ?? '',
              stages,
            },
          };
          return copy;
        }

        case 'tool-start': {
          const toolEvents = [...(last.toolEvents ?? [])];
          const detail =
            event.input && typeof event.input === 'object' && 'query' in event.input
              ? `Searching: ${String((event.input as { query: string }).query)}`
              : event.input && typeof event.input === 'object' && 'domain' in event.input
                ? `Opening ${String((event.input as { domain: string }).domain)}`
                : undefined;
          toolEvents.push({
            toolCallId: event.toolCallId,
            toolName: event.toolName,
            status: 'running',
            detail,
          });
          copy[lastIdx] = { ...last, toolEvents };
          return copy;
        }

        case 'tool-result': {
          const toolEvents = (last.toolEvents ?? []).map((ev) =>
            ev.toolCallId === event.toolCallId
              ? { ...ev, status: event.status, detail: event.detail ?? ev.detail }
              : ev,
          );
          copy[lastIdx] = { ...last, toolEvents };
          return copy;
        }

        case 'source': {
          const existing = last.sources ?? [];
          if (existing.some((s) => s.url === event.source.url)) return prev;
          copy[lastIdx] = { ...last, sources: [...existing, event.source] };
          return copy;
        }

        case 'answer-delta':
          copy[lastIdx] = {
            ...last,
            content: last.content + event.text,
          };
          return copy;

        case 'complete':
          setActiveSessionId(event.sessionId);
          setTotalTokens(event.totalTokensUsed);
          copy[lastIdx] = {
            ...last,
            status: event.status,
          };
          return copy;

        default:
          return prev;
      }
    });
  }

  async function runTutorTurn(promptText: string, regenerate = false) {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;

    setError(null);
    setStreaming(true);

    const assistantPlaceholder: TutorMessageItem = {
      role: 'assistant',
      content: '',
      reasoning: {
        summary: 'Starting tutor pipeline...',
        stages: [],
      },
      toolEvents: [],
      sources: [],
      status: 'streaming',
      tokenCount: 0,
      createdAt: new Date().toISOString(),
    };

    if (regenerate) {
      setMessages((prev) => {
        const withoutLastAssistant =
          prev.length > 0 && prev[prev.length - 1].role === 'assistant'
            ? prev.slice(0, -1)
            : prev;
        return [...withoutLastAssistant, assistantPlaceholder];
      });
    } else {
      const userMsg: TutorMessageItem = {
        role: 'user',
        content: trimmed,
        tokenCount: Math.ceil(trimmed.length / 4),
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    }

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await tutorClient.streamChat({
        sessionId: activeSessionId,
        topicTitle,
        message: trimmed,
        model: selectedModel || undefined,
        includeResearch,
        regenerate,
        signal: controller.signal,
        onEvent: applyStreamEvent,
      });

      const [sessionsRes, personaRes] = await Promise.allSettled([
        tutorClient.getSessions(),
        tutorClient.getPersona(),
      ]);
      if (sessionsRes.status === 'fulfilled') setSessions(sessionsRes.value.sessions);
      if (personaRes.status === 'fulfilled') setPersonaMd(personaRes.value.markdown);
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      if (isAbort) {
        setMessages((prev) => {
          const copy = [...prev];
          const last = copy[copy.length - 1];
          if (last && last.role === 'assistant') {
            copy[copy.length - 1] = { ...last, status: 'cancelled' };
          }
          return copy;
        });
      } else {
        const errMsg = err instanceof Error ? err.message : 'Tutor request failed.';
        setError(errMsg);
        setMessages((prev) => {
          const copy = [...prev];
          const last = copy[copy.length - 1];
          if (last && last.role === 'assistant') {
            copy[copy.length - 1] = { ...last, status: 'failed' };
          }
          return copy;
        });
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }
  }

  function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;
    setInput('');
    void runTutorTurn(trimmed, false);
  }

  function handleRegenerateOrRetry() {
    if (streaming) return;
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;
    void runTutorTurn(lastUserMsg.content, true);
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

  const lastMessage = messages[messages.length - 1];
  const scrollKey = `${messages.length}-${lastMessage?.content.length ?? 0}-${lastMessage?.reasoning?.stages.filter((s) => s.status === 'completed').length ?? 0}`;

  return (
    <div className="mx-auto flex h-[calc(100vh-5.5rem)] max-w-7xl flex-col gap-5 px-4 py-5 sm:px-6 lg:flex-row lg:px-8">
      {/* Mobile Sidebar Toggle */}
      <div className="flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen((v) => !v)}
          className="rounded-xl border border-[#E0E0E0] bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 shadow-[var(--elevation-1)]"
        >
          {mobileSidebarOpen ? 'Close Tutor Controls' : 'Tutor Controls & Sessions'}
        </button>
        <button
          type="button"
          onClick={handleNewSession}
          disabled={streaming}
          className="rounded-xl border border-[#C7D2FE] bg-[#EEF2FF] px-3 py-2 text-xs font-semibold text-[#4338CA]"
        >
          + New Chat
        </button>
      </div>

      {/* LEFT SIDEBAR */}
      <aside
        className={`card flex w-full shrink-0 flex-col gap-4 overflow-y-auto p-5 lg:flex lg:w-72 ${
          mobileSidebarOpen ? 'block' : 'hidden'
        }`}
      >
        <div className="flex items-center justify-between">
          <h1 className="text-sm font-bold text-gray-900">AI DSA Tutor</h1>
          <button
            type="button"
            onClick={handleNewSession}
            disabled={streaming}
            className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-1 text-xs font-semibold text-[#4338CA] hover:bg-indigo-100 disabled:opacity-50"
          >
            + New
          </button>
        </div>

        <div>
          <label htmlFor="tutor-topic" className="block text-[11px] font-semibold text-gray-700">
            Active DSA Topic
          </label>
          <select
            id="tutor-topic"
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
            disabled={Boolean(activeSessionId)}
            className="mt-1.5 w-full rounded-xl border border-[#E0E0E0] bg-white px-3 py-2 text-xs text-gray-900 disabled:opacity-60"
          >
            {SUGGESTED_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-gray-700">LM Studio Model</span>
            <span
              className={`font-semibold ${
                modelsInfo?.status === 'connected' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {modelsInfo?.status === 'connected' ? 'Local Ready' : 'Offline'}
            </span>
          </div>
          <select
            aria-label="LM Studio model"
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E0E0E0] bg-white px-3 py-2 font-mono text-[11px] text-gray-900"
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

        <div>
          <label htmlFor="tutor-strategy" className="block text-[11px] font-semibold text-gray-700">
            Teaching Strategy
          </label>
          <select
            id="tutor-strategy"
            value={preferences?.preferredExplanationStyle ?? 'adaptive'}
            onChange={(e) => void handleStrategyChange(e.target.value as ExplanationStyle)}
            className="mt-1.5 w-full rounded-xl border border-[#E0E0E0] bg-white px-3 py-2 text-xs capitalize text-gray-900"
          >
            {EXPLANATION_STYLES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 border-t border-[#E0E0E0] pt-4">
          <div className="text-[11px] font-semibold text-gray-700">Recent Sessions</div>
          <div className="mt-2 max-h-60 space-y-1.5 overflow-y-auto">
            {sessions.length === 0 ? (
              <p className="text-xs text-gray-500">No tutor sessions yet.</p>
            ) : (
              sessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => void handleSelectSession(s.id)}
                  className={`w-full rounded-xl px-3 py-2 text-left text-xs transition ${
                    activeSessionId === s.id
                      ? 'bg-[#EEF2FF] font-semibold text-[#4338CA] ring-1 ring-[#C7D2FE]'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <div className="truncate font-semibold">{s.topicTitle}</div>
                  <div className="text-[10px] text-gray-500">
                    {s.activeStrategy} · {s.totalTokensUsed} tok
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* MAIN CHAT */}
      <main className="stack flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E0E0E0] bg-white px-5 py-3.5">
          <div>
            <div className="text-sm font-bold text-gray-900">{topicTitle}</div>
            <div className="text-[11px] text-gray-600">
              {preferences?.knowledgeLevel ?? 'Student'} ·{' '}
              <span className="font-mono font-semibold text-[#1D4ED8]">
                {preferences?.preferredLanguage ?? 'Python'}
              </span>{' '}
              · Session tokens: <span className="font-mono">{totalTokens}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => void handleClearSession()}
                disabled={streaming}
                className="rounded-lg border border-[#E0E0E0] bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowPersona((v) => !v)}
              className="rounded-lg border border-[#E0E0E0] bg-[#F5F5F5] px-3 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-200"
            >
              {showPersona ? 'Hide Persona' : 'View Persona (persona.md)'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-3 flex items-center justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
            <span>{error}</span>
            {!streaming && messages.some((m) => m.role === 'user') && (
              <button
                type="button"
                onClick={handleRegenerateOrRetry}
                className="shrink-0 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                Retry
              </button>
            )}
          </div>
        )}

        <Conversation isStreaming={streaming} scrollKey={scrollKey}>
          {messages.length === 0 ? (
            <div className="mx-auto my-8 max-w-xl rounded-2xl border border-dashed border-[#E0E0E0] bg-[#F5F5F5] p-6 text-center">
              <p className="text-sm font-bold text-gray-900">
                Ask your personal DSA tutor anything about {topicTitle}
              </p>
              <p className="mt-1.5 text-xs text-gray-600">
                Responses run locally on LM Studio, adapt to your{' '}
                {preferences?.preferredLanguage ?? 'Python'} profile, and optionally research
                external references with SearXNG.
              </p>
              <Suggestions
                items={STARTER_SUGGESTIONS}
                onSelect={(prompt) => void runTutorTurn(prompt, false)}
              />
            </div>
          ) : (
            messages.map((m, idx) => {
              const isLastAssistant = idx === messages.length - 1 && m.role === 'assistant';
              const isMsgStreaming = isLastAssistant && streaming;

              return (
                <Message key={m.messageId ?? `${idx}-${m.createdAt}`} role={m.role}>
                  <div
                    className={`w-full max-w-3xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'ml-auto w-fit whitespace-pre-wrap bg-[#4F46E5] font-medium text-white shadow-[3px_3px_0_#C7D2FE]'
                        : 'border border-[#E0E0E0] bg-[#F5F5F5] text-gray-900 shadow-[3px_3px_0_#E0E0E0]'
                    }`}
                  >
                    {m.role === 'assistant' ? (
                      <>
                        {m.reasoning && (
                          <Reasoning
                            reasoning={m.reasoning}
                            isStreaming={isMsgStreaming}
                            defaultOpen={isMsgStreaming}
                          />
                        )}

                        {m.toolEvents && m.toolEvents.length > 0 && (
                          <ToolPanel toolEvents={m.toolEvents} />
                        )}

                        {m.content ? (
                          <Response content={m.content} sources={m.sources} />
                        ) : isMsgStreaming ? (
                          <div className="py-1">
                            <Loader label="Generating answer..." />
                          </div>
                        ) : null}

                        {m.sources && m.sources.length > 0 && <Sources sources={m.sources} />}
                      </>
                    ) : (
                      m.content
                    )}
                  </div>

                  {m.role === 'assistant' && (m.content || m.status === 'failed' || m.status === 'cancelled') && (
                    <MessageActions
                      content={m.content}
                      strategyUsed={m.strategyUsed}
                      isLastAssistant={isLastAssistant}
                      isStreaming={streaming}
                      status={m.status}
                      feedbackSent={Boolean(feedbackSent[idx])}
                      onRegenerate={handleRegenerateOrRetry}
                      onRetry={handleRegenerateOrRetry}
                      onFeedback={(helpful) => void handleFeedback(idx, m.strategyUsed, helpful)}
                    />
                  )}
                </Message>
              );
            })
          )}
        </Conversation>

        <PromptInput
          value={input}
          onChange={setInput}
          onSubmit={handleSend}
          onStop={() => abortRef.current?.abort()}
          isStreaming={streaming}
          includeResearch={includeResearch}
          onToggleResearch={setIncludeResearch}
          placeholder={`Ask about ${topicTitle} in ${preferences?.preferredLanguage ?? 'Python'}...`}
        />
      </main>

      {showPersona && (
        <aside className="card w-full shrink-0 overflow-y-auto p-5 lg:w-80">
          <div className="flex items-center justify-between border-b border-[#E0E0E0] pb-3">
            <h2 className="font-mono text-xs font-bold text-[#4338CA]">persona.md</h2>
            <button
              type="button"
              onClick={() => setShowPersona(false)}
              className="text-xs font-semibold text-gray-600 hover:text-gray-900"
            >
              Close
            </button>
          </div>
          <pre className="mt-3 whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-gray-800">
            {personaMd || 'Persona file not initialized yet.'}
          </pre>
        </aside>
      )}
    </div>
  );
}
