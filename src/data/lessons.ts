import type { LessonDefinition } from '../types';
import { LESSONS_UNIT_1_TO_2 } from './lessonsUnit1to2';
import { LESSONS_UNIT_3_TO_4 } from './lessonsUnit3to4';
import { LESSONS_UNIT_5_TO_8 } from './lessonsUnit5to8';
import { SQL_TICKETS } from './tickets';
import { CURRICULUM_UNITS } from './units';

const RAW_LESSONS: LessonDefinition[] = [
  ...LESSONS_UNIT_1_TO_2,
  ...LESSONS_UNIT_3_TO_4,
  ...LESSONS_UNIT_5_TO_8,
];

const LESSON_ORDER = new Map<string, number>(
  CURRICULUM_UNITS.flatMap((u) => u.lessonIds).map((id, idx) => [id, idx])
);

export const LESSONS: LessonDefinition[] = [...RAW_LESSONS]
  .sort((a, b) => (LESSON_ORDER.get(a.id) ?? 999) - (LESSON_ORDER.get(b.id) ?? 999))
  .map((lesson, idx) => ({
    ...lesson,
    number: idx + 1,
    relatedTicketIds: SQL_TICKETS.filter((ticket) => ticket.lessonId === lesson.id).map(
      (ticket) => ticket.id
    ),
  }));
