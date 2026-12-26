import { ArrowLeft, ArrowRight, ChevronLeft } from 'lucide-react';
import type { FontScale, ReadingWidth, RoadmapPart } from '../types/notes';
import { getAnyLessonByChapterId as getLessonByChapterId } from '../data/allLessons';
import { getPartStats, getShortPartTitle } from '../utils/roadmapNavigation';

type LevelFilter = 'All' | 'Core' | 'Intermediate' | 'Advanced' | 'Modern';

interface BigTopicChapterViewProps {
  part: RoadmapPart;
  totalParts: number;
  prevPart: RoadmapPart | null;
  nextPart: RoadmapPart | null;
  activeChapterId: string | null;
  levelFilter: LevelFilter;
  fontScale: FontScale;
  readingWidth: ReadingWidth;
  onChangeLevel: (level: LevelFilter) => void;
  onBackToOverview: () => void;
  onOpenPart: (partId: string) => void;
  onSelectChapter: (chapterId: string, partId: string) => void;
}

export function BigTopicChapterView({
  part,
  totalParts,
  prevPart,
  nextPart,
  activeChapterId,
  levelFilter,
  fontScale,
  readingWidth,
  onChangeLevel,
  onBackToOverview,
  onOpenPart,
  onSelectChapter,
}: BigTopicChapterViewProps) {
  const measureClass =
    readingWidth === 'focused'
      ? 'max-w-[700px]'
      : readingWidth === 'wide'
        ? 'max-w-[980px]'
        : 'max-w-[840px]';

  const titleSizeClass =
    fontScale === 'large'
      ? 'text-[18.5px]'
      : fontScale === 'small'
        ? 'text-[15.5px]'
        : 'text-[16.5px]';

  const subtopicSizeClass =
    fontScale === 'large'
      ? 'text-[14.5px]'
      : fontScale === 'small'
        ? 'text-[12.5px]'
        : 'text-[13.5px]';

  const stats = getPartStats(part);
  const shortTitle = getShortPartTitle(part);
  const availableLevels: LevelFilter[] = ['All', ...stats.levels];
  const hasFullLessons = part.chapters.some((ch) => Boolean(getLessonByChapterId(ch.id)));

  const visibleChapters =
    levelFilter === 'All'
      ? part.chapters
      : part.chapters.filter((ch) => ch.level === levelFilter);

  const levelSummary = stats.levels
    .map((lvl) => `${stats.levelCounts[lvl] ?? 0} ${lvl}`)
    .join(' · ');

  return (
    <article className={`mx-auto w-full px-5 sm:px-10 lg:px-12 py-8 sm:py-12 ${measureClass}`}>
      {/* Breadcrumb back */}
      <div className="mb-6">
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium cursor-pointer theme-btn-secondary whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>All {totalParts} chapters</span>
        </button>
      </div>

      {/* Editorial Chapter Header directly on canvas */}
      <header
        id="chapter-overview"
        className="scroll-mt-28 pb-7 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="text-[12.5px] font-mono-tabular text-[var(--accent)]">
              Chapter {String(part.partNumber).padStart(2, '0')} of {totalParts}
            </div>

            <h1
              className="font-display text-[30px] sm:text-[38px] font-semibold leading-[1.12] text-[var(--text-primary)]"
              style={{ textWrap: 'balance' }}
            >
              {shortTitle}
            </h1>

            <p className="text-[13px] font-mono-tabular text-[var(--text-muted)]">
              {stats.chapterCount} sub-chapters · {stats.subtopicCount} topics ·{' '}
              {hasFullLessons ? 'Detailed notes' : 'Roadmap outline'}
              {levelSummary ? ` · ${levelSummary}` : ''}
            </p>
          </div>

          {hasFullLessons && part.chapters[0] && (
            <button
              type="button"
              onClick={() => onSelectChapter(part.chapters[0].id, part.id)}
              className="px-4 py-2 text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer theme-btn-primary whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>Start Lesson 01</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Scoped Level Filter */}
        {stats.levels.length > 1 && (
          <div className="mt-6">
            <div
              className="inline-flex flex-wrap items-center gap-0.5 p-1 border"
              style={{
                backgroundColor: 'var(--bg-sidebar)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--radius-control)',
              }}
              role="group"
              aria-label="Filter sub-chapters by level"
            >
              {availableLevels.map((level) => {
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
          </div>
        )}
      </header>

      {/* Sub-chapter List */}
      <div className="mt-8 space-y-4">
        {visibleChapters.map((chapter) => {
          const isHighlighted = activeChapterId === chapter.id;
          const lesson = getLessonByChapterId(chapter.id);

          return (
            <section
              key={chapter.id}
              id={chapter.id}
              className="overflow-hidden border scroll-mt-28 transition-colors theme-surface"
              style={{
                borderColor: isHighlighted ? 'var(--accent)' : 'var(--border-subtle)',
                boxShadow: isHighlighted
                  ? '0 0 0 1px var(--accent), var(--shadow-card)'
                  : 'var(--shadow-card)',
              }}
            >
              <button
                type="button"
                onClick={() => onSelectChapter(chapter.id, part.id)}
                className="w-full px-5 sm:px-6 py-4 text-left flex items-start justify-between gap-4 cursor-pointer hover:bg-[var(--bg-surface-hover)] transition-colors border-b"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="min-w-0 space-y-1">
                  <h2
                    className={`font-display font-semibold text-[var(--text-primary)] leading-snug flex items-baseline gap-2.5 min-w-0 ${titleSizeClass}`}
                  >
                    <span className="font-mono-tabular text-[13px] font-medium text-[var(--accent)] shrink-0">
                      {String(chapter.number).padStart(2, '0')}
                    </span>
                    <span className="min-w-0">{chapter.title}</span>
                  </h2>

                  {lesson && (
                    <p className="text-[13px] text-[var(--text-muted)] leading-relaxed pl-7">
                      {lesson.summary}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0 pt-0.5">
                  <span className="hidden sm:inline text-[12px] text-[var(--text-muted)]">
                    {lesson ? lesson.readTime : chapter.level}
                  </span>
                  {lesson && (
                    <span className="px-2.5 py-1 text-[12px] font-medium inline-flex items-center gap-1 theme-btn-secondary whitespace-nowrap">
                      <span>Read</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </button>

              <ul className="px-5 sm:px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {chapter.subtopics.map((topic, idx) => (
                  <li
                    key={topic}
                    className={`flex items-baseline gap-2.5 text-[var(--text-secondary)] leading-snug ${subtopicSizeClass}`}
                  >
                    <span
                      className="font-mono-tabular text-[11px] text-[var(--text-muted)] shrink-0"
                      aria-hidden="true"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Previous / Next Big Chapter Navigation */}
      <nav
        aria-label="Chapter pagination"
        className="mt-10 pt-6 border-t grid grid-cols-1 sm:grid-cols-2 gap-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {prevPart ? (
          <button
            type="button"
            onClick={() => onOpenPart(prevPart.id)}
            className="group p-4 border text-left flex flex-col gap-1.5 cursor-pointer theme-surface theme-card-interactive"
          >
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)]">
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Previous · Chapter {prevPart.partNumber}</span>
            </span>
            <span className="font-display text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
              {getShortPartTitle(prevPart)}
            </span>
          </button>
        ) : (
          <div />
        )}

        {nextPart ? (
          <button
            type="button"
            onClick={() => onOpenPart(nextPart.id)}
            className="group p-4 border text-right flex flex-col items-end gap-1.5 cursor-pointer theme-surface theme-card-interactive"
          >
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)]">
              <span>Next · Chapter {nextPart.partNumber}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="font-display text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
              {getShortPartTitle(nextPart)}
            </span>
          </button>
        ) : (
          <div />
        )}
      </nav>
    </article>
  );
}
