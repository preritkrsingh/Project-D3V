import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { FontScale, ReadingWidth, RoadmapPart } from '../types/notes';
import type { RoadmapTrackConfig } from '../data/roadmaps/registry';
import { getPartStats, getShortPartTitle } from '../utils/roadmapNavigation';
import { RichInlineText } from './RichInlineText';

type LevelFilter = 'All' | 'Core' | 'Intermediate' | 'Advanced' | 'Modern';

interface JavaRoadmapViewProps {
  activeTrack: RoadmapTrackConfig;
  trackIndex: number;
  totalTracks: number;
  prevTrack: RoadmapTrackConfig | null;
  nextTrack: RoadmapTrackConfig | null;
  parts: RoadmapPart[];
  totalParts: number;
  totalChapters: number;
  totalSubtopics: number;
  chaptersWithLessons: ReadonlySet<string>;
  levelFilter: LevelFilter;
  fontScale: FontScale;
  readingWidth: ReadingWidth;
  onSelectTrack: (trackId: RoadmapTrackConfig['id']) => void;
  onChangeLevel: (level: LevelFilter) => void;
  onOpenPart: (partId: string) => void;
  onStartChapterOne: () => void;
}

const LEVELS: LevelFilter[] = ['All', 'Core', 'Intermediate', 'Advanced', 'Modern'];

