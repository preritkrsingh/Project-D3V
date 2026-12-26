import type { ChapterLesson } from '../types/notes';
import { CHAPTER_LESSONS } from './chapter1Lessons';
import { SQL_PART1_1_3 } from './sql/part1_1_3';
import { SQL_PART1_4_5 } from './sql/part1_4_5';

export const SQL_LESSONS: Record<string, ChapterLesson> = {
  ...SQL_PART1_1_3,
  ...SQL_PART1_4_5,
};

export const ALL_LESSONS: Record<string, ChapterLesson> = {
  ...CHAPTER_LESSONS,
  ...SQL_LESSONS,
};

export const ALL_CHAPTER_IDS_WITH_LESSONS: ReadonlySet<string> = new Set(
  Object.keys(ALL_LESSONS)
);

export function getAnyLessonByChapterId(chapterId: string | null): ChapterLesson | null {
  if (!chapterId) return null;
  return ALL_LESSONS[chapterId] ?? null;
}
