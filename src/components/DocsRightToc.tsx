import type { RoadmapPart } from '../types/notes';
import { getShortPartTitle } from '../utils/roadmapNavigation';

export interface TocHeading {
  id: string;
  label: string;
  prefix?: string;
}

interface DocsRightTocProps {
  parts: RoadmapPart[];
  selectedPart: RoadmapPart | null;
  lessonHeadings: TocHeading[] | null;
  activeAnchorId: string;
  visible: boolean;
  onJumpToPart: (partId: string) => void;
  onJumpToAnchor: (anchorId: string) => void;
  onJumpToTop: () => void;
}

export function DocsRightToc({
  parts,
  selectedPart,
  lessonHeadings,
  activeAnchorId,
  visible,
  onJumpToPart,
  onJumpToAnchor,
  onJumpToTop,
}: DocsRightTocProps) {
  if (!visible) return null;

  const isLessonMode = Boolean(lessonHeadings && lessonHeadings.length > 0);
  const topAnchorId = isLessonMode
    ? 'lesson-top'
    : selectedPart
      ? 'chapter-overview'
      : 'overview';

  const heading = isLessonMode
    ? 'On this page'
    : selectedPart
      ? 'In this chapter'
      : 'Chapters';

  return (
    <aside
      className="hidden xl:block w-58 shrink-0 sticky top-[97px] h-[calc(100vh-97px)] border-l overflow-y-auto px-5 py-7 theme-chrome-sidebar"
      aria-label="On this page"
    >
      <div className="text-[12.5px] font-semibold text-[var(--text-primary)] mb-3">
        {heading}
      </div>

      <ul className="space-y-1 border-l" style={{ borderColor: 'var(--border-subtle)' }}>
        <li>
          <button
            type="button"
            onClick={onJumpToTop}
            className={`relative -ml-[1px] pl-3.5 py-0.5 text-left text-[12px] leading-snug transition-colors cursor-pointer w-full border-l ${
              activeAnchorId === topAnchorId
                ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Overview
          </button>
        </li>

        {isLessonMode
          ? lessonHeadings!.map((item) => {
              const isActive = activeAnchorId === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onJumpToAnchor(item.id)}
                    className={`relative -ml-[1px] pl-3.5 py-0.5 text-left text-[12px] leading-snug transition-colors cursor-pointer w-full border-l ${
                      isActive
                        ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                        : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })
          : selectedPart
            ? selectedPart.chapters.map((chapter) => {
                const isActive = activeAnchorId === chapter.id;
                return (
                  <li key={chapter.id}>
                    <button
                      type="button"
                      onClick={() => onJumpToAnchor(chapter.id)}
                      className={`relative -ml-[1px] pl-3.5 py-0.5 text-left text-[12px] leading-snug transition-colors cursor-pointer w-full border-l ${
                        isActive
                          ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                          : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="font-mono-tabular text-[11px] opacity-65 mr-1">
                        {chapter.number}.
                      </span>
                      {chapter.title}
                    </button>
                  </li>
                );
              })
            : parts.map((part) => (
                <li key={part.id}>
                  <button
                    type="button"
                    onClick={() => onJumpToPart(part.id)}
                    className="relative -ml-[1px] pl-3.5 py-0.5 text-left text-[12px] leading-snug transition-colors cursor-pointer w-full border-l border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <span className="font-mono-tabular text-[11px] opacity-65 mr-1">
                      {String(part.partNumber).padStart(2, '0')}
                    </span>
                    {getShortPartTitle(part)}
                  </button>
                </li>
              ))}
      </ul>
    </aside>
  );
}
