import { AppError } from '../middleware/errorHandler.js';
import {
  generateExecutionTrace,
  validateExecutionTrace,
  type AlgorithmKey,
  type ExecutionTrace,
} from './dryRunEngine.js';
import { createChatCompletion } from './lmStudioService.js';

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

export const PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  { algorithm: 'traversal', title: 'Array Traversal', defaultArray: [10, 20, 30, 40] },
  {
    algorithm: 'linear_search',
    title: 'Linear Search',
    defaultArray: [14, 7, 23, 9, 31],
    defaultTarget: 23,
  },
  {
    algorithm: 'binary_search',
    title: 'Binary Search',
    defaultArray: [4, 10, 18, 25, 33, 42],
    defaultTarget: 25,
  },
  {
    algorithm: 'insertion',
    title: 'Array Insertion',
    defaultArray: [10, 20, 30, 40],
    defaultIndex: 1,
    defaultValue: 99,
  },
  {
    algorithm: 'deletion',
    title: 'Array Deletion',
    defaultArray: [10, 20, 30, 40],
    defaultIndex: 1,
  },
  { algorithm: 'reverse', title: 'In-Place Array Reversal', defaultArray: [10, 20, 30, 40, 50] },
  { algorithm: 'min_max', title: 'Find Minimum & Maximum', defaultArray: [12, 4, 29, -3, 18] },
  {
    algorithm: 'two_pointers',
    title: 'Two Pointers (Deduplicate)',
    defaultArray: [1, 1, 2, 2, 3, 4, 4],
  },
  {
    algorithm: 'sliding_window',
    title: 'Sliding Window Max Sum',
    defaultArray: [2, 1, 5, 1, 3, 2],
    defaultWindowSize: 3,
  },
  { algorithm: 'prefix_sums', title: 'Prefix Sums', defaultArray: [3, 1, 4, 1, 5] },
  { algorithm: 'kadane', title: "Kadane's Max Subarray", defaultArray: [-2, 1, -3, 4, -1, 2, 1, -5, 4] },
  { algorithm: 'string_palindrome', title: 'String Palindrome Check', defaultArray: [], defaultText: 'racecar' },
  { algorithm: 'string_reverse', title: 'String Reversal', defaultArray: [], defaultText: 'hello' },
  { algorithm: 'string_sliding_window', title: 'Longest Unique Substring', defaultArray: [], defaultText: 'abcabcbb' },
  { algorithm: 'string_kmp_prefix', title: 'KMP Prefix Table (LPS)', defaultArray: [], defaultText: 'ababaca' },
  { algorithm: 'sll_traversal', title: 'Singly Linked List Traversal', defaultArray: [10, 20, 30, 40] },
  { algorithm: 'sll_insert_head', title: 'SLL Insert at Head', defaultArray: [10, 20, 30], defaultValue: 5 },
  { algorithm: 'sll_reverse', title: 'SLL In-Place Reversal', defaultArray: [1, 2, 3, 4] },
  { algorithm: 'sll_fast_slow', title: 'SLL Fast & Slow Pointers', defaultArray: [1, 2, 3, 4, 5] },
  { algorithm: 'dll_bidirectional', title: 'DLL Bidirectional Traversal', defaultArray: [10, 20, 30, 40] },
  { algorithm: 'dll_insert_delete', title: 'DLL O(1) Node Unlinking', defaultArray: [10, 20, 30, 40], defaultIndex: 1 },
  { algorithm: 'dll_lru_move_to_front', title: 'DLL LRU Move-to-Front', defaultArray: [10, 20, 30, 40] },
  { algorithm: 'cll_traversal', title: 'CLL Ring Traversal', defaultArray: [10, 20, 30, 40] },
  { algorithm: 'cll_insert_tail', title: 'CLL O(1) Tail Insertion', defaultArray: [10, 20, 30], defaultValue: 50 },
  { algorithm: 'cll_josephus', title: 'CLL Josephus Elimination', defaultArray: [1, 2, 3, 4, 5], defaultWindowSize: 2 },
];

