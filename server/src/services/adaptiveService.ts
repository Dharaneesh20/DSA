import type { ExplanationStyle } from '../constants/learning.js';
import type { ILearningProfile, IStrategyEvidence } from '../models/LearningProfile.js';
import type { IUserPreferences } from '../models/UserPreferences.js';
import { syncPersonaFromProfile } from './personaService.js';

export type ConcreteStrategy = Exclude<ExplanationStyle, 'adaptive'>;

export const STRATEGY_INSTRUCTIONS: Record<ConcreteStrategy, string> = {
  'concept-first':
    'Use a CONCEPT-FIRST approach: explain the core intuition, invariants, and time/space complexity clearly before presenting code.',
  'code-first':
    'Use a CODE-FIRST approach: present a clean, idiomatic implementation in the student’s preferred language first, then walk through how each part works.',
  'visual-first':
    'Use a VISUAL-FIRST approach: illustrate state transitions using step-by-step ASCII/array traces or a Mermaid flowchart before or alongside code.',
  'problem-first':
    'Use a PROBLEM-FIRST approach: pose a concrete motivating problem, explore brute-force vs optimal constraints, and derive the algorithm from the problem.',
  'example-first':
    'Use an EXAMPLE-FIRST approach: ground the concept in a concrete real-world analogy and a small worked numerical example before formalizing.',
};

const STRATEGY_TO_EVIDENCE_KEY: Record<ConcreteStrategy, keyof IStrategyEvidence> = {
  'concept-first': 'conceptFirst',
  'code-first': 'codeFirst',
  'visual-first': 'visualFirst',
  'problem-first': 'problemFirst',
  'example-first': 'exampleFirst',
};

const EVIDENCE_KEY_TO_STRATEGY: Record<keyof IStrategyEvidence, ConcreteStrategy> = {
  conceptFirst: 'concept-first',
  codeFirst: 'code-first',
  visualFirst: 'visual-first',
  problemFirst: 'problem-first',
  exampleFirst: 'example-first',
};

const EVIDENCE_THRESHOLD = 3;

export function detectRequestedStrategyCue(message: string): ConcreteStrategy | null {
  if (/\b(show\s+(me\s+)?code|implementation|code\s+first|write\s+the\s+code)\b/i.test(message)) {
    return 'code-first';
  }
  if (/\b(visual|diagram|draw|flowchart|trace|step\s+by\s+step)\b/i.test(message)) {
    return 'visual-first';
  }
  if (/\b(analogy|real[\s-]world|everyday\s+example|example\s+first)\b/i.test(message)) {
    return 'example-first';
  }
  if (/\b(problem\s+first|give\s+me\s+a\s+problem|challenge\s+me|practice\s+problem)\b/i.test(message)) {
    return 'problem-first';
  }
  if (/\b(theory|concept\s+first|intuition|why\s+does\s+it\s+work)\b/i.test(message)) {
    return 'concept-first';
  }
  return null;
}

export function selectTeachingStrategy(
  preferences: Pick<IUserPreferences, 'preferredExplanationStyle'>,
  profile: Pick<ILearningProfile, 'strategyEvidence'> | null,
  userMessage: string,
): ConcreteStrategy {
  if (preferences.preferredExplanationStyle !== 'adaptive') {
    return preferences.preferredExplanationStyle;
  }

  const cue = detectRequestedStrategyCue(userMessage);
  if (cue) return cue;

  const evidence = profile?.strategyEvidence;
  if (evidence) {
    let bestKey: keyof IStrategyEvidence | null = null;
    let bestScore = 0;

    for (const key of Object.keys(EVIDENCE_KEY_TO_STRATEGY) as Array<keyof IStrategyEvidence>) {
      const score = evidence[key] ?? 0;
      if (score >= EVIDENCE_THRESHOLD && score > bestScore) {
        bestScore = score;
        bestKey = key;
      }
    }

    if (bestKey) {
      return EVIDENCE_KEY_TO_STRATEGY[bestKey];
    }
  }

  return 'concept-first';
}

function addUniqueCapped(list: string[], item: string, max = 15): string[] {
  const normalized = item.trim();
  if (!normalized) return list;
  const filtered = list.filter((x) => x.toLowerCase() !== normalized.toLowerCase());
  filtered.push(normalized);
  return filtered.slice(-max);
}

