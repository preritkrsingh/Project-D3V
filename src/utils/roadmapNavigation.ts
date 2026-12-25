import type { RoadmapChapter, RoadmapPart } from '../types/notes';

export function getRoadmapStats(parts: RoadmapPart[]): {
  partCount: number;
  chapterCount: number;
  subtopicCount: number;
} {
  let chapterCount = 0;
  let subtopicCount = 0;

  for (const part of parts) {
    chapterCount += part.chapters.length;
    for (const ch of part.chapters) {
      subtopicCount += ch.subtopics.length;
    }
  }

  return {
    partCount: parts.length,
    chapterCount,
    subtopicCount,
  };
}

export function getPartStats(part: RoadmapPart): {
  chapterCount: number;
  subtopicCount: number;
  levels: Array<'Core' | 'Intermediate' | 'Advanced' | 'Modern'>;
  levelCounts: Partial<Record<'Core' | 'Intermediate' | 'Advanced' | 'Modern', number>>;
} {
  let subtopicCount = 0;
  const levelCounts: Partial<Record<'Core' | 'Intermediate' | 'Advanced' | 'Modern', number>> = {};

  for (const ch of part.chapters) {
    subtopicCount += ch.subtopics.length;
    if (ch.level) {
      levelCounts[ch.level] = (levelCounts[ch.level] ?? 0) + 1;
    }
  }

  const order: Array<'Core' | 'Intermediate' | 'Advanced' | 'Modern'> = [
    'Core',
    'Intermediate',
    'Advanced',
    'Modern',
  ];

  return {
    chapterCount: part.chapters.length,
    subtopicCount,
    levels: order.filter((lvl) => (levelCounts[lvl] ?? 0) > 0),
    levelCounts,
  };
}

export function getShortPartTitle(part: RoadmapPart): string {
  const parts = part.title.split('·');
  if (parts.length < 2) return part.title;
  return parts.slice(1).join('·').trim();
}

export function getPartNeighbors(
  parts: RoadmapPart[],
  partId: string
): {
  prev: RoadmapPart | null;
  next: RoadmapPart | null;
} {
  const idx = parts.findIndex((p) => p.id === partId);
  if (idx === -1) return { prev: null, next: null };

  return {
    prev: idx > 0 ? parts[idx - 1] : null,
    next: idx < parts.length - 1 ? parts[idx + 1] : null,
  };
}

export interface RoadmapSearchHit {
  partId: string;
  partTitle: string;
  chapter: RoadmapChapter;
  matchedSubtopic?: string;
}

export function searchRoadmap(
  parts: RoadmapPart[],
  query: string
): RoadmapSearchHit[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const hits: RoadmapSearchHit[] = [];

  for (const part of parts) {
    for (const chapter of part.chapters) {
      const matchedSubtopic = chapter.subtopics.find((s) =>
        s.toLowerCase().includes(trimmed)
      );

      const haystack = [
        part.title,
        chapter.title,
        chapter.level ?? '',
        String(chapter.number),
        chapter.subtopics.join(' '),
      ]
        .join(' ')
        .toLowerCase();

      if (haystack.includes(trimmed)) {
        hits.push({
          partId: part.id,
          partTitle: part.title,
          chapter,
          matchedSubtopic,
        });
      }
    }
  }

  return hits.sort((a, b) => {
    const aTitle = a.chapter.title.toLowerCase().includes(trimmed) ? 0 : 1;
    const bTitle = b.chapter.title.toLowerCase().includes(trimmed) ? 0 : 1;
    return aTitle - bTitle || a.chapter.number - b.chapter.number;
  });
}

export function filterPartsByLevel(
  parts: RoadmapPart[],
  level: 'All' | 'Core' | 'Intermediate' | 'Advanced' | 'Modern'
): RoadmapPart[] {
  if (level === 'All') return parts;
  return parts
    .map((part) => ({
      ...part,
      chapters: part.chapters.filter((ch) => ch.level === level),
    }))
    .filter((part) => part.chapters.length > 0);
}
