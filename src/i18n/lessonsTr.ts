import type { LessonDefinition } from '../types';
import { LESSONS_TR_PART1 } from './lessonsTrPart1';
import { LESSONS_TR_PART2 } from './lessonsTrPart2';
import { LESSONS_TR_PART3 } from './lessonsTrPart3';
import type { Locale } from './types';

const ALL_LESSONS_TR = {
  ...LESSONS_TR_PART1,
  ...LESSONS_TR_PART2,
  ...LESSONS_TR_PART3,
};

export function getLocalizedLesson(lesson: LessonDefinition, locale: Locale): LessonDefinition {
  if (locale !== 'tr') return lesson;
  const tr = ALL_LESSONS_TR[lesson.id];
  if (!tr) return lesson;

  return {
    ...lesson,
    constructTag: tr.constructTag ?? lesson.constructTag,
    title: tr.title,
    tierLabel: tr.tierLabel,
    summary: tr.summary,
    instructorBrief: tr.instructorBrief,
    stepByStepWalkthrough: lesson.stepByStepWalkthrough?.map((step, i) => ({
      ...step,
      ...(tr.stepByStepWalkthrough?.[i] ?? {}),
    })),
    whatMakesWhat: lesson.whatMakesWhat.map((item, i) => ({
      ...item,
      ...(tr.whatMakesWhat[i] ?? {}),
    })),
    deepDiveSections: lesson.deepDiveSections?.map((sec, i) => ({
      ...sec,
      ...(tr.deepDiveSections?.[i] ?? {}),
    })),
    syntaxReference: lesson.syntaxReference?.map((ref, i) => ({
      ...ref,
      ...(tr.syntaxReference?.[i] ?? {}),
    })),
    commonMistakes: lesson.commonMistakes?.map((m, i) => ({
      ...m,
      ...(tr.commonMistakes?.[i] ?? {}),
    })),
    keyTakeaways: tr.keyTakeaways,
    examples: lesson.examples.map((ex, i) => ({
      ...ex,
      ...(tr.examples[i] ?? {}),
    })),
    knowledgeCheck: lesson.knowledgeCheck?.map((q, i) => ({
      ...q,
      ...(tr.knowledgeCheck?.[i] ?? {}),
    })),
  };
}
