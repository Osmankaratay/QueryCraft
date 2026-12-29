import type { Challenge } from '../types';
import { CHALLENGES_TR_PART1, type ChallengeTrFields } from './challengesTrPart1';
import { CHALLENGES_TR_PART2 } from './challengesTrPart2';
import type { Locale } from './types';

const ALL_CHALLENGES_TR: Record<string, ChallengeTrFields> = {
  ...CHALLENGES_TR_PART1,
  ...CHALLENGES_TR_PART2,
};

export function getLocalizedChallenge(challenge: Challenge, locale: Locale): Challenge {
  if (locale !== 'tr') return challenge;
  const tr = ALL_CHALLENGES_TR[challenge.id];
  if (!tr) return challenge;

  return {
    ...challenge,
    title: tr.title,
    tierLabel: tr.tierLabel,
    topic: tr.topic,
    realWorldContext: tr.realWorldContext,
    prompt: tr.prompt,
    tutorGuide: tr.tutorGuide,
    hints: tr.hints,
  };
}
