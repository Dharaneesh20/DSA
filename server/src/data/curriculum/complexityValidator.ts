import type { CurriculumLesson, CurriculumTopic } from './types.js';

const VALID_COMPLEXITY_PREFIX = /^O\(.+\)/;

export function validateComplexityMetadata(topic: CurriculumTopic): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  for (const lesson of topic.lessons) {
    const entries = [
      { name: 'bestTime', entry: lesson.complexity.bestTime },
      { name: 'averageTime', entry: lesson.complexity.averageTime },
      { name: 'worstTime', entry: lesson.complexity.worstTime },
      { name: 'auxiliarySpace', entry: lesson.complexity.auxiliarySpace },
      { name: 'totalSpace', entry: lesson.complexity.totalSpace },
    ];

    for (const { name, entry } of entries) {
      if (!VALID_COMPLEXITY_PREFIX.test(entry.notation.trim())) {
        errors.push(`${topic.slug}/${lesson.slug} (${name}): invalid notation "${entry.notation}"`);
      }
      if (!entry.reasoning || entry.reasoning.trim().length < 15) {
        errors.push(`${topic.slug}/${lesson.slug} (${name}): missing detailed reasoning`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateLessonCompleteness(lesson: CurriculumLesson): string[] {
  const errors: string[] = [];
  if (!lesson.introduction.trim()) errors.push(`${lesson.slug}: missing introduction`);
  if (!lesson.conceptExplanation.trim()) errors.push(`${lesson.slug}: missing conceptExplanation`);
  if (!lesson.learningObjectives.length) errors.push(`${lesson.slug}: missing learningObjectives`);
  if (!lesson.internalWorking.trim()) errors.push(`${lesson.slug}: missing internalWorking`);
  if (!lesson.optimizationTechniques.length) errors.push(`${lesson.slug}: missing optimizationTechniques`);
  if (!lesson.problemSolvingPatterns.length) errors.push(`${lesson.slug}: missing problemSolvingPatterns`);
  if (!lesson.topicSummary.trim()) errors.push(`${lesson.slug}: missing topicSummary`);
  if (!lesson.revisionChecklist.length) errors.push(`${lesson.slug}: missing revisionChecklist`);
  if (!lesson.assessment.length) errors.push(`${lesson.slug}: missing assessment questions`);
  return errors;
}