function updateStreak(profile: ILearningProfile, now: Date): void {
  if (!profile.lastActiveDate) {
    profile.streakDays = 1;
    profile.lastActiveDate = now;
    return;
  }

  const prevDay = new Date(profile.lastActiveDate);
  prevDay.setUTCHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setUTCHours(0, 0, 0, 0);

  const diffDays = Math.round((today.getTime() - prevDay.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    profile.streakDays += 1;
  } else if (diffDays > 1) {
    profile.streakDays = 1;
  }
  profile.lastActiveDate = now;
}

export async function recordLearningInteraction(params: {
  userId: string;
  username: string;
  preferences: IUserPreferences;
  profile: ILearningProfile;
  topicTitle: string;
  userMessage: string;
  strategyUsed: ConcreteStrategy;
}): Promise<void> {
  const { userId, username, preferences, profile, topicTitle, userMessage, strategyUsed } = params;
  const now = new Date();

  updateStreak(profile, now);

  // Track strategy preference evidence gradually
  const cue = detectRequestedStrategyCue(userMessage);
  if (cue) {
    const key = STRATEGY_TO_EVIDENCE_KEY[cue];
    profile.strategyEvidence[key] = (profile.strategyEvidence[key] ?? 0) + 1;
  }

  const struggleSignal = /\b(confused|stuck|don'?t\s+understand|hard|mistake|bug|wrong\s+answer|tle|off\s+by\s+one)\b/i.test(
    userMessage,
  );
  const masterySignal = /\b(got\s+it|makes\s+sense|i\s+understand|understood|clear\s+now|solved\s+it)\b/i.test(
    userMessage,
  );

  let historyEntry = `Studied "${topicTitle}" (${strategyUsed}, ${preferences.preferredLanguage}).`;

  if (struggleSignal) {
    profile.revisionConcepts = addUniqueCapped(profile.revisionConcepts, topicTitle);
    if (/off\s+by\s+one/i.test(userMessage)) {
      profile.commonMistakes = addUniqueCapped(
        profile.commonMistakes,
        `Off-by-one boundary error while working on ${topicTitle}`,
      );
    }
    historyEntry = `Flagged difficulty in "${topicTitle}" for revision.`;
  } else if (masterySignal) {
    profile.masteredConcepts = addUniqueCapped(profile.masteredConcepts, topicTitle);
    profile.revisionConcepts = profile.revisionConcepts.filter(
      (c) => c.toLowerCase() !== topicTitle.toLowerCase(),
    );
    historyEntry = `Confirmed understanding of "${topicTitle}".`;
  }

  await profile.save();

  const recommendations: string[] = [];
  if (profile.revisionConcepts.length > 0) {
    recommendations.push(`Revisit: ${profile.revisionConcepts.slice(-2).join(', ')}.`);
  }
  recommendations.push(
    `Continue practicing ${topicTitle} in ${preferences.preferredLanguage} using ${strategyUsed} explanations.`,
  );

  await syncPersonaFromProfile({
    userId,
    username,
    knowledgeLevel: preferences.knowledgeLevel,
    preferredLanguage: preferences.preferredLanguage,
    preferredExplanationStyle: preferences.preferredExplanationStyle,
    explanationDepth: preferences.explanationDepth,
    learningSpeed: profile.learningSpeed,
    masteredConcepts: profile.masteredConcepts,
    weakConcepts: profile.revisionConcepts,
    mistakes: profile.commonMistakes,
    historyEntry,
    recommendations,
  });
}

export async function recordExplicitFeedback(params: {
  userId: string;
  username: string;
  preferences: IUserPreferences;
  profile: ILearningProfile;
  strategy: ConcreteStrategy;
  helpful: boolean;
}): Promise<void> {
  const { userId, username, preferences, profile, strategy, helpful } = params;
  const key = STRATEGY_TO_EVIDENCE_KEY[strategy];

  if (helpful) {
    profile.strategyEvidence[key] = (profile.strategyEvidence[key] ?? 0) + 1;
  } else if ((profile.strategyEvidence[key] ?? 0) > 0) {
    profile.strategyEvidence[key] -= 1;
  }

  await profile.save();

  await syncPersonaFromProfile({
    userId,
    username,
    knowledgeLevel: preferences.knowledgeLevel,
    preferredLanguage: preferences.preferredLanguage,
    preferredExplanationStyle: preferences.preferredExplanationStyle,
    explanationDepth: preferences.explanationDepth,
    learningSpeed: profile.learningSpeed,
    masteredConcepts: profile.masteredConcepts,
    weakConcepts: profile.revisionConcepts,
    mistakes: profile.commonMistakes,
    historyEntry: `Feedback: ${strategy} was marked ${helpful ? 'helpful' : 'less helpful'}.`,
    recommendations: [
      `Prioritize ${helpful ? strategy : 'adaptive'} explanations based on student feedback.`,
    ],
  });
}
