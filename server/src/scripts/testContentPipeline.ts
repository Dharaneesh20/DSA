import assert from 'node:assert/strict';
import { KNOWLEDGE_LEVELS, PROGRAMMING_LANGUAGES } from '../constants/learning.js';
import { CURRICULUM_TOPICS } from '../data/curriculum/index.js';
import { validateLanguagePurity } from '../data/curriculum/languagePurity.js';
import { buildStructuredLessonDocument } from '../data/curriculum/lessonBuilder.js';
import {
  aiStructuredNotesSchema,
  LESSON_SCHEMA_VERSION,
  parseMarkdownToBlocks,
  serializeStructuredNotesToMarkdown,
  validateStructuredLesson,
  type ContentBlock,
} from '../data/curriculum/structuredSchema.js';
import { UNIVERSAL_SECTIONS } from '../data/curriculum/types.js';

function extractTextFromBlocks(blocks: ContentBlock[]): string {
  const parts: string[] = [];
  for (const b of blocks) {
    switch (b.type) {
      case 'paragraph':
      case 'heading':
        parts.push(b.text);
        break;
      case 'bullet_list':
      case 'numbered_list':
        parts.push(...b.items);
        break;
      case 'code':
        parts.push(b.code);
        break;
      case 'callout':
        parts.push(b.title, b.text);
        break;
      case 'diagram':
        parts.push(b.source);
        break;
      default:
        break;
    }
  }
  return parts.join('\n');
}

function testMarkdownParserAndPurityValidator() {
  const malformed = [
    '**BeginnerIntermediateExperienced**',
    'Intro paragraph ends here.## Next Section',
    '← PreviousPlayNext →Reset',
    '```mermaid',
    'flowchart LR',
    '  A["Head"] --> B["Tail"]',
    '```',
    '',
    '```python',
    'def hello(arr):',
    '    for x in arr:',
    '        print(x)',
    '```',
    '',
    '| Lang | Length |',
    '| --- | --- |',
    '| C | O(n) |',
    '| Python | O(1) |',
  ].join('\n');

  const serverBlocks = parseMarkdownToBlocks(malformed);
  assert.ok(!JSON.stringify(serverBlocks).includes('BeginnerIntermediateExperienced'));
  assert.ok(!JSON.stringify(serverBlocks).includes('PreviousPlayNext'));
  assert.ok(serverBlocks.some((b) => b.type === 'heading' && b.text === 'Next Section'));
  assert.ok(serverBlocks.some((b) => b.type === 'diagram' && b.diagramType === 'mermaid'));
  assert.ok(serverBlocks.some((b) => b.type === 'code' && b.code.includes('    for x in arr:')));
  assert.ok(serverBlocks.some((b) => b.type === 'table' && b.rows.length === 2));

  const notesCandidate = {
    schemaVersion: LESSON_SCHEMA_VERSION,
    title: 'Regression Notes',
    knowledgeLevel: 'Beginner' as const,
    preferredLanguage: 'Python' as const,
    sections: [
      {
        id: 'notes',
        order: 1,
        title: 'Study Notes',
        blocks: serverBlocks,
      },
    ],
  };
  const parsedNotes = aiStructuredNotesSchema.safeParse(notesCandidate);
  assert.equal(parsedNotes.success, true);

  const roundTripMd = serializeStructuredNotesToMarkdown(parsedNotes.data);
  assert.ok(roundTripMd.includes('```mermaid'));

  // Language purity rejection checks
  const cppPolluted = 'In C++, std::string works like Java String and C strlen(s).';
  assert.equal(validateLanguagePurity(cppPolluted, 'C++').valid, false);

  const cppClean = 'In C++, std::string manages a dynamic sequence of characters with O(1) length().';
  assert.equal(validateLanguagePurity(cppClean, 'C++').valid, true);
}

function testAllModulesLanguagesAndLevels() {
  const expectedSlugs = [
    'arrays',
    'strings',
    'singly-linked-lists',
    'doubly-linked-lists',
    'circular-linked-lists',
    'stacks',
    'queues',
  ];

  assert.deepEqual(
    CURRICULUM_TOPICS.map((t) => t.slug),
    expectedSlugs,
  );

  let totalStructuredDocsValidated = 0;

  for (const topic of CURRICULUM_TOPICS) {
    for (const lesson of topic.lessons) {
      for (const lang of PROGRAMMING_LANGUAGES) {
        const levelSignatures = new Set<string>();

        for (const level of KNOWLEDGE_LEVELS) {
          const doc = buildStructuredLessonDocument({
            topic,
            lesson,
            knowledgeLevel: level,
            preferredLanguage: lang,
          });

          const check = validateStructuredLesson(doc);
          assert.equal(
            check.valid,
            true,
            `${topic.slug}/${lesson.slug}/${lang}/${level}: ${check.errors.join(', ')}`,
          );
          assert.equal(doc.sections.length, UNIVERSAL_SECTIONS.length);

          // Assert strict language purity across all educational sections
          for (const sec of doc.sections) {
            const text = extractTextFromBlocks(sec.blocks);
            const purity = validateLanguagePurity(text, lang);
            assert.equal(
              purity.valid,
              true,
              `${topic.slug}/${lesson.slug}/${lang}/${level} section "${sec.id}" leaked other language: ${purity.violations.join('; ')}`,
            );
          }

          const conceptSec = doc.sections.find((s) => s.id === 'fundamental-concepts');
          assert.ok(conceptSec);
          levelSignatures.add(JSON.stringify(conceptSec.blocks));
          totalStructuredDocsValidated += 1;
        }

        assert.equal(
          levelSignatures.size,
          3,
          `${topic.slug}/${lesson.slug}/${lang} must have 3 distinct level-adapted content blocks`,
        );
      }
    }
  }

  // Verify C++ Beginner Strings Lesson 1 teaches std::string progressively without C strlen
  const stringsTopic = CURRICULUM_TOPICS.find((t) => t.slug === 'strings')!;
  const cppBeginnerStrings = buildStructuredLessonDocument({
    topic: stringsTopic,
    lesson: stringsTopic.lessons[0],
    knowledgeLevel: 'Beginner',
    preferredLanguage: 'C++',
  });
  const cppConceptText = extractTextFromBlocks(
    cppBeginnerStrings.sections.find((s) => s.id === 'fundamental-concepts')!.blocks,
  );
  assert.ok(cppConceptText.includes('std::string'));
  assert.ok(cppConceptText.includes('name.length()'));
  assert.ok(!cppConceptText.includes('strlen'));

  return totalStructuredDocsValidated;
}

testMarkdownParserAndPurityValidator();
const validatedCount = testAllModulesLanguagesAndLevels();

console.log(
  JSON.stringify(
    {
      ok: true,
      parserAndPurityTests: 'passed',
      modulesTested: [
        'arrays',
        'strings',
        'singly-linked-lists',
        'doubly-linked-lists',
        'circular-linked-lists',
        'stacks',
        'queues',
      ],
      totalStructuredDocsValidated: validatedCount,
      knowledgeLevels: KNOWLEDGE_LEVELS,
      languages: PROGRAMMING_LANGUAGES,
    },
    null,
    2,
  ),
);
