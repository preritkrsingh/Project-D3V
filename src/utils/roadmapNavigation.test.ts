import test from 'node:test';
import assert from 'node:assert/strict';
import { JAVA_ROADMAP } from '../data/javaRoadmap';
import {
  filterPartsByLevel,
  getPartNeighbors,
  getPartStats,
  getRoadmapStats,
  getShortPartTitle,
  searchRoadmap,
} from './roadmapNavigation';

test('Java roadmap contains 15 complete chapters and 141 sequential focused sub-chapters', () => {
  assert.equal(JAVA_ROADMAP.length, 15);
  const stats = getRoadmapStats(JAVA_ROADMAP);
  assert.equal(stats.chapterCount, 141);
  assert.ok(stats.subtopicCount > 550);

  let expected = 1;
  const seenIds = new Set<string>();
  for (const part of JAVA_ROADMAP) {
    for (const ch of part.chapters) {
      assert.equal(ch.number, expected);
      assert.equal(seenIds.has(ch.id), false);
      assert.ok(ch.subtopics.length >= 3);
      assert.ok(ch.subtopics.length <= 5, `Sub-chapter ${ch.number} too large: ${ch.subtopics.length}`);
      seenIds.add(ch.id);
      expected += 1;
    }
  }
});

test('getPartStats reports level counts, short titles, and neighbors cleanly', () => {
  const first = JAVA_ROADMAP[0];
  const last = JAVA_ROADMAP[JAVA_ROADMAP.length - 1];

  const firstStats = getPartStats(first);
  assert.equal(firstStats.chapterCount, 12);
  assert.deepEqual(firstStats.levels, ['Core']);
  assert.equal(firstStats.levelCounts.Core, 12);

  assert.equal(getShortPartTitle(first), 'Foundations & Syntax');
  assert.equal(getShortPartTitle(JAVA_ROADMAP[13]), 'JDBC & Data Access');

  assert.equal(getPartNeighbors(JAVA_ROADMAP, first.id).prev, null);
  assert.equal(getPartNeighbors(JAVA_ROADMAP, last.id).next, null);
  assert.equal(getPartNeighbors(JAVA_ROADMAP, JAVA_ROADMAP[1].id).prev?.id, first.id);
});

test('searchRoadmap finds newly added Java topics and attaches matched subtopic snippet', () => {
  const gathererHits = searchRoadmap(JAVA_ROADMAP, 'windowSliding');
  assert.equal(gathererHits.length > 0, true);
  assert.equal(gathererHits[0].chapter.id, 'ch-81-stream-gatherers');
  assert.ok(gathererHits[0].matchedSubtopic?.includes('windowSliding'));

  const ffmHits = searchRoadmap(JAVA_ROADMAP, 'MemorySegment');
  assert.equal(ffmHits.some((h) => h.chapter.id === 'ch-127-ffm-api'), true);

  const classFileHits = searchRoadmap(JAVA_ROADMAP, 'Class-File API');
  assert.equal(classFileHits.some((h) => h.chapter.id === 'ch-124-dynamic-proxies'), true);

  const compactHeaderHits = searchRoadmap(JAVA_ROADMAP, 'Compact Object Headers');
  assert.equal(compactHeaderHits.some((h) => h.chapter.id === 'ch-111-object-headers'), true);

  assert.equal(searchRoadmap(JAVA_ROADMAP, '   ').length, 0);
});

test('filterPartsByLevel filters chapters and drops empty parts', () => {
  const modern = filterPartsByLevel(JAVA_ROADMAP, 'Modern');
  assert.ok(modern.length > 0);
  assert.ok(modern.length < JAVA_ROADMAP.length);
  for (const part of modern) {
    assert.ok(part.chapters.every((c) => c.level === 'Modern'));
  }

  assert.equal(filterPartsByLevel(JAVA_ROADMAP, 'All').length, JAVA_ROADMAP.length);
});
