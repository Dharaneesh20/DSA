import assert from 'node:assert/strict';
import { KNOWLEDGE_LEVELS, PROGRAMMING_LANGUAGES } from '../constants/learning.js';
import {
  validateComplexityMetadata,
  validateLessonCompleteness,
} from '../data/curriculum/complexityValidator.js';
import { ARRAYS_TOPIC } from '../data/curriculum/index.js';
import { UNIVERSAL_SECTIONS } from '../data/curriculum/types.js';
import { generateExecutionTrace, validateExecutionTrace } from '../services/dryRunEngine.js';

function runVerification() {
  assert.equal(UNIVERSAL_SECTIONS.length, 18, 'Expected 18 universal sections');
  assert.equal(ARRAYS_TOPIC.lessons.length, 16, 'Expected 16 Arrays lessons');

  const complexityCheck = validateComplexityMetadata(ARRAYS_TOPIC);
  assert.equal(
    complexityCheck.valid,
    true,
    `Complexity validation failed: ${complexityCheck.errors.join('; ')}`,
  );

  let totalProblems = 0;
  let totalAssessments = 0;
  const testedAlgorithms = new Set<string>();

  for (const lesson of ARRAYS_TOPIC.lessons) {
    const completenessErrors = validateLessonCompleteness(lesson);
    assert.equal(
      completenessErrors.length,
      0,
      `Lesson completeness errors: ${completenessErrors.join('; ')}`,
    );

    // Verify all 3 knowledge levels have distinct structured content
    const explanations = new Set<string>();
    for (const level of KNOWLEDGE_LEVELS) {
      const content = lesson.levelContent[level];
      assert.ok(content.focusTitle.length > 5, `${lesson.slug} missing ${level} focusTitle`);
      assert.ok(content.explanation.length > 20, `${lesson.slug} missing ${level} explanation`);
      assert.ok(content.walkthrough.length > 20, `${lesson.slug} missing ${level} walkthrough`);
      assert.ok(content.keyTakeaway.length > 10, `${lesson.slug} missing ${level} keyTakeaway`);
      explanations.add(content.explanation);
    }
    assert.equal(
      explanations.size,
      3,
      `${lesson.slug}: all 3 knowledge levels must have distinct explanations`,
    );

    // Verify all 5 programming languages
    for (const lang of PROGRAMMING_LANGUAGES) {
      const code = lesson.codeExamples[lang];
      assert.ok(code && code.trim().length > 15, `${lesson.slug} missing ${lang} implementation`);
    }

    // Verify practice problem URLs
    assert.ok(lesson.practiceProblems.length >= 1, `${lesson.slug} needs practice problems`);
    for (const prob of lesson.practiceProblems) {
      assert.match(
        prob.url,
        /^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/,
        `Invalid LeetCode URL: ${prob.url}`,
      );
      totalProblems += 1;
    }

    totalAssessments += lesson.assessment.length;

    // Verify deterministic dry-run trace
    if (lesson.dryRunAlgorithm) {
      const trace = generateExecutionTrace({ algorithm: lesson.dryRunAlgorithm });
      const traceValidation = validateExecutionTrace(trace);
      assert.equal(
        traceValidation.valid,
        true,
        `Dry run trace failed for ${lesson.dryRunAlgorithm}: ${traceValidation.errors.join('; ')}`,
      );
      testedAlgorithms.add(lesson.dryRunAlgorithm);
    }
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        lessonsVerified: ARRAYS_TOPIC.lessons.length,
        universalSections: UNIVERSAL_SECTIONS.length,
        knowledgeLevelsTested: KNOWLEDGE_LEVELS,
        languagesTested: PROGRAMMING_LANGUAGES,
        dryRunAlgorithmsVerified: Array.from(testedAlgorithms),
        totalPracticeProblems: totalProblems,
        totalAssessmentQuestions: totalAssessments,
      },
      null,
      2,
    ),
  );
}

runVerification();