export function resolveAlgorithmFromPrompt(prompt: string): {
  algorithm: AlgorithmKey;
  extractedArray?: number[];
  extractedTarget?: number;
} {
  const lower = prompt.toLowerCase();
  let algorithm: AlgorithmKey = 'traversal';

  if (/binary\s+search/.test(lower)) algorithm = 'binary_search';
  else if (/linear\s+search/.test(lower)) algorithm = 'linear_search';
  else if (/insert/.test(lower)) algorithm = 'insertion';
  else if (/delet|remove\s+at/.test(lower)) algorithm = 'deletion';
  else if (/revers/.test(lower)) algorithm = 'reverse';
  else if (/min|max/.test(lower) && !/subarray|window/.test(lower)) algorithm = 'min_max';
  else if (/two\s*pointer|dedup|duplicate/.test(lower)) algorithm = 'two_pointers';
  else if (/sliding\s*window|window/.test(lower)) algorithm = 'sliding_window';
  else if (/prefix/.test(lower)) algorithm = 'prefix_sums';
  else if (/kadane|max.*subarray/.test(lower)) algorithm = 'kadane';

  const arrayMatch = prompt.match(/\[([-\d,\s]+)\]/);
  const extractedArray = arrayMatch
    ? arrayMatch[1]
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n))
    : undefined;

  const targetMatch = prompt.match(/(?:target|for|find|search)\s*[=:]?\s*(-?\d+)/i);
  const extractedTarget = targetMatch ? Number(targetMatch[1]) : undefined;

  return {
    algorithm,
    extractedArray: extractedArray && extractedArray.length > 0 ? extractedArray : undefined,
    extractedTarget: Number.isFinite(extractedTarget) ? extractedTarget : undefined,
  };
}

export async function runDryRun(params: {
  algorithm?: AlgorithmKey;
  prompt?: string;
  array?: number[];
  text?: string;
  target?: number;
  index?: number;
  value?: number;
  windowSize?: number;
  includeAiSummary?: boolean;
}): Promise<{
  trace: ExecutionTrace;
  validation: { valid: boolean; errors: string[] };
  aiSummary: string | null;
}> {
  const fromPrompt = params.prompt ? resolveAlgorithmFromPrompt(params.prompt) : null;
  const algorithm = params.algorithm ?? fromPrompt?.algorithm ?? 'traversal';

  const template = PLAYGROUND_TEMPLATES.find((t) => t.algorithm === algorithm);
  const trace = generateExecutionTrace({
    algorithm,
    array: params.array ?? fromPrompt?.extractedArray ?? template?.defaultArray,
    text: params.text ?? template?.defaultText,
    target: params.target ?? fromPrompt?.extractedTarget ?? template?.defaultTarget,
    index: params.index ?? template?.defaultIndex,
    value: params.value ?? template?.defaultValue,
    windowSize: params.windowSize ?? template?.defaultWindowSize,
  });

  const validation = validateExecutionTrace(trace);
  if (!validation.valid) {
    throw new AppError(
      `Generated execution trace failed validation: ${validation.errors.join('; ')}`,
      500,
      'TRACE_VALIDATION_FAILED',
    );
  }

  let aiSummary: string | null = null;
  if (params.includeAiSummary) {
    try {
      const completion = await createChatCompletion({
        messages: [
          {
            role: 'system',
            content:
              'You are DSA Mentor. Given a validated algorithm execution trace, write a concise 2-3 sentence summary explaining the key insight and why the trace terminates with this result.',
          },
          {
            role: 'user',
            content: `Algorithm: ${trace.title}\nInput: ${trace.inputSummary}\nSteps: ${trace.steps.length}\nFinal Result: ${trace.finalResult}`,
          },
        ],
        maxTokens: 180,
        temperature: 0.3,
      });
      aiSummary = completion.content.trim() || null;
    } catch {
      // Never fail a validated dry run if local LM Studio is offline
      aiSummary = null;
    }
  }

  return { trace, validation, aiSummary };
}
