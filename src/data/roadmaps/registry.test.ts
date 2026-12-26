import test from 'node:test';
import assert from 'node:assert/strict';
import { ROADMAP_TRACKS, getTrackById } from './registry';
import {
  filterPartsByLevel,
  getRoadmapStats,
  searchRoadmap,
} from '../../utils/roadmapNavigation';

test('ROADMAP_TRACKS matches the exact 16-technology full-stack Java learning sequence with unique IDs', () => {
  assert.equal(ROADMAP_TRACKS.length, 16);
  assert.deepEqual(
    ROADMAP_TRACKS.map((t) => t.id),
    [
      'java',
      'git-linux',
      'sql',
      'postgresql',
      'http-jdbc',
      'spring-boot',
      'jpa-flyway',
      'spring-security',
      'redis',
      'testing',
      'message-queues',
      'tailwind',
      'typescript',
      'react',
      'docker',
      'cicd-cloud',
    ]
  );

  const globalPartIds = new Set<string>();
  const globalChapterIds = new Set<string>();
  let totalParts = 0;
  let totalChapters = 0;
  let totalSubtopics = 0;

  for (const track of ROADMAP_TRACKS) {
    assert.ok(track.navLabel.length > 0 && track.navLabel.length <= 16, `navLabel too long: ${track.navLabel}`);
    assert.ok(track.title.length > 3);
    assert.ok(track.tagline.length > 10);

    const groupedNums = track.groups.flatMap((g) => g.partNumbers).sort((a, b) => a - b);
    const actualNums = track.parts.map((p) => p.partNumber);
    assert.deepEqual(groupedNums, actualNums, `Group mismatch in ${track.id}`);

    if (track.id !== 'java') {
      assert.ok(track.focusGuide, `Missing focusGuide on ${track.id}`);
      assert.ok(track.focusGuide.focusFirst.length >= 2);
      assert.ok(track.focusGuide.learnNext.length >= 1);
      assert.ok(track.focusGuide.avoid.length >= 2);
    }

    let expectedChNum = 1;
    track.parts.forEach((part, idx) => {
      assert.equal(part.partNumber, idx + 1, `Expected partNumber ${idx + 1} in ${track.id}`);
      assert.ok(!globalPartIds.has(part.id), `Duplicate part ID across tracks: ${part.id}`);
      globalPartIds.add(part.id);
      assert.ok(part.chapters.length >= 4, `Expected >= 4 chapters in ${part.id}`);

      for (const ch of part.chapters) {
        assert.equal(ch.number, expectedChNum++, `Unexpected chapter number on ${ch.id}`);
        assert.ok(!globalChapterIds.has(ch.id), `Duplicate chapter ID across tracks: ${ch.id}`);
        globalChapterIds.add(ch.id);
        assert.ok(
          ['Core', 'Intermediate', 'Advanced', 'Modern'].includes(ch.level ?? ''),
          `Invalid level on ${ch.id}: ${ch.level}`
        );
        assert.ok(ch.subtopics.length >= 3, `Expected >= 3 subtopics on ${ch.id}`);
      }
    });

    const stats = getRoadmapStats(track.parts);
    totalParts += stats.partCount;
    totalChapters += stats.chapterCount;
    totalSubtopics += stats.subtopicCount;
  }

  assert.equal(totalParts, 93);
  assert.equal(totalChapters, 455);
  assert.ok(totalSubtopics >= 1800, `Expected 1800+ topics, got ${totalSubtopics}`);
});

test('getTrackById, searchRoadmap, and filterPartsByLevel work across the 16 tracks', () => {
  assert.ok(searchRoadmap(getTrackById('http-jdbc').parts, 'jdbcclient').some((h) => h.chapter.id === 'hj-17-jdbcclient-api'));
  assert.ok(searchRoadmap(getTrackById('jpa-flyway').parts, 'expand-and-contract').some((h) => h.chapter.id === 'jf-22-expand-contract'));
  assert.ok(searchRoadmap(getTrackById('tailwind').parts, '@theme').some((h) => h.chapter.id === 'tw-2-v4-setup'));
  assert.ok(searchRoadmap(getTrackById('react').parts, 'tanstack').some((h) => h.chapter.id === 'rx-13-tanstack-query'));
  assert.ok(searchRoadmap(getTrackById('cicd-cloud').parts, 'oidc').some((h) => h.chapter.id === 'cc-7-oidc-secrets'));

  const modernTs = filterPartsByLevel(getTrackById('typescript').parts, 'Modern');
  assert.ok(modernTs.length >= 1);
  assert.ok(modernTs.every((p) => p.chapters.every((c) => c.level === 'Modern')));
});