export function JavaRoadmapView({
  activeTrack,
  trackIndex,
  totalTracks,
  prevTrack,
  nextTrack,
  parts,
  totalParts,
  totalChapters,
  totalSubtopics,
  chaptersWithLessons,
  levelFilter,
  fontScale,
  readingWidth,
  onSelectTrack,
  onChangeLevel,
  onOpenPart,
  onStartChapterOne,
}: JavaRoadmapViewProps) {
  const partsWithLessonsCount = parts.filter((p) =>
    p.chapters.some((ch) => chaptersWithLessons.has(ch.id))
  ).length;
  const focusGuide = activeTrack.focusGuide;
  const measureClass =
    readingWidth === 'focused'
      ? 'max-w-[740px]'
      : readingWidth === 'wide'
        ? 'max-w-[1040px]'
        : 'max-w-[900px]';

  const cardTitleSize =
    fontScale === 'large'
      ? 'text-[18px]'
      : fontScale === 'small'
        ? 'text-[15.5px]'
        : 'text-[16.5px]';

  const previewSize =
    fontScale === 'large'
      ? 'text-[14px]'
      : fontScale === 'small'
        ? 'text-[12.5px]'
        : 'text-[13px]';

  return (
    <article className={`mx-auto w-full px-5 sm:px-10 lg:px-12 py-8 sm:py-12 ${measureClass}`}>
      {/* Clean Editorial Masthead directly on canvas (no boxed card or top stripe) */}
      <header
        id="overview"
        className="scroll-mt-28 pb-8 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-2.5 min-w-0">
            <div className="text-[12px] font-mono-tabular font-semibold text-[var(--accent)]">
              Step {String(trackIndex + 1).padStart(2, '0')} of {totalTracks}
            </div>

            <h1
              className="font-display text-[34px] sm:text-[42px] font-semibold leading-[1.1] text-[var(--text-primary)]"
              style={{ textWrap: 'balance' }}
            >
              {activeTrack.title}
            </h1>

            <p className="text-[13px] font-mono-tabular text-[var(--text-muted)]">
              {totalParts} parts · {totalChapters} sub-chapters · {totalSubtopics} topics ·{' '}
              {activeTrack.tagline}
            </p>
          </div>

          <button
            type="button"
            onClick={onStartChapterOne}
            className="px-4 py-2 text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer theme-btn-primary whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{partsWithLessonsCount > 0 ? 'Read Part 01' : 'Open Part 01'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Functional Level Filter Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap items-center gap-0.5 p-1 border"
            style={{
              backgroundColor: 'var(--bg-sidebar)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-control)',
            }}
            role="group"
            aria-label="Filter chapters by level"
          >
            {LEVELS.map((level) => {
              const isActive = levelFilter === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onChangeLevel(level)}
                  className={`px-2.5 sm:px-3 py-1.5 text-[11.5px] sm:text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'theme-btn-primary font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                  style={{ borderRadius: 'calc(var(--radius-control) - 2px)' }}
                >
                  {level}
                </button>
              );
            })}
          </div>

          {levelFilter !== 'All' && (
            <button
              type="button"
              onClick={() => onChangeLevel('All')}
              className="px-3 py-1.5 text-xs font-medium cursor-pointer theme-btn-secondary whitespace-nowrap"
            >
              Show all
            </button>
          )}
        </div>
      </header>

      {/* Focus vs Avoid quick guide per track */}
      {focusGuide && levelFilter === 'All' && (
        <section
          aria-label="What to focus on and what to avoid"
          className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div
            className="p-4 border space-y-2"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <h2 className="text-[12.5px] font-semibold text-[var(--accent)]">
              Focus First (Highest ROI)
            </h2>
            <ul className="space-y-1 text-[12.5px] text-[var(--text-primary)] list-disc pl-4 leading-relaxed">
              {focusGuide.focusFirst.map((item) => (
                <li key={item}><RichInlineText text={item} /></li>
              ))}
            </ul>
            <p className="pt-1 text-[11.5px] text-[var(--text-secondary)]">
              <strong>Next:</strong> <RichInlineText text={focusGuide.learnNext.join(' · ')} />
            </p>
          </div>

          <div
            className="p-4 border space-y-2"
            style={{
              backgroundColor: 'var(--bg-code)',
              borderColor: 'var(--border-strong)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <h2 className="text-[12.5px] font-semibold text-[var(--code-keyword)]">
              Avoid / Skip Early
            </h2>
            <ul className="space-y-1 text-[12.5px] text-[var(--text-secondary)] list-disc pl-4 leading-relaxed">
              {focusGuide.avoid.map((item) => (
                <li key={item}><RichInlineText text={item} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Curriculum Chapter Grid */}
      <section className="mt-8" aria-label={`${activeTrack.navLabel} roadmap parts`}>
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-[13px] font-medium text-[var(--text-muted)]">
            {levelFilter === 'All'
              ? partsWithLessonsCount > 0
                ? `${partsWithLessonsCount} of ${totalParts} parts contain full detailed lessons. Remaining parts are structured outlines.`
                : `${totalParts} structured parts (${totalChapters} sub-chapters · ${totalSubtopics} topics) — ordered for ${activeTrack.navLabel} mastery.`
              : `${levelFilter} parts (${parts.length})`}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {parts.map((part) => {
            const pStats = getPartStats(part);
            const shortTitle = getShortPartTitle(part);
            const previewItems = part.chapters.slice(0, 4);
            const remaining = Math.max(0, part.chapters.length - previewItems.length);
            const hasLessons = part.chapters.some((ch) => chaptersWithLessons.has(ch.id));

            return (
              <button
                key={part.id}
                id={part.id}
                type="button"
                onClick={() => onOpenPart(part.id)}
                className="group flex flex-col justify-between text-left p-5 border cursor-pointer scroll-mt-28 theme-surface theme-card-interactive"
              >
                <div className="w-full">
                  <div className="flex items-baseline justify-between gap-3 text-[12px]">
                    <span className="font-mono-tabular font-semibold text-[var(--accent)]">
                      {String(part.partNumber).padStart(2, '0')}
                    </span>

                    <span className="font-mono-tabular text-[var(--text-muted)]">
                      {pStats.chapterCount} sub-chapters · {pStats.subtopicCount} topics
                    </span>
                  </div>

                  <h3
                    className={`mt-2.5 font-display font-semibold text-[var(--text-primary)] leading-snug group-hover:text-[var(--accent)] transition-colors ${cardTitleSize}`}
                  >
                    {shortTitle}
                  </h3>

                  <p className={`mt-2 text-[var(--text-secondary)] leading-relaxed ${previewSize}`}>
                    {previewItems.map((ch, idx) => (
                      <span key={ch.id}>
                        {ch.title}
                        {idx < previewItems.length - 1 && (
                          <span className="mx-1.5 text-[var(--text-muted)] opacity-50" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                    {remaining > 0 && (
                      <span className="ml-1.5 font-mono-tabular text-[11.5px] text-[var(--text-muted)]">
                        +{remaining} more
                      </span>
                    )}
                  </p>
                </div>

                <div
                  className="w-full mt-5 pt-3 border-t flex items-center justify-between gap-3 text-[12px]"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span className="text-[var(--text-muted)] truncate">
                    {hasLessons ? 'Full notes available' : pStats.levels.join(' · ')}
                  </span>

                  <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                    <span>{hasLessons ? 'Read lessons' : 'Open outline'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Previous / Next navigation across the 16-track sequence */}
        {(prevTrack || nextTrack) && (
          <div
            className="mt-8 pt-6 border-t flex flex-wrap items-center justify-between gap-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {prevTrack ? (
              <button
                type="button"
                onClick={() => onSelectTrack(prevTrack.id)}
                className="px-4 py-2 text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer theme-btn-secondary"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous: {prevTrack.navLabel}</span>
              </button>
            ) : (
              <span />
            )}

            {nextTrack && (
              <button
                type="button"
                onClick={() => onSelectTrack(nextTrack.id)}
                className="px-4 py-2 text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer theme-btn-secondary"
              >
                <span>Next: {nextTrack.navLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </section>
    </article>
  );
}
