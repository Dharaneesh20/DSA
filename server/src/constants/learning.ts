export const KNOWLEDGE_LEVELS = ['Beginner', 'Intermediate', 'Experienced'] as const;
export type KnowledgeLevel = (typeof KNOWLEDGE_LEVELS)[number];

export const PROGRAMMING_LANGUAGES = ['C', 'C++', 'Java', 'C#', 'Python'] as const;
export type ProgrammingLanguage = (typeof PROGRAMMING_LANGUAGES)[number];

export const EXPLANATION_STYLES = [
  'adaptive',
  'concept-first',
  'code-first',
  'visual-first',
  'problem-first',
  'example-first',
] as const;
export type ExplanationStyle = (typeof EXPLANATION_STYLES)[number];

export const EXPLANATION_DEPTHS = ['concise', 'balanced', 'deep'] as const;
export type ExplanationDepth = (typeof EXPLANATION_DEPTHS)[number];
