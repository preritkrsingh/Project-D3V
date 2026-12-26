import test from 'node:test';
import assert from 'node:assert/strict';
import { SQL_ROADMAP } from './roadmaps/sqlRoadmap';
import { ALL_CHAPTER_IDS_WITH_LESSONS, SQL_LESSONS, getAnyLessonByChapterId } from './allLessons';
import { CHAPTER_LESSONS } from './chapter1Lessons';

test('all 5 SQL Part 1 chapters have complete lessons, zero ASCII diagrams, and all 3 visual diagrams', () => {
  const part1 = SQL_ROADMAP[0];
  assert.equal(part1.id, 'sql-part-1-modeling');
  assert.equal(part1.chapters.length, 5);

  assert.equal(Object.keys(SQL_LESSONS).length, 5);
  assert.equal(Object.keys(CHAPTER_LESSONS).length, 120); // Core Java count stays untouched!

  const diagramVariants = new Set<string>();
  const asciiPattern = /[┌┐└┘├┤│▼▲]|──▶|────/;

  for (const ch of part1.chapters) {
    assert.ok(ALL_CHAPTER_IDS_WITH_LESSONS.has(ch.id), `Missing SQL lesson for ${ch.id}`);
    const lesson = getAnyLessonByChapterId(ch.id);
    assert.ok(lesson, `Lesson lookup failed for ${ch.id}`);
    assert.ok(lesson.summary.length > 60, `Summary too short for ${ch.id}`);
    assert.ok(lesson.readTime.includes('min read'), `Missing read time for ${ch.id}`);
    assert.ok(
      lesson.blocks.length >= 10,
      `Expected rich content blocks in ${ch.id}, got ${lesson.blocks.length}`
    );

    const headings = lesson.blocks.filter((b) => b.type === 'heading');
    assert.ok(headings.length >= 4, `Expected >= 4 headings in ${ch.id}, got ${headings.length}`);
    const headingIds = new Set(headings.map((h) => h.id));
    assert.equal(headingIds.size, headings.length, `Duplicate heading id in ${ch.id}`);

    assert.ok(lesson.blocks.some((b) => b.type === 'code' && b.language === 'sql'));
    assert.ok(lesson.blocks.some((b) => b.type === 'qa'));

    for (const block of lesson.blocks) {
      if (block.type === 'diagram') diagramVariants.add(block.variant);
      if (block.type === 'code') {
        assert.ok(!asciiPattern.test(block.code), `Found ASCII diagram in ${ch.id}`);
      }
    }
  }

  assert.deepEqual(
    [...diagramVariants].sort(),
    ['sql-fk-actions', 'sql-keys-hierarchy', 'sql-normalization-steps']
  );
});
