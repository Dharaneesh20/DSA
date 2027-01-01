import { z } from 'zod';
import type { ProgrammingLanguage } from '../constants/learning.js';
import { AppError } from '../middleware/errorHandler.js';
import { getReferenceCodeForLanguage } from './dryRunCodeTemplates.js';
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
  { algorithm: 'merge_sort', title: 'Merge Sort', defaultArray: [38, 27, 43, 3, 9, 82, 10] },
  { algorithm: 'quick_sort', title: 'Quick Sort', defaultArray: [10, 7, 8, 9, 1, 5] },
  { algorithm: 'bubble_sort', title: 'Bubble Sort', defaultArray: [5, 1, 4, 2, 8] },
  { algorithm: 'insertion_sort', title: 'Insertion Sort', defaultArray: [12, 11, 13, 5, 6] },
  { algorithm: 'selection_sort', title: 'Selection Sort', defaultArray: [64, 25, 12, 22, 11] },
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
  { algorithm: 'stack_push_pop', title: 'Stack Push & Pop (LIFO)', defaultArray: [10, 20, 30], defaultValue: 40 },
  { algorithm: 'stack_valid_parens', title: 'Stack Bracket Matching', defaultArray: [], defaultText: '([{}])' },
  { algorithm: 'stack_monotonic_nge', title: 'Monotonic Stack (Next Greater)', defaultArray: [73, 74, 75, 71, 69, 72] },
  { algorithm: 'queue_enqueue_dequeue', title: 'Queue Enqueue & Dequeue (FIFO)', defaultArray: [10, 20, 30], defaultValue: 40 },
  { algorithm: 'queue_two_stacks', title: 'Queue Using Two Stacks', defaultArray: [10, 20, 30] },
  { algorithm: 'queue_bfs_levels', title: 'BFS Level-Order Queue', defaultArray: [3, 9, 20, 15, 7] },
];

export function resolveAlgorithmFromPrompt(prompt: string): {
  algorithm: AlgorithmKey | null;
  extractedArray?: number[];
  extractedTarget?: number;
} {
  const lower = prompt.toLowerCase();
  let algorithm: AlgorithmKey | null = null;

  if (/merge\s*sort/.test(lower)) algorithm = 'merge_sort';
  else if (/quick\s*sort/.test(lower)) algorithm = 'quick_sort';
  else if (/bubble\s*sort/.test(lower)) algorithm = 'bubble_sort';
  else if (/insertion\s*sort/.test(lower)) algorithm = 'insertion_sort';
  else if (/selection\s*sort/.test(lower)) algorithm = 'selection_sort';
  else if (/binary\s+search/.test(lower)) algorithm = 'binary_search';
  else if (/linear\s+search/.test(lower)) algorithm = 'linear_search';
  else if (/josephus/.test(lower)) algorithm = 'cll_josephus';
  else if (/monotonic|next\s*greater|daily\s*temp/.test(lower)) algorithm = 'stack_monotonic_nge';
  else if (/paren|bracket/.test(lower)) algorithm = 'stack_valid_parens';
  else if (/stack/.test(lower)) algorithm = 'stack_push_pop';
  else if (/two\s*stack/.test(lower)) algorithm = 'queue_two_stacks';
  else if (/bfs|level\s*order/.test(lower)) algorithm = 'queue_bfs_levels';
  else if (/queue|enqueue|dequeue/.test(lower)) algorithm = 'queue_enqueue_dequeue';
  else if (/kmp|lps/.test(lower)) algorithm = 'string_kmp_prefix';
  else if (/palindrome/.test(lower)) algorithm = 'string_palindrome';
  else if (/kadane|max.*subarray/.test(lower)) algorithm = 'kadane';
  else if (/prefix/.test(lower)) algorithm = 'prefix_sums';
  else if (/sliding\s*window|window/.test(lower)) algorithm = 'sliding_window';
  else if (/two\s*pointer|dedup|duplicate/.test(lower)) algorithm = 'two_pointers';
  else if (/travers/.test(lower)) algorithm = 'traversal';
  else if (/insert/.test(lower)) algorithm = 'insertion';
  else if (/delet|remove\s+at/.test(lower)) algorithm = 'deletion';
  else if (/revers/.test(lower)) algorithm = 'reverse';
  else if (/min|max/.test(lower) && !/subarray|window/.test(lower)) algorithm = 'min_max';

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

const aiTraceSchema = z.object({
  title: z.string().min(1),
  inputSummary: z.string().min(1),
  initialArray: z.array(z.union([z.number(), z.string()])).min(1).max(16),
  referenceCode: z.string().min(1),
  mermaidFlowchart: z.string().min(1),
  finalResult: z.string().min(1),
  steps: z
    .array(
      z.object({
        stepIndex: z.number().int().min(0),
        iteration: z.number().int().min(0),
        line: z.number().int().min(1),
        loopCondition: z.string(),
        currentIndex: z.number().int().nullable(),
        currentElement: z.union([z.number(), z.string()]).nullable(),
        pointers: z.record(z.string(), z.number().int()).default({}),
        variables: z
          .record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]))
          .default({}),
        arrayState: z.array(z.union([z.number(), z.string()])),
        changedIndices: z.array(z.number().int()).default([]),
        output: z.array(z.string()).default([]),
        explanation: z.string().min(1),
      }),
    )
    .min(2),
});

