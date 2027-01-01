import { ARRAYS_ENRICHMENTS } from './arraysEnrichments.js';
import { ARRAYS_CURRICULUM_PART_1 } from './arraysLessonsPart1.js';
import { ARRAYS_LESSONS_PART_2 } from './arraysLessonsPart2.js';
import { CIRCULAR_LINKED_LISTS_TOPIC } from './circularLinkedListLessons.js';
import { validateComplexityMetadata } from './complexityValidator.js';
import { DOUBLY_LINKED_LISTS_TOPIC } from './doublyLinkedListLessons.js';
import { QUEUES_TOPIC } from './queuesLessons.js';
import { SINGLY_LINKED_LISTS_TOPIC } from './singlyLinkedListLessons.js';
import { STACKS_TOPIC } from './stacksLessons.js';
import { STRINGS_TOPIC } from './stringsLessons.js';
import type { CurriculumLesson, CurriculumTopic } from './types.js';

type RawLesson = Omit<
  CurriculumLesson,
  | 'learningObjectives'
  | 'prerequisites'
  | 'internalWorking'
  | 'mermaidDiagram'
  | 'dryRunAlgorithm'
  | 'levelContent'
  | 'optimizationTechniques'
  | 'problemSolvingPatterns'
  | 'assessment'
  | 'topicSummary'
  | 'revisionChecklist'
>;

function enrichLesson(raw: RawLesson): CurriculumLesson {
  const enrichment = ARRAYS_ENRICHMENTS[raw.slug];
  if (!enrichment) {
    throw new Error(`Missing enrichment metadata for lesson "${raw.slug}"`);
  }
  return {
    ...raw,
    ...enrichment,
  };
}

const RAW_ARRAYS_LESSONS = [
  ...(ARRAYS_CURRICULUM_PART_1.lessons as unknown as RawLesson[]),
  ...(ARRAYS_LESSONS_PART_2 as unknown as RawLesson[]),
];

export const ARRAYS_TOPIC: CurriculumTopic = {
  slug: 'arrays',
  title: 'Arrays & Contiguous Memory',
  description:
    'Master the foundational linear data structure from memory layout and basic operations to two pointers, sliding window, and prefix sums.',
  learningObjectives: [
    'Understand contiguous memory layout and O(1) index calculation.',
    'Implement insertion, deletion, searching, reversal, and extrema tracking in 5 languages.',
    'Apply Two Pointers, Sliding Window, Prefix Sums, and Kadane’s algorithm.',
  ],
  prerequisites: ['Basic programming syntax (variables, loops, functions)'],
  estimatedHours: 10,
  lessons: RAW_ARRAYS_LESSONS.map(enrichLesson),
};

// Validate complexity metadata on load so unsupported complexity labels are caught immediately
for (const topic of [
  ARRAYS_TOPIC,
  STRINGS_TOPIC,
  SINGLY_LINKED_LISTS_TOPIC,
  DOUBLY_LINKED_LISTS_TOPIC,
  CIRCULAR_LINKED_LISTS_TOPIC,
  STACKS_TOPIC,
  QUEUES_TOPIC,
]) {
  const complexityCheck = validateComplexityMetadata(topic);
  if (!complexityCheck.valid) {
    throw new Error(`Invalid complexity metadata: ${complexityCheck.errors.join('; ')}`);
  }
}

// Active implemented topics (expanded topic-by-topic after user approval)
export const CURRICULUM_TOPICS: CurriculumTopic[] = [
  ARRAYS_TOPIC,
  STRINGS_TOPIC,
  SINGLY_LINKED_LISTS_TOPIC,
  DOUBLY_LINKED_LISTS_TOPIC,
  CIRCULAR_LINKED_LISTS_TOPIC,
  STACKS_TOPIC,
  QUEUES_TOPIC,
];

export {
  CIRCULAR_LINKED_LISTS_TOPIC,
  DOUBLY_LINKED_LISTS_TOPIC,
  QUEUES_TOPIC,
  SINGLY_LINKED_LISTS_TOPIC,
  STACKS_TOPIC,
  STRINGS_TOPIC,
};

export function getTopicBySlug(topicSlug: string): CurriculumTopic | undefined {
  return CURRICULUM_TOPICS.find((t) => t.slug === topicSlug);
}

export function getLessonBySlug(
  topicSlug: string,
  lessonSlug: string,
): { topic: CurriculumTopic; lesson: CurriculumLesson } | undefined {
  const topic = getTopicBySlug(topicSlug);
  if (!topic) return undefined;
  const lesson = topic.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) return undefined;
  return { topic, lesson };
}

export function findLessonAcrossCurriculum(
  lessonSlug: string,
): { topic: CurriculumTopic; lesson: CurriculumLesson } | undefined {
  for (const topic of CURRICULUM_TOPICS) {
    const lesson = topic.lessons.find((l) => l.slug === lessonSlug);
    if (lesson) return { topic, lesson };
  }
  return undefined;
}
