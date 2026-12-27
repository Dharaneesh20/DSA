import { ALGORITHMIC_TOPICS } from './algorithmicTopics.js';
import { ARRAYS_CURRICULUM_PART_1 } from './arraysLessonsPart1.js';
import { ARRAYS_LESSONS_PART_2 } from './arraysLessonsPart2.js';
import { LINEAR_TOPICS } from './linearTopics.js';
import { TREE_GRAPH_TOPICS } from './treeGraphTopics.js';
import type { CurriculumLesson, CurriculumTopic } from './types.js';

export const ARRAYS_TOPIC: CurriculumTopic = {
  ...ARRAYS_CURRICULUM_PART_1,
  lessons: [...ARRAYS_CURRICULUM_PART_1.lessons, ...ARRAYS_LESSONS_PART_2],
};

// Unified modular registry across all 16 DSA topics
export const CURRICULUM_TOPICS: CurriculumTopic[] = [
  ARRAYS_TOPIC,
  ...LINEAR_TOPICS,
  ...TREE_GRAPH_TOPICS,
  ...ALGORITHMIC_TOPICS,
];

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
