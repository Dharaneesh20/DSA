import { Router } from 'express';
import { z } from 'zod';
import { PROGRAMMING_LANGUAGES } from '../constants/learning.js';
import { requireAuth, requireMongoConnected } from '../middleware/authMiddleware.js';
import { AppError } from '../middleware/errorHandler.js';
import { PLAYGROUND_TEMPLATES, runDryRun } from '../services/dryRunService.js';

export const playgroundRouter = Router();

const dryRunSchema = z.object({
  algorithm: z
    .enum([
      'traversal',
      'linear_search',
      'binary_search',
      'insertion',
      'deletion',
      'reverse',
      'min_max',
      'two_pointers',
      'sliding_window',
      'prefix_sums',
      'kadane',
      'string_palindrome',
      'string_reverse',
      'string_sliding_window',
      'string_kmp_prefix',
      'sll_traversal',
      'sll_insert_head',
      'sll_reverse',
      'sll_fast_slow',
      'dll_bidirectional',
      'dll_insert_delete',
      'dll_lru_move_to_front',
      'cll_traversal',
      'cll_insert_tail',
      'cll_josephus',
      'stack_push_pop',
      'stack_valid_parens',
      'stack_monotonic_nge',
      'queue_enqueue_dequeue',
      'queue_two_stacks',
      'queue_bfs_levels',
      'merge_sort',
      'quick_sort',
      'bubble_sort',
      'insertion_sort',
      'selection_sort',
    ])
    .optional(),
  prompt: z.string().trim().max(500).optional(),
  language: z.enum(PROGRAMMING_LANGUAGES).optional(),
  array: z.array(z.number().finite()).min(1).max(16).optional(),
  text: z.string().trim().min(1).max(16).optional(),
  target: z.number().finite().optional(),
  index: z.number().int().min(0).max(15).optional(),
  value: z.number().finite().optional(),
  windowSize: z.number().int().min(1).max(16).optional(),
  includeAiSummary: z.boolean().optional().default(false),
});

playgroundRouter.use(requireMongoConnected, requireAuth);

playgroundRouter.get('/templates', (_req, res) => {
  res.json({
    ok: true,
    templates: PLAYGROUND_TEMPLATES,
  });
});

playgroundRouter.post('/dry-run', async (req, res, next) => {
  try {
    const parsed = dryRunSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      throw new AppError(
        'Invalid dry-run parameters.',
        400,
        'VALIDATION_ERROR',
        parsed.error.flatten().fieldErrors,
      );
    }

    const result = await runDryRun(parsed.data);
    res.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
});