async function generateAiCustomTrace(
  prompt: string,
  language: ProgrammingLanguage,
): Promise<ExecutionTrace> {
  const completion = await createChatCompletion({
    messages: [
      {
        role: 'system',
        content: `You are Algorythm's dry-run execution trace generator.
Given a DSA algorithm request, generate a valid ${language} program, a clean sample input (4-8 elements), a Mermaid flowchart, and a step-by-step execution trace.
Return ONLY valid JSON matching:
{
  "title": "Algorithm Name",
  "inputSummary": "arr = [..]",
  "initialArray": [..],
  "referenceCode": "valid ${language} code",
  "mermaidFlowchart": "flowchart TD\\n  A[Start] --> B[End]",
  "finalResult": "...",
  "steps": [
    {
      "stepIndex": 0,
      "iteration": 0,
      "line": 1,
      "loopCondition": "...",
      "currentIndex": 0,
      "currentElement": 10,
      "pointers": { "i": 0 },
      "variables": { "i": 0 },
      "arrayState": [10, 20],
      "changedIndices": [],
      "output": [],
      "explanation": "..."
    }
  ]
}`,
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    maxTokens: 1600,
    temperature: 0.2,
  });

  const jsonCandidate = completion.content
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(jsonCandidate);
  } catch {
    throw new AppError(
      'LM Studio did not return valid JSON for this custom dry run. Try selecting a built-in algorithm or rephrasing your prompt.',
      422,
      'AI_TRACE_PARSE_ERROR',
    );
  }

  const parsed = aiTraceSchema.safeParse(parsedRaw);
  if (!parsed.success) {
    throw new AppError(
      'AI-generated dry-run trace failed schema validation.',
      422,
      'AI_TRACE_VALIDATION_ERROR',
    );
  }

  // Normalize sequential stepIndex and bounds safety
  const normalizedSteps = parsed.data.steps.map((s, idx) => ({
    ...s,
    stepIndex: idx,
    currentIndex:
      s.currentIndex !== null &&
      s.currentIndex >= 0 &&
      s.currentIndex < s.arrayState.length
        ? s.currentIndex
        : null,
  }));

  const trace: ExecutionTrace = {
    algorithm: 'custom',
    ...parsed.data,
    steps: normalizedSteps,
  };

  const validation = validateExecutionTrace(trace);
  if (!validation.valid) {
    throw new AppError(
      `AI trace validation failed: ${validation.errors.join('; ')}`,
      422,
      'TRACE_VALIDATION_FAILED',
    );
  }

  return trace;
}

export async function runDryRun(params: {
  algorithm?: AlgorithmKey;
  prompt?: string;
  language?: ProgrammingLanguage;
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
  const lang: ProgrammingLanguage = params.language ?? 'Python';
  const fromPrompt = params.prompt ? resolveAlgorithmFromPrompt(params.prompt) : null;

  let trace: ExecutionTrace;
  if (params.prompt && !params.algorithm && fromPrompt?.algorithm === null) {
    // Unknown/custom algorithm requested via prompt -> generate via LM Studio
    trace = await generateAiCustomTrace(params.prompt, lang);
  } else {
    const algorithm = params.algorithm ?? fromPrompt?.algorithm ?? 'traversal';
    const template = PLAYGROUND_TEMPLATES.find((t) => t.algorithm === algorithm);
    trace = generateExecutionTrace({
      algorithm,
      array: params.array ?? fromPrompt?.extractedArray ?? template?.defaultArray,
      text: params.text ?? template?.defaultText,
      target: params.target ?? fromPrompt?.extractedTarget ?? template?.defaultTarget,
      index: params.index ?? template?.defaultIndex,
      value: params.value ?? template?.defaultValue,
      windowSize: params.windowSize ?? template?.defaultWindowSize,
    });
    trace.referenceCode = getReferenceCodeForLanguage(algorithm, lang, trace.referenceCode);
  }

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
              'You are Algorythm. Given a validated algorithm execution trace, write a concise 2-3 sentence summary explaining the key insight and why the trace terminates with this result.',
          },
          {
            role: 'user',
            content: `Algorithm: ${trace.title}\nLanguage: ${lang}\nInput: ${trace.inputSummary}\nSteps: ${trace.steps.length}\nFinal Result: ${trace.finalResult}`,
          },
        ],
        maxTokens: 180,
        temperature: 0.3,
      });
      aiSummary = completion.content.trim() || null;
    } catch {
      aiSummary = null;
    }
  }

  return { trace, validation, aiSummary };
}
