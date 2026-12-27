import { ARRAYS_CURRICULUM_PART_1 } from './arraysLessonsPart1.js';
import { ARRAYS_LESSONS_PART_2 } from './arraysLessonsPart2.js';
import type { CurriculumLesson, CurriculumTopic } from './types.js';

export const ARRAYS_TOPIC: CurriculumTopic = {
  ...ARRAYS_CURRICULUM_PART_1,
  lessons: [...ARRAYS_CURRICULUM_PART_1.lessons, ...ARRAYS_LESSONS_PART_2],
};

// Modular topic registry: future DSA topics (Linked Lists, Trees, Graphs, etc.) plug in here
export const CURRICULUM_TOPICS: CurriculumTopic[] = [ARRAYS_TOPIC];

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
