import test from 'node:test';
import assert from 'node:assert/strict';
import { JAVA_ROADMAP } from './javaRoadmap';
import {
  CHAPTER10_LESSONS,
  CHAPTER_IDS_WITH_LESSONS,
  CHAPTER_LESSONS,
  getLessonByChapterId,
} from './chapter1Lessons';

test('all 14 Chapter 10 Concurrency & Multithreading sub-chapters have complete lessons, zero ASCII diagrams, and all 4 visual diagrams', () => {
  const part10 = JAVA_ROADMAP[9];
  assert.equal(part10.id, 'part-10-concurrency');
  assert.equal(part10.chapters.length, 14);

  assert.equal(Object.keys(CHAPTER10_LESSONS).length, 14);
  assert.equal(Object.keys(CHAPTER_LESSONS).length, 120);

  const diagramVariants = new Set<string>();
  const asciiPattern = /[┌┐└┘├┤│▼▲]|──▶|────/;

  for (const ch of part10.chapters) {
    assert.ok(CHAPTER_IDS_WITH_LESSONS.has(ch.id), `Missing lesson for ${ch.id}`);
    const lesson = getLessonByChapterId(ch.id);
    assert.ok(lesson, `Lesson lookup failed for ${ch.id}`);
    assert.ok(lesson.summary.length > 60, `Summary too short for ${ch.id}`);
    assert.ok(lesson.readTime.includes('min read'), `Missing read time for ${ch.id}`);
    assert.ok(
      lesson.blocks.length >= 10,
      `Expected rich content blocks in ${ch.id}, got ${lesson.blocks.length}`
    );

    const headings = lesson.blocks.filter((b) => b.type === 'heading');
    assert.ok(headings.length >= 4, `Expected at least 4 headings in ${ch.id}, got ${headings.length}`);
    const headingIds = new Set(headings.map((h) => h.id));
    assert.equal(headingIds.size, headings.length, `Duplicate heading id in ${ch.id}`);

    assert.ok(
      lesson.blocks.some((b) => b.type === 'code'),
      `Expected runnable code example in ${ch.id}`
    );
    assert.ok(
      lesson.blocks.some((b) => b.type === 'qa'),
      `Expected self-check Q&A in ${ch.id}`
    );

    for (const block of lesson.blocks) {
      if (block.type === 'diagram') {
        diagramVariants.add(block.variant);
      }
      if (block.type === 'code') {
        assert.ok(
          !asciiPattern.test(block.code),
          `Found leftover ASCII box diagram in ${ch.id}: ${block.title ?? ''}`
        );
      }
    }
  }

  assert.deepEqual(
    [...diagramVariants].sort(),
    [
      'jmm-happens-before',
      'thread-lifecycle-states',
      'threadpool-execution-flow',
      'virtual-threads-mounting',
    ]
  );
});
