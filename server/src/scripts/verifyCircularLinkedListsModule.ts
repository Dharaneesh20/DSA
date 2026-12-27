import assert from 'node:assert/strict';
import { KNOWLEDGE_LEVELS, PROGRAMMING_LANGUAGES } from '../constants/learning.js';
import {
  validateComplexityMetadata,
  validateLessonCompleteness,
} from '../data/curriculum/complexityValidator.js';
import { CIRCULAR_LINKED_LISTS_TOPIC } from '../data/curriculum/index.js';
import { UNIVERSAL_SECTIONS } from '../data/curriculum/types.js';
import { generateExecutionTrace, validateExecutionTrace } from '../services/dryRunEngine.js';

function runVerification() {
  assert.equal(UNIVERSAL_SECTIONS.length, 18, 'Expected 18 universal sections');
  assert.equal(CIRCULAR_LINKED_LISTS_TOPIC.lessons.length, 6, 'Expected 6 CLL lessons');

  const complexityCheck = validateComplexityMetadata(CIRCULAR_LINKED_LISTS_TOPIC);
  assert.equal(
    complexityCheck.valid,
    true,
    `Complexity validation failed: ${complexityCheck.errors.join('; ')}`,
  );

  let totalProblems = 0;
  let totalAssessments = 0;
  const testedAlgorithms = new Set<string>();
  const difficulties = new Set<string>();

  for (const lesson of CIRCULAR_LINKED_LISTS_TOPIC.lessons) {
    const completenessErrors = validateLessonCompleteness(lesson);
    assert.equal(
      completenessErrors.length,
      0,
      `Lesson completeness errors: ${completenessErrors.join('; ')}`,
    );

    const explanations = new Set<string>();
    for (const level of KNOWLEDGE_LEVELS) {
      const content = lesson.levelContent[level];
      assert.ok(content.focusTitle.length > 5);
      assert.ok(content.explanation.length > 20);
      assert.ok(content.walkthrough.length > 20);
      assert.ok(content.keyTakeaway.length > 10);
      explanations.add(content.explanation);
    }
    assert.equal(explanations.size, 3, `${lesson.slug}: 3 distinct level explanations required`);

    for (const lang of PROGRAMMING_LANGUAGES) {
      const code = lesson.codeExamples[lang];
      assert.ok(code && code.trim().length > 15, `${lesson.slug} missing ${lang} implementation`);
    }

    assert.ok(lesson.practiceProblems.length >= 1);
    for (const prob of lesson.practiceProblems) {
      assert.match(prob.url, /^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/);
      difficulties.add(prob.difficulty);
      totalProblems += 1;
    }

    totalAssessments += lesson.assessment.length;

    if (lesson.dryRunAlgorithm) {
      const trace = generateExecutionTrace({ algorithm: lesson.dryRunAlgorithm });
      const traceValidation = validateExecutionTrace(trace);
      assert.equal(traceValidation.valid, true);
      testedAlgorithms.add(lesson.dryRunAlgorithm);
    }
  }

  assert.ok(difficulties.has('Easy') && difficulties.has('Medium') && difficulties.has('Hard'));

  console.log(
    JSON.stringify(
      {
        ok: true,
        topic: CIRCULAR_LINKED_LISTS_TOPIC.slug,
        lessonsVerified: CIRCULAR_LINKED_LISTS_TOPIC.lessons.length,
        universalSections: UNIVERSAL_SECTIONS.length,
        knowledgeLevelsTested: KNOWLEDGE_LEVELS,
        languagesTested: PROGRAMMING_LANGUAGES,
        dryRunAlgorithmsVerified: Array.from(testedAlgorithms),
        practiceDifficultiesCovered: Array.from(difficulties),
        totalPracticeProblems: totalProblems,
        totalAssessmentQuestions: totalAssessments,
      },
      null,
      2,
    ),
  );
}

runVerification();
