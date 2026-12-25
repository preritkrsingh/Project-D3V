import type { ChapterLesson } from '../types/notes';
import { LESSONS_01_02 } from './chapter1/lessons01_02';
import { LESSONS_03_04 } from './chapter1/lessons03_04';
import { LESSONS_05_06 } from './chapter1/lessons05_06';
import { LESSONS_07_08 } from './chapter1/lessons07_08';
import { LESSONS_09_10 } from './chapter1/lessons09_10';
import { LESSONS_11_12 } from './chapter1/lessons11_12';

import { LESSONS_13_14 } from './chapter2/lessons13_14';
import { LESSONS_15_16 } from './chapter2/lessons15_16';
import { LESSONS_17_18 } from './chapter2/lessons17_18';
import { LESSONS_19_20 } from './chapter2/lessons19_20';
import { LESSONS_21_22 } from './chapter2/lessons21_22';
import { LESSONS_23_24_25 } from './chapter2/lessons23_24_25';

import { LESSONS_26_27 } from './chapter3/lessons26_27';
import { LESSONS_28_29 } from './chapter3/lessons28_29';
import { LESSONS_30_31 } from './chapter3/lessons30_31';
import { LESSONS_32_33 } from './chapter3/lessons32_33';
import { LESSONS_34_35 } from './chapter3/lessons34_35';

import { LESSONS_36_37 } from './chapter4/lessons36_37';
import { LESSONS_38_39 } from './chapter4/lessons38_39';
import { LESSONS_40_41 } from './chapter4/lessons40_41';
import { LESSONS_42_43 } from './chapter4/lessons42_43';
import { LESSONS_44_45_46 } from './chapter4/lessons44_45_46';

import { LESSONS_47_48 } from './chapter5/lessons47_48';
import { LESSONS_49_50 } from './chapter5/lessons49_50';
import { LESSONS_51_52_53 } from './chapter5/lessons51_52_53';

import { LESSONS_54_55 } from './chapter6/lessons54_55';
import { LESSONS_56_57 } from './chapter6/lessons56_57';
import { LESSONS_58_59 } from './chapter6/lessons58_59';

import { LESSONS_60_62 } from './chapter7/lessons60_62';
import { LESSONS_63_66 } from './chapter7/lessons63_66';
import { LESSONS_67_69 } from './chapter7/lessons67_69';
import { LESSONS_70_72 } from './chapter7/lessons70_72';

import { LESSONS_73_75 } from './chapter8/lessons73_75';
import { LESSONS_76_78 } from './chapter8/lessons76_78';
import { LESSONS_79_80 } from './chapter8/lessons79_80';
import { LESSONS_81_82 } from './chapter8/lessons81_82';

import { LESSONS_83_85 } from './chapter9/lessons83_85';
import { LESSONS_86_88 } from './chapter9/lessons86_88';
import { LESSONS_90_92 } from './chapter9/lessons90_92';

import { LESSONS_94_97 } from './chapter10/lessons94_97';
import { LESSONS_98_100 } from './chapter10/lessons98_100';
import { LESSONS_102_104 } from './chapter10/lessons102_104';
import { LESSONS_105_108 } from './chapter10/lessons105_108';

import { LESSONS_109_111 } from './chapter11/lessons109_111';
import { LESSONS_112_114 } from './chapter11/lessons112_114';
import { LESSONS_115_117 } from './chapter11/lessons115_117';
import { LESSONS_118_119 } from './chapter11/lessons118_119';

import { LESSONS_121_122 } from './chapter12/lessons121_122';
import { LESSONS_123_124 } from './chapter12/lessons123_124';
import { LESSONS_125_127 } from './chapter12/lessons125_127';

export const CHAPTER1_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_01_02,
  ...LESSONS_03_04,
  ...LESSONS_05_06,
  ...LESSONS_07_08,
  ...LESSONS_09_10,
  ...LESSONS_11_12,
};

export const CHAPTER2_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_13_14,
  ...LESSONS_15_16,
  ...LESSONS_17_18,
  ...LESSONS_19_20,
  ...LESSONS_21_22,
  ...LESSONS_23_24_25,
};

export const CHAPTER3_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_26_27,
  ...LESSONS_28_29,
  ...LESSONS_30_31,
  ...LESSONS_32_33,
  ...LESSONS_34_35,
};

export const CHAPTER4_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_36_37,
  ...LESSONS_38_39,
  ...LESSONS_40_41,
  ...LESSONS_42_43,
  ...LESSONS_44_45_46,
};

export const CHAPTER5_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_47_48,
  ...LESSONS_49_50,
  ...LESSONS_51_52_53,
};

export const CHAPTER6_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_54_55,
  ...LESSONS_56_57,
  ...LESSONS_58_59,
};

export const CHAPTER7_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_60_62,
  ...LESSONS_63_66,
  ...LESSONS_67_69,
  ...LESSONS_70_72,
};

export const CHAPTER8_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_73_75,
  ...LESSONS_76_78,
  ...LESSONS_79_80,
  ...LESSONS_81_82,
};

export const CHAPTER9_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_83_85,
  ...LESSONS_86_88,
  ...LESSONS_90_92,
};

export const CHAPTER10_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_94_97,
  ...LESSONS_98_100,
  ...LESSONS_102_104,
  ...LESSONS_105_108,
};

export const CHAPTER11_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_109_111,
  ...LESSONS_112_114,
  ...LESSONS_115_117,
  ...LESSONS_118_119,
};

export const CHAPTER12_LESSONS: Record<string, ChapterLesson> = {
  ...LESSONS_121_122,
  ...LESSONS_123_124,
  ...LESSONS_125_127,
};

export const CHAPTER_LESSONS: Record<string, ChapterLesson> = {
  ...CHAPTER1_LESSONS,
  ...CHAPTER2_LESSONS,
  ...CHAPTER3_LESSONS,
  ...CHAPTER4_LESSONS,
  ...CHAPTER5_LESSONS,
  ...CHAPTER6_LESSONS,
  ...CHAPTER7_LESSONS,
  ...CHAPTER8_LESSONS,
  ...CHAPTER9_LESSONS,
  ...CHAPTER10_LESSONS,
  ...CHAPTER11_LESSONS,
  ...CHAPTER12_LESSONS,
};

export const CHAPTER_IDS_WITH_LESSONS: ReadonlySet<string> = new Set(
  Object.keys(CHAPTER_LESSONS)
);

export function getLessonByChapterId(chapterId: string | null): ChapterLesson | null {
  if (!chapterId) return null;
  return CHAPTER_LESSONS[chapterId] ?? null;
}
