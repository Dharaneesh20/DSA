import type { KnowledgeLevel, ProgrammingLanguage } from '../../constants/learning.js';
import { LANGUAGE_GUIDES, type LanguageLevelGuide } from './languageGuides.js';
import { stripCrossLanguageSentences, validateLanguagePurity } from './languagePurity.js';
import {
  buildLevelAdaptationCallout,
  inferVisualizationType,
  LESSON_SCHEMA_VERSION,
  validateStructuredLesson,
  type ContentBlock,
  type StructuredLessonDocument,
  type StructuredLessonSection,
} from './structuredSchema.js';
import { UNIVERSAL_SECTIONS, type CurriculumLesson, type CurriculumTopic } from './types.js';

function splitParagraphs(text: string): ContentBlock[] {
  const parts = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.map((p) => ({ type: 'paragraph', text: p }));
}

function getLevelDepthNote(level: KnowledgeLevel, language: ProgrammingLanguage): string {
  switch (level) {
    case 'Beginner':
      return `Beginner ${language} track: simple intuition, small worked examples, step-by-step walkthroughs, and core syntax.`;
    case 'Intermediate':
      return `Intermediate ${language} track: algorithmic patterns, edge cases, standard library idioms, and complexity trade-offs.`;
    case 'Experienced':
      return `Experienced ${language} track: memory layout, allocator/cache behavior, performance trade-offs, and advanced optimizations.`;
  }
}

function getTopicGuide(
  topicSlug: string,
  language: ProgrammingLanguage,
  level: KnowledgeLevel,
): LanguageLevelGuide | null {
  if (topicSlug in LANGUAGE_GUIDES) {
    const topicGuides = LANGUAGE_GUIDES[topicSlug as keyof typeof LANGUAGE_GUIDES];
    return topicGuides[language][level];
  }
  return null;
}

function filterListForLanguage(items: string[], language: ProgrammingLanguage, fallback: string[]): string[] {
  const filtered = items
    .map((item) => stripCrossLanguageSentences(item, language))
    .filter((item) => item.length > 0);
  return filtered.length > 0 ? filtered : fallback;
}

