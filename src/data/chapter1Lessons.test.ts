import test from 'node:test';
import assert from 'node:assert/strict';
import { JAVA_ROADMAP } from './javaRoadmap';
import { CHAPTER1_LESSONS, CHAPTER_IDS_WITH_LESSONS, getLessonByChapterId } from './chapter1Lessons';

test('all 12 Chapter 1 sub-chapters have deep structured detailed lessons and proper learning order', () => {
  const part1 = JAVA_ROADMAP[0];
  assert.equal(part1.id, 'part-1-foundations');
  assert.equal(part1.chapters.length, 12);

  // Verify pedagogical ordering fixes
  const chIds = part1.chapters.map((c) => c.id);
  assert.ok(
    chIds.indexOf('ch-3-variables-scope-var') < chIds.indexOf('ch-4-primitives-types'),
    'Variables must be taught before primitive data types'
  );
  assert.ok(
    chIds.indexOf('ch-4-primitives-types') < chIds.indexOf('ch-5-unicode-char'),
    'Primitives must be taught before char/Unicode deep dive'
  );
  assert.ok(
    chIds.indexOf('ch-9-loops-jumps') < chIds.indexOf('ch-10-arrays'),
    'Core loops must be taught before arrays + for-each'
  );

  // Verify Part 2 ordering: Inheritance before Flexible Constructor Bodies (super())
  const part2Ids = JAVA_ROADMAP[1].chapters.map((c) => c.id);
  assert.ok(
    part2Ids.indexOf('ch-17-inheritance-composition') < part2Ids.indexOf('ch-18-flexible-constructors'),
    'Inheritance (super()) must be taught before Flexible Constructor Bodies'
  );

  // Verify Part 3 ordering: Wrapper Classes before Enums/Records/Pattern Matching
  const part3Ids = JAVA_ROADMAP[2].chapters.map((c) => c.id);
  assert.equal(part3Ids[0], 'ch-26-wrappers-boxing');

  for (const ch of part1.chapters) {
    assert.ok(CHAPTER_IDS_WITH_LESSONS.has(ch.id), `Missing lesson for ${ch.id}`);
    const lesson = getLessonByChapterId(ch.id);
    assert.ok(lesson, `Lesson lookup failed for ${ch.id}`);
    assert.ok(lesson.summary.length > 60, `Summary too short for ${ch.id}`);
    assert.ok(lesson.readTime.includes('min read'), `Missing read time for ${ch.id}`);
    assert.ok(lesson.blocks.length >= 10, `Expected deep content blocks in ${ch.id}, got ${lesson.blocks.length}`);

    const headings = lesson.blocks.filter((b) => b.type === 'heading');
    assert.ok(headings.length >= 5, `Expected thorough sections in ${ch.id}`);
    const headingIds = new Set(headings.map((h) => h.id));
    assert.equal(headingIds.size, headings.length, `Duplicate heading id in ${ch.id}`);

    const hasCode = lesson.blocks.some((b) => b.type === 'code');
    const hasQa = lesson.blocks.some((b) => b.type === 'qa');
    assert.ok(hasCode, `Expected runnable code examples in ${ch.id}`);
    assert.ok(hasQa, `Expected self-check Q&A in ${ch.id}`);
  }

  assert.equal(Object.keys(CHAPTER1_LESSONS).length, 12);

  const diagramVariants = new Set<string>();
  const asciiPattern = /[┌┐└┘├┤│▼▲]|──▶|────/;

  for (const lesson of Object.values(CHAPTER1_LESSONS)) {
    for (const block of lesson.blocks) {
      if (block.type === 'diagram') {
        diagramVariants.add(block.variant);
      }
      if (block.type === 'code') {
        assert.ok(
          !asciiPattern.test(block.code),
          `Found leftover ASCII box diagram in ${lesson.chapterId}: ${block.title ?? ''}`
        );
      }
    }
  }

  assert.deepEqual(
    [...diagramVariants].sort(),
    [
      'array-heap-layout',
      'call-stack-frames',
      'for-loop-flow',
      'jvm-memory-areas',
      'jvm-pipeline',
      'package-tree',
      'stack-vs-heap',
      'surrogate-pair',
      'twos-complement-wrap',
      'widening-ladder',
    ]
  );
});
