import type { KnowledgeLevel } from './auth';

export type VisualizationKind =
  | 'array'
  | 'string'
  | 'singly-linked-list'
  | 'doubly-linked-list'
  | 'circular-linked-list'
  | 'stack'
  | 'queue';

export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3 | 4; text: string }
  | { type: 'bullet_list'; items: string[] }
  | { type: 'numbered_list'; items: string[] }
  | { type: 'code'; language: string; code: string; caption?: string }
  | { type: 'callout'; variant: 'info' | 'tip' | 'warning' | 'mistake'; title: string; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'math'; latex: string; display?: boolean }
  | { type: 'diagram'; diagramType: 'mermaid'; title?: string; source: string }
  | {
      type: 'visualization';
      visualizationType: VisualizationKind;
      algorithm: string;
      inputSummary?: string;
    }
  | {
      type: 'complexity_table';
      entries: Array<{
        metric: string;
        notation: string;
        reasoning: string;
      }>;
    }
  | {
      type: 'practice_problem';
      title: string;
      slug: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      url: string;
      relatedConcept: string;
      recommendedOrder: number;
    };

export interface StructuredLessonSection {
  id: string;
  order: number;
  type: string;
  title: string;
  blocks: ContentBlock[];
}

export interface StructuredLessonDocument {
  schemaVersion: number;
  topic: string;
  lessonSlug: string;
  title: string;
  knowledgeLevel: KnowledgeLevel;
  sections: StructuredLessonSection[];
}

export interface AiStructuredNotes {
  schemaVersion: number;
  title: string;
  knowledgeLevel: KnowledgeLevel;
  preferredLanguage: string;
  sections: Array<{
    id: string;
    order: number;
    title: string;
    blocks: ContentBlock[];
  }>;
}