export function buildStructuredLessonDocument(params: {
  topic: CurriculumTopic;
  lesson: CurriculumLesson;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: ProgrammingLanguage;
}): StructuredLessonDocument {
  const { topic, lesson, knowledgeLevel, preferredLanguage } = params;
  const levelBlock = lesson.levelContent[knowledgeLevel];
  const vizType = inferVisualizationType(topic.slug);
  const guide = getTopicGuide(topic.slug, preferredLanguage, knowledgeLevel);

  const cleanIntro =
    stripCrossLanguageSentences(lesson.introduction, preferredLanguage) ||
    `Learn ${lesson.title} using ${preferredLanguage}, covering core concepts, internal behavior, and complexity.`;
  const cleanConcept = stripCrossLanguageSentences(lesson.conceptExplanation, preferredLanguage);
  const cleanInternal = stripCrossLanguageSentences(lesson.internalWorking, preferredLanguage);
  const cleanWalkthrough =
    stripCrossLanguageSentences(levelBlock.walkthrough, preferredLanguage) ||
    (guide?.progressiveSteps[0] ?? `Trace ${lesson.title} step by step in ${preferredLanguage}.`);
  const cleanExplanation =
    stripCrossLanguageSentences(levelBlock.explanation, preferredLanguage) ||
    (guide?.representation ?? `Apply ${lesson.title} cleanly in ${preferredLanguage}.`);
  const cleanTakeaway =
    stripCrossLanguageSentences(levelBlock.keyTakeaway, preferredLanguage) ||
    (guide?.optimizationTips[0] ?? `Understand the core invariant and complexity of ${lesson.title} in ${preferredLanguage}.`);

  const fundamentalBlocks: ContentBlock[] = [
    buildLevelAdaptationCallout(
      knowledgeLevel,
      guide ? guide.title : levelBlock.focusTitle,
      cleanExplanation,
      cleanWalkthrough,
    ),
  ];

  if (cleanConcept) {
    fundamentalBlocks.push(...splitParagraphs(cleanConcept));
  }

  if (guide) {
    fundamentalBlocks.push({
      type: 'heading',
      level: 3,
      text: `${preferredLanguage} Representation & Progressive Guide`,
    });
    fundamentalBlocks.push({ type: 'paragraph', text: guide.representation });
    fundamentalBlocks.push({ type: 'numbered_list', items: guide.progressiveSteps });

    if (guide.workedExampleCode && lesson.order === 1) {
      fundamentalBlocks.push({
        type: 'code',
        language: preferredLanguage,
        code: guide.workedExampleCode,
        caption: `Progressive ${preferredLanguage} Example`,
      });
      if (guide.workedExampleExplanation) {
        fundamentalBlocks.push({ type: 'paragraph', text: guide.workedExampleExplanation });
      }
    }
  }

  const internalBlocks: ContentBlock[] = [];
  if (cleanInternal) {
    internalBlocks.push(...splitParagraphs(cleanInternal));
  }
  if (guide) {
    internalBlocks.push({
      type: 'callout',
      variant: 'info',
      title: `How It Works in ${preferredLanguage}`,
      text: guide.internalWorking,
    });
  }
  if (internalBlocks.length === 0) {
    internalBlocks.push({
      type: 'paragraph',
      text: `Internal execution steps for ${lesson.title} in ${preferredLanguage}.`,
    });
  }

  const cleanObjectives = filterListForLanguage(lesson.learningObjectives, preferredLanguage, [
    `Understand ${lesson.title} and implement it cleanly in ${preferredLanguage}.`,
  ]);
  const cleanOptimizations = guide
    ? Array.from(
        new Set([
          ...guide.optimizationTips,
          ...filterListForLanguage(lesson.optimizationTechniques, preferredLanguage, []),
        ]),
      )
    : filterListForLanguage(lesson.optimizationTechniques, preferredLanguage, [
        `Write clean, single-pass ${preferredLanguage} code with minimal extra allocations.`,
      ]);
  const cleanMistakes = guide
    ? Array.from(
        new Set([
          ...guide.commonMistakes,
          ...filterListForLanguage(lesson.commonMistakes, preferredLanguage, []),
        ]),
      )
    : filterListForLanguage(lesson.commonMistakes, preferredLanguage, [
        `Check boundary conditions and null/empty inputs in ${preferredLanguage}.`,
      ]);

  const sections: StructuredLessonSection[] = [
    {
      id: UNIVERSAL_SECTIONS[0].id,
      order: 1,
      type: 'overview',
      title: 'Overview',
      blocks: [
        { type: 'paragraph', text: cleanIntro },
        {
          type: 'callout',
          variant: 'info',
          title: `${knowledgeLevel} · ${preferredLanguage} Track`,
          text: getLevelDepthNote(knowledgeLevel, preferredLanguage),
        },
      ],
    },
    {
      id: UNIVERSAL_SECTIONS[1].id,
      order: 2,
      type: 'objectives',
      title: 'Learning Objectives',
      blocks: [{ type: 'bullet_list', items: cleanObjectives }],
    },
    {
      id: UNIVERSAL_SECTIONS[2].id,
      order: 3,
      type: 'prerequisites',
      title: 'Prerequisites',
      blocks: [
        {
          type: 'bullet_list',
          items:
            lesson.prerequisites.length > 0
              ? lesson.prerequisites
              : [`Basic ${preferredLanguage} syntax (variables, loops, functions)`],
        },
      ],
    },
    {
      id: UNIVERSAL_SECTIONS[3].id,
      order: 4,
      type: 'explanation',
      title: 'Fundamental Concepts',
      blocks: fundamentalBlocks,
    },
    {
      id: UNIVERSAL_SECTIONS[4].id,
      order: 5,
      type: 'internal-working',
      title: 'Internal Working',
      blocks: internalBlocks,
    },
    {
      id: UNIVERSAL_SECTIONS[5].id,
      order: 6,
      type: 'visualization',
      title: 'Visual Explanation',
      blocks: [
        {
          type: 'diagram',
          diagramType: 'mermaid',
          title: `${lesson.title} (${preferredLanguage})`,
          source: validateLanguagePurity(lesson.mermaidDiagram, preferredLanguage).valid
            ? lesson.mermaidDiagram
            : `flowchart LR\n  A["Input"] --> B["${lesson.title} (${preferredLanguage})"]\n  B --> C["Result"]`,
        },
      ],
    },
    {
      id: UNIVERSAL_SECTIONS[6].id,
      order: 7,
      type: 'algorithm',
      title: 'Operations & Algorithms',
      blocks: [
        {
          type: 'callout',
          variant: 'tip',
          title: `Key Takeaway (${knowledgeLevel} · ${preferredLanguage})`,
          text: cleanTakeaway,
        },
      ],
    },
    {
      id: UNIVERSAL_SECTIONS[7].id,
      order: 8,
      type: 'dry-run',
      title: 'Step-by-Step Dry Runs',
      blocks: lesson.dryRunAlgorithm
        ? [
            {
              type: 'visualization',
              visualizationType: vizType,
              algorithm: lesson.dryRunAlgorithm,
            },
          ]
        : [{ type: 'paragraph', text: 'No interactive dry run configured for this lesson.' }],
    },
    {
      id: UNIVERSAL_SECTIONS[8].id,
      order: 9,
      type: 'code',
      title: `${preferredLanguage} Implementation`,
      blocks: [
        {
          type: 'code',
          language: preferredLanguage,
          code: lesson.codeExamples[preferredLanguage],
          caption: `${lesson.title} in ${preferredLanguage}`,
        },
      ],
    },
    {
      id: UNIVERSAL_SECTIONS[9].id,
      order: 10,
      type: 'complexity',
      title: 'Time Complexity',
      blocks: [
        {
          type: 'complexity_table',
          entries: [
            {
              metric: 'Best Case',
              notation: lesson.complexity.bestTime.notation,
              reasoning:
                stripCrossLanguageSentences(
                  lesson.complexity.bestTime.reasoning,
                  preferredLanguage,
                ) || `Best-case time complexity in ${preferredLanguage}.`,
            },
            {
              metric: 'Average Case',
              notation: lesson.complexity.averageTime.notation,
              reasoning:
                stripCrossLanguageSentences(
                  lesson.complexity.averageTime.reasoning,
                  preferredLanguage,
                ) || `Average-case time complexity in ${preferredLanguage}.`,
            },
            {
              metric: 'Worst Case',
              notation: lesson.complexity.worstTime.notation,
              reasoning:
                stripCrossLanguageSentences(
                  lesson.complexity.worstTime.reasoning,
                  preferredLanguage,
                ) || `Worst-case time complexity in ${preferredLanguage}.`,
            },
          ],
        },
      ],
    },
    {
      id: UNIVERSAL_SECTIONS[10].id,
      order: 11,
      type: 'complexity',
      title: 'Space Complexity',
      blocks: [
        {
          type: 'complexity_table',
          entries: [
            {
              metric: 'Auxiliary Space',
              notation: lesson.complexity.auxiliarySpace.notation,
              reasoning:
                stripCrossLanguageSentences(
                  lesson.complexity.auxiliarySpace.reasoning,
                  preferredLanguage,
                ) || `Auxiliary space used by the ${preferredLanguage} implementation.`,
            },
            {
              metric: 'Total Space',
              notation: lesson.complexity.totalSpace.notation,
              reasoning:
                stripCrossLanguageSentences(
                  lesson.complexity.totalSpace.reasoning,
                  preferredLanguage,
                ) || `Total space including input storage in ${preferredLanguage}.`,
            },
          ],
        },
      ],
    },
    {
      id: UNIVERSAL_SECTIONS[11].id,
      order: 12,
      type: 'optimization',
      title: 'Optimization Techniques',
      blocks: [{ type: 'bullet_list', items: cleanOptimizations }],
    },
    {
      id: UNIVERSAL_SECTIONS[12].id,
      order: 13,
      type: 'mistakes',
      title: 'Common Mistakes',
      blocks: [{ type: 'bullet_list', items: cleanMistakes }],
    },
    {
      id: UNIVERSAL_SECTIONS[13].id,
      order: 14,
      type: 'patterns',
      title: 'Problem-Solving Patterns',
      blocks: [{ type: 'bullet_list', items: lesson.problemSolvingPatterns }],
    },
    {
      id: UNIVERSAL_SECTIONS[14].id,
      order: 15,
      type: 'practice',
      title: 'Practice Problems',
      blocks: lesson.practiceProblems.map((p) => ({
        type: 'practice_problem',
        ...p,
      })),
    },
    {
      id: UNIVERSAL_SECTIONS[15].id,
      order: 16,
      type: 'assessment',
      title: 'Knowledge Assessment',
      blocks: [
        {
          type: 'paragraph',
          text: `Complete all ${lesson.assessment.length} check question(s) below to verify mastery at the ${knowledgeLevel} level in ${preferredLanguage}.`,
        },
      ],
    },
    {
      id: UNIVERSAL_SECTIONS[16].id,
      order: 17,
      type: 'summary',
      title: 'Topic Summary',
      blocks: [
        {
          type: 'paragraph',
          text:
            stripCrossLanguageSentences(lesson.topicSummary, preferredLanguage) ||
            `Summary of ${lesson.title} concepts, operations, and complexity in ${preferredLanguage}.`,
        },
      ],
    },
    {
      id: UNIVERSAL_SECTIONS[17].id,
      order: 18,
      type: 'revision',
      title: 'Revision Checklist',
      blocks: [
        {
          type: 'bullet_list',
          items: filterListForLanguage(lesson.revisionChecklist, preferredLanguage, [
            `Review ${lesson.title} implementation and complexity in ${preferredLanguage}.`,
          ]),
        },
      ],
    },
  ];

  const doc: StructuredLessonDocument = {
    schemaVersion: LESSON_SCHEMA_VERSION,
    topic: topic.slug,
    lessonSlug: lesson.slug,
    title: lesson.title,
    knowledgeLevel,
    sections,
  };

  const check = validateStructuredLesson(doc);
  if (!check.valid) {
    throw new Error(`Invalid structured lesson document (${lesson.slug}): ${check.errors.join('; ')}`);
  }
  return doc;
}
