import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import type { RoadmapPart } from '../types/notes';
import type {
  CurriculumGroup,
  RoadmapTrackConfig,
  RoadmapTrackId,
} from '../data/roadmaps/registry';
import { getShortPartTitle } from '../utils/roadmapNavigation';

interface DocsLeftSidebarProps {
  tracks: RoadmapTrackConfig[];
  activeTrack: RoadmapTrackConfig;
  parts: RoadmapPart[];
  groups: CurriculumGroup[];
  selectedPartId: string | null;
  activeChapterId: string | null;
  chaptersWithLessons: ReadonlySet<string>;
  visibleDesktop: boolean;
  mobileOpen: boolean;
  onSwitchTrack: (track: RoadmapTrackId) => void;
  onSelectOverview: () => void;
  onSelectPart: (partId: string) => void;
  onSelectChapter: (chapterId: string, partId: string) => void;
  onCloseMobile: () => void;
}

export function DocsLeftSidebar({
  tracks,
  activeTrack,
  parts,
  groups,
  selectedPartId,
  activeChapterId,
  chaptersWithLessons,
  visibleDesktop,
  mobileOpen,
  onSwitchTrack,
  onSelectOverview,
  onSelectPart,
  onSelectChapter,
  onCloseMobile,
}: DocsLeftSidebarProps) {
  const [expandedParts, setExpandedParts] = useState<Record<string, boolean>>({
    'part-1-foundations': true,
  });
  const [sidebarQuery, setSidebarQuery] = useState('');

  const trimmedQuery = sidebarQuery.trim().toLowerCase();

  const isPartExpanded = (partId: string) => {
    if (trimmedQuery.length > 0) return true;
    return partId in expandedParts ? expandedParts[partId] : partId === selectedPartId;
  };

  const togglePartExpand = (partId: string) => {
    setExpandedParts((prev) => ({
      ...prev,
      [partId]: !isPartExpanded(partId),
    }));
  };

  const groupedParts = useMemo(() => {
    return groups.map((group) => {
      const items = parts
        .filter((p) => group.partNumbers.includes(p.partNumber))
        .map((part) => {
          if (!trimmedQuery) {
            return { part, matchingChapters: part.chapters };
          }
          const partMatch = part.title.toLowerCase().includes(trimmedQuery);
          const matchingChapters = partMatch
            ? part.chapters
            : part.chapters.filter(
                (ch) =>
                  ch.title.toLowerCase().includes(trimmedQuery) ||
                  ch.subtopics.some((st) => st.toLowerCase().includes(trimmedQuery))
              );
          if (partMatch || matchingChapters.length > 0) {
            return { part, matchingChapters };
          }
          return null;
        })
        .filter((entry): entry is { part: RoadmapPart; matchingChapters: RoadmapPart['chapters'] } =>
          Boolean(entry)
        );

      return { label: group.label, items };
    }).filter((g) => g.items.length > 0);
  }, [groups, parts, trimmedQuery]);

  const handleOpenPart = (partId: string) => {
    onSelectPart(partId);
    setExpandedParts((prev) => ({ ...prev, [partId]: true }));
    onCloseMobile();
  };

  const handleOpenChapter = (chapterId: string, partId: string) => {
    onSelectChapter(chapterId, partId);
    setExpandedParts((prev) => ({ ...prev, [partId]: true }));
    onCloseMobile();
  };

  const handleOverview = () => {
    onSelectOverview();
    onCloseMobile();
  };

  const content = (
    <div className="h-full w-72 shrink-0 border-r flex flex-col overflow-hidden theme-chrome-sidebar">
      {/* Mobile drawer header */}
      <div
        className="lg:hidden px-4 py-3 border-b flex items-center justify-between"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
          {activeTrack.navLabel} roadmap
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close Java chapters menu"
          className="p-1.5 cursor-pointer theme-btn-ghost"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Inline filter bar + Overview link */}
      <div
        className="px-3.5 pt-3.5 pb-3 border-b space-y-2.5 shrink-0"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <label className="block">
          <span className="sr-only">Switch technology roadmap</span>
          <select
            value={activeTrack.id}
            onChange={(e) => {
              onSwitchTrack(e.target.value as RoadmapTrackId);
              onCloseMobile();
            }}
            aria-label="Switch technology roadmap"
            className="w-full h-8 px-2.5 text-[12px] font-medium text-[var(--text-primary)] border theme-input cursor-pointer"
            style={{ borderRadius: 'var(--radius-control)' }}
          >
            {tracks.map((t, i) => (
              <option key={t.id} value={t.id}>
                {i + 1}. {t.navLabel} ({t.parts.length} parts)
              </option>
            ))}
          </select>
        </label>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder="Filter chapters..."
            aria-label="Filter chapters in sidebar"
            className="w-full h-8 pl-8 pr-7 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border theme-input"
            style={{ borderRadius: 'var(--radius-control)' }}
          />
          {sidebarQuery && (
            <button
              type="button"
              onClick={() => setSidebarQuery('')}
              aria-label="Clear chapter filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleOverview}
          className={`w-full px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors cursor-pointer flex items-center justify-between ${
            selectedPartId === null
              ? 'theme-btn-primary font-semibold'
              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
          }`}
          style={{ borderRadius: 'var(--radius-control)' }}
        >
          <span>All chapters</span>
          <span
            className={`font-mono-tabular text-[11px] ${
              selectedPartId === null ? 'opacity-85' : 'text-[var(--text-muted)]'
            }`}
          >
            {parts.length}
          </span>
        </button>
      </div>

      {/* Grouped Curriculum Tree */}
      <nav
        aria-label="Java curriculum chapters"
        className="flex-1 overflow-y-auto px-3.5 py-4 space-y-5"
      >
        {groupedParts.length === 0 ? (
          <div className="px-2 py-6 text-center text-[12.5px] text-[var(--text-muted)]">
            No chapters match “{sidebarQuery.trim()}”.
          </div>
        ) : (
          groupedParts.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="px-2 pb-1 text-[11.5px] font-medium text-[var(--text-muted)]">
                {group.label}
              </div>

              {group.items.map(({ part, matchingChapters }) => {
                const expanded = isPartExpanded(part.id);
                const isSelectedPart = selectedPartId === part.id;
                const shortTitle = getShortPartTitle(part);
                const hasNotes = part.chapters.some((ch) => chaptersWithLessons.has(ch.id));

                return (
                  <div key={part.id} className="space-y-0.5">
                    <div
                      className={`flex items-center transition-colors ${
                        isSelectedPart
                          ? 'bg-[var(--accent-soft)]'
                          : 'hover:bg-[var(--bg-surface-hover)]'
                      }`}
                      style={{ borderRadius: 'var(--radius-control)' }}
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenPart(part.id)}
                        className={`flex-1 min-w-0 pl-2 py-1.5 text-left text-[12.5px] leading-snug cursor-pointer flex items-baseline gap-2 ${
                          isSelectedPart
                            ? 'text-[var(--accent)] font-semibold'
                            : 'text-[var(--text-primary)] font-medium'
                        }`}
                      >
                        <span className="font-mono-tabular text-[11px] text-[var(--text-muted)] shrink-0">
                          {String(part.partNumber).padStart(2, '0')}
                        </span>
                        <span className="truncate flex-1">{shortTitle}</span>
                        {hasNotes && (
                          <span className="text-[10.5px] font-medium text-[var(--accent)] shrink-0">
                            Notes
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => togglePartExpand(part.id)}
                        aria-expanded={expanded}
                        aria-label={`${expanded ? 'Collapse' : 'Expand'} ${shortTitle} sub-chapters`}
                        className="p-1.5 mr-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                      >
                        {expanded ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {expanded && (
                      <ul
                        className="ml-4 pl-2.5 py-0.5 space-y-0.5 border-l"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        {matchingChapters.map((ch) => {
                          const isActive = ch.id === activeChapterId && isSelectedPart;

                          return (
                            <li key={ch.id}>
                              <button
                                type="button"
                                onClick={() => handleOpenChapter(ch.id, part.id)}
                                className={`w-full px-2 py-1 text-left text-[12px] leading-snug transition-colors cursor-pointer flex items-baseline gap-1.5 ${
                                  isActive
                                    ? 'text-[var(--accent)] font-semibold bg-[var(--accent-soft)] theme-aurora-active-nav'
                                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                                }`}
                                style={{ borderRadius: 'var(--radius-control)' }}
                              >
                                <span className="font-mono-tabular text-[10.5px] text-[var(--text-muted)] shrink-0">
                                  {ch.number}.
                                </span>
                                <span className="truncate">{ch.title}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </nav>
    </div>
  );

  return (
    <>
      {visibleDesktop && (
        <aside className="hidden lg:block sticky top-[97px] h-[calc(100vh-97px)] shrink-0">
          {content}
        </aside>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[2px] animate-backdrop-in"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full max-w-[85vw] shadow-2xl animate-drawer-left">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
