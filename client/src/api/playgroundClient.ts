import { getStoredToken } from './authClient';
import type { ProgrammingLanguage } from '../types/auth';

export type AlgorithmKey =
  | 'traversal'
  | 'linear_search'
  | 'binary_search'
  | 'insertion'
  | 'deletion'
  | 'reverse'
  | 'min_max'
  | 'two_pointers'
  | 'sliding_window'
  | 'prefix_sums'
  | 'kadane'
  | 'merge_sort'
  | 'quick_sort'
  | 'bubble_sort'
  | 'insertion_sort'
  | 'selection_sort'
  | 'string_palindrome'
  | 'string_reverse'
  | 'string_sliding_window'
  | 'string_kmp_prefix'
  | 'sll_traversal'
  | 'sll_insert_head'
  | 'sll_reverse'
  | 'sll_fast_slow'
  | 'dll_bidirectional'
  | 'dll_insert_delete'
  | 'dll_lru_move_to_front'
  | 'cll_traversal'
  | 'cll_insert_tail'
  | 'cll_josephus'
  | 'stack_push_pop'
  | 'stack_valid_parens'
  | 'stack_monotonic_nge'
  | 'queue_enqueue_dequeue'
  | 'queue_two_stacks'
  | 'queue_bfs_levels';

export interface PlaygroundTemplate {
  algorithm: AlgorithmKey;
  title: string;
  defaultArray: number[];
  defaultText?: string;
  defaultTarget?: number;
  defaultWindowSize?: number;
  defaultIndex?: number;
  defaultValue?: number;
}

export interface ExecutionStep {
  stepIndex: number;
  iteration: number;
  line: number;
  loopCondition: string;
  currentIndex: number | null;
  currentElement: number | string | null;
  pointers: Record<string, number>;
  variables: Record<string, string | number | boolean | null>;
  arrayState: Array<number | string>;
  changedIndices: number[];
  output: string[];
  explanation: string;
}

export interface ExecutionTrace {
  algorithm: AlgorithmKey | 'custom';
  title: string;
  inputSummary: string;
  initialArray: Array<number | string>;
  referenceCode: string;
  mermaidFlowchart: string;
  steps: ExecutionStep[];
  finalResult: string;
}

export interface DryRunResponse {
  ok: boolean;
  trace: ExecutionTrace;
  validation: { valid: boolean; errors: string[] };
  aiSummary: string | null;
}

async function fetchAuthJson<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  const data = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new Error(data?.error?.message || `HTTP ${res.status} ${res.statusText}`);
  }
  return data;
}

export const playgroundClient = {
  getTemplates(): Promise<{ ok: boolean; templates: PlaygroundTemplate[] }> {
    return fetchAuthJson('/api/playground/templates');
  },
  runDryRun(params: {
    algorithm?: AlgorithmKey;
    prompt?: string;
    language?: ProgrammingLanguage;
    array?: number[];
    target?: number;
    index?: number;
    value?: number;
    windowSize?: number;
    includeAiSummary?: boolean;
  }): Promise<DryRunResponse> {
    return fetchAuthJson('/api/playground/dry-run', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },
};
