import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import {
  PanelRightIcon,
  PlusIcon,
  SearchIcon,
  SparklesIcon,
  TrashIcon,
} from '../components/ui/Icons';
import { StatusBadge } from '../components/ui/Primitives';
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
  const [sessionSearch, setSessionSearch] = useState('');
  const [activeSessionId, setActiveSessionId] = useState<string | undefined>(undefined);
  const [topicTitle, setTopicTitle] = useState<string>(SUGGESTED_TOPICS[0]);
  const [messages, setMessages] = useState<TutorMessageItem[]>([]);
  const [totalTokens, setTotalTokens] = useState<number>(0);

  const [input, setInput] = useState('');
  const [includeResearch, setIncludeResearch] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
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

  const filteredSessions = useMemo(() => {
    const q = sessionSearch.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.topicTitle.toLowerCase().includes(q) ||
        s.activeStrategy.toLowerCase().includes(q),
    );
  }, [sessions, sessionSearch]);

  const sessionSources = useMemo(() => {
    const seen = new Set<string>();
    const list = [];
    for (const msg of messages) {
      for (const src of msg.sources ?? []) {
        if (!seen.has(src.url)) {
          seen.add(src.url);
          list.push(src);
        }
      }
    }
    return list;
  }, [messages]);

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
    <div className="mx-auto flex h-[calc(100vh-3rem)] max-w-[1600px] flex-col gap-4 px-4 py-4 sm:px-6 lg:h-screen lg:flex-row lg:px-6">
      {/* Mobile Sidebar Controls */}
      <div className="flex items-center justify-between gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-none border border-[#262626] bg-[#141414] px-3 py-1.5 text-xs font-semibold text-[#E4E4E7]"
        >
          <span>{mobileSidebarOpen ? 'Close Sidebar' : 'Sessions & Settings'}</span>
        </button>
        <button
          type="button"
          onClick={handleNewSession}
          disabled={streaming}
          className="inline-flex items-center gap-1 rounded-none border border-[#7C3AED]/40 bg-[#7C3AED]/12 px-3 py-1.5 text-xs font-semibold text-[#A78BFA]"
        >
          <PlusIcon className="h-3.5 w-3.5" />
          <span>New Chat</span>
        </button>
      </div>

      {/* LEFT SIDEBAR: Sessions & Configuration */}
      <aside
        className={`card flex w-full shrink-0 flex-col gap-4 overflow-y-auto p-4 lg:flex lg:w-64 xl:w-72 ${
          mobileSidebarOpen ? 'block' : 'hidden'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SparklesIcon className="h-4 w-4 text-[#7C3AED]" />
            <h1 className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
              AI Tutor
            </h1>
          </div>
          <button
            type="button"
            onClick={handleNewSession}
            disabled={streaming}
            className="inline-flex items-center gap-1 rounded-none border border-[#7C3AED]/40 bg-[#7C3AED]/12 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#A78BFA] transition hover:bg-[#7C3AED]/20 disabled:opacity-50"
          >
            <PlusIcon className="h-3 w-3" />
            <span>New</span>
          </button>
        </div>

        <div className="space-y-3 border-t border-[#1E1E1E] pt-3">
          <div>
            <label htmlFor="tutor-topic" className="block font-mono text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
              Active DSA Topic
            </label>
            <select
              id="tutor-topic"
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              disabled={Boolean(activeSessionId)}
              className="mt-1 w-full rounded-none border border-[#262626] bg-[#0B0B0B] px-2.5 py-1.5 text-xs text-white disabled:opacity-60"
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
              <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
                LM Studio Model
              </span>
              <StatusBadge tone={modelsInfo?.status === 'connected' ? 'emerald' : 'rose'}>
                {modelsInfo?.status === 'connected' ? 'Ready' : 'Offline'}
              </StatusBadge>
            </div>
            <select
              aria-label="LM Studio model"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="mt-1 w-full rounded-none border border-[#262626] bg-[#0B0B0B] px-2.5 py-1.5 font-mono text-[11px] text-white"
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
            <label htmlFor="tutor-strategy" className="block font-mono text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
              Teaching Strategy
            </label>
            <select
              id="tutor-strategy"
              value={preferences?.preferredExplanationStyle ?? 'adaptive'}
              onChange={(e) => void handleStrategyChange(e.target.value as ExplanationStyle)}
              className="mt-1 w-full rounded-none border border-[#262626] bg-[#0B0B0B] px-2.5 py-1.5 text-xs capitalize text-white"
            >
              {EXPLANATION_STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col border-t border-[#1E1E1E] pt-3">
          <div className="flex items-center justify-between font-mono">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
              Recent Sessions
            </span>
            <span className="text-[10px] text-[#71717A]">{sessions.length}</span>
          </div>

          <div className="relative mt-2">
            <SearchIcon className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#71717A]" />
            <input
              type="text"
              aria-label="Search conversations"
              value={sessionSearch}
              onChange={(e) => setSessionSearch(e.target.value)}
              placeholder="Filter sessions..."
              className="w-full rounded-none border border-[#262626] bg-[#0B0B0B] py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-[#52525B]"
            />
          </div>

          <div className="mt-2 flex-1 space-y-1 overflow-y-auto">
            {filteredSessions.length === 0 ? (
              <p className="py-3 text-center text-xs text-[#71717A]">No matching sessions.</p>
            ) : (
              filteredSessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => void handleSelectSession(s.id)}
                  className={`w-full rounded-none px-2.5 py-2 text-left text-xs transition ${
                    activeSessionId === s.id
                      ? 'border-l-2 border-[#7C3AED] bg-[#7C3AED]/12 font-semibold text-[#A78BFA]'
                      : 'text-[#A1A1AA] hover:bg-[#161616] hover:text-white'
                  }`}
                >
                  <div className="truncate font-medium">{s.topicTitle}</div>
                  <div className="mt-0.5 flex items-center justify-between text-[10px] text-[#71717A]">
                    <span className="capitalize">{s.activeStrategy}</span>
                    <span className="font-mono">{s.totalTokensUsed} tok</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* CENTER: Main Chat Workspace */}
      <main className="stack flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E1E1E] bg-[#111111] px-5 py-3">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-white">{topicTitle}</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-[#71717A]">
              <span>{preferences?.knowledgeLevel ?? 'Student'}</span>
              <span>·</span>
              <span className="font-semibold text-[#A78BFA]">
                {preferences?.preferredLanguage ?? 'Python'}
              </span>
              <span>·</span>
              <span>{totalTokens} tokens</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => void handleClearSession()}
                disabled={streaming}
                aria-label="Clear conversation"
                className="inline-flex items-center gap-1 rounded-none border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-50"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setRightPanelOpen((v) => !v)}
              aria-label="Toggle context panel"
              aria-expanded={rightPanelOpen}
              className="inline-flex items-center gap-1.5 rounded-none border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-xs font-medium text-[#E4E4E7] hover:border-[#7C3AED]/50"
            >
              <PanelRightIcon className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span className="hidden sm:inline">Context</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-3 flex items-center justify-between gap-3 rounded-none border border-rose-500/40 bg-rose-950/30 px-3.5 py-2 text-xs font-medium text-rose-300">
            <span>{error}</span>
            {!streaming && messages.some((m) => m.role === 'user') && (
              <button
                type="button"
                onClick={handleRegenerateOrRetry}
                className="shrink-0 rounded-none border border-rose-500/40 bg-[#141414] px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-950/50"
              >
                Retry
              </button>
            )}
          </div>
        )}

        <Conversation isStreaming={streaming} scrollKey={scrollKey}>
          {messages.length === 0 ? (
            <div className="mx-auto my-8 max-w-xl rounded-none border border-dashed border-[#262626] bg-[#0D0D0D] p-6 text-center">
              <p className="text-sm font-semibold text-white">
                Ask Algorythm about {topicTitle}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                Runs locally on LM Studio, adapts to your{' '}
                <span className="font-mono font-semibold text-[#A78BFA]">
                  {preferences?.preferredLanguage ?? 'Python'}
                </span>{' '}
                profile, and optionally verifies references with SearXNG.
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
                    className={`w-full max-w-3xl rounded-none px-4 py-3 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'ml-auto w-fit whitespace-pre-wrap bg-[#7C3AED] font-medium text-white'
                        : 'border border-[#222222] bg-[#141414] text-[#E4E4E7]'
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

                  {m.role === 'assistant' &&
                    (m.content || m.status === 'failed' || m.status === 'cancelled') && (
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
          selectedLanguage={preferences?.preferredLanguage ?? 'Python'}
          selectedModel={selectedModel || modelsInfo?.activeModel || undefined}
          placeholder={`Ask about ${topicTitle} in ${preferences?.preferredLanguage ?? 'Python'}...`}
        />
      </main>

      {/* RIGHT SIDEBAR: Collapsible Context & Persona Panel */}
      {rightPanelOpen && (
        <aside className="card hidden w-72 shrink-0 flex-col gap-4 overflow-y-auto p-4 xl:flex">
          <div className="border-b border-[#1E1E1E] pb-3">
            <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
              Session Context
            </h2>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-[#71717A]">Topic</dt>
                <dd className="max-w-[150px] truncate font-medium text-white">{topicTitle}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#71717A]">Language</dt>
                <dd className="font-mono font-semibold text-[#A78BFA]">
                  {preferences?.preferredLanguage ?? 'Python'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#71717A]">Level</dt>
                <dd className="font-medium text-white">
                  {preferences?.knowledgeLevel ?? 'Beginner'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#71717A]">Context Limit</dt>
                <dd className="font-mono text-[#A1A1AA]">
                  {modelsInfo?.contextWindow ?? 4096} tok
                </dd>
              </div>
            </dl>
          </div>

          {sessionSources.length > 0 && (
            <div className="border-b border-[#1E1E1E] pb-3">
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                Session References ({sessionSources.length})
              </h3>
              <ul className="mt-2 space-y-1.5">
                {sessionSources.map((src, i) => (
                  <li key={src.url} className="truncate text-xs">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#A78BFA] hover:underline"
                    >
                      [{i + 1}] {src.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="min-h-0 flex-1">
            <h3 className="font-mono text-[11px] font-semibold text-[#A78BFA]">persona.md</h3>
            <pre className="mt-2 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-none border border-[#1E1E1E] bg-[#0B0B0B] p-2.5 font-mono text-[11px] leading-relaxed text-[#A1A1AA]">
              {personaMd || 'Persona file not initialized yet.'}
            </pre>
          </div>
        </aside>
      )}
    </div>
  );
}
