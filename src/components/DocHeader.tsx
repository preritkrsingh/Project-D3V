import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Menu,
  Moon,
  PanelLeft,
  PanelRight,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import type { AppearanceMode, RoadmapChapter, RoadmapPart } from '../types/notes';
import { getShortPartTitle, type RoadmapSearchHit } from '../utils/roadmapNavigation';
import type { TransitionOrigin } from '../utils/themeTransition';

interface DocHeaderProps {
  appearance: AppearanceMode;
  selectedPart: RoadmapPart | null;
  selectedLessonChapter: RoadmapChapter | null;
  activeThemeName: string;
  showLeftSidebar: boolean;
  showRightToc: boolean;
  searchQuery: string;
  searchHits: RoadmapSearchHit[];
  chaptersWithLessons: ReadonlySet<string>;
  readingProgress: number | null;
  onResetTop: () => void;
  onOpenPart: (partId: string) => void;
  onSelectChapterFromSearch: (chapterId: string, partId: string) => void;
  onSearchChange: (q: string) => void;
  onToggleLeftSidebar: () => void;
  onToggleRightToc: () => void;
  onOpenMobileMenu: () => void;
  onOpenSettings: () => void;
  onToggleAppearance: (origin?: TransitionOrigin) => void;
}

export function DocHeader({
  appearance,
  selectedPart,
  selectedLessonChapter,
  activeThemeName,
  showLeftSidebar,
  showRightToc,
  searchQuery,
  searchHits,
  chaptersWithLessons,
  readingProgress,
  onResetTop,
  onOpenPart,
  onSelectChapterFromSearch,
  onSearchChange,
  onToggleLeftSidebar,
  onToggleRightToc,
  onOpenMobileMenu,
  onOpenSettings,
  onToggleAppearance,
}: DocHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isDark = appearance === 'dark';

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b theme-chrome-header">
      {/* Row 1: Wordmark, Search, Utility Controls */}
      <div
        className="h-14 px-4 sm:px-6 flex items-center justify-between gap-4 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open Java chapters menu"
            className="lg:hidden -ml-2 p-2 cursor-pointer theme-btn-ghost shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onResetTop}
            className="flex items-center gap-2.5 text-[var(--text-primary)] cursor-pointer whitespace-nowrap shrink-0"
          >
            <span
              className="w-7 h-7 flex items-center justify-center shrink-0 theme-btn-primary"
              aria-hidden="true"
            >
              <BookOpen className="w-3.5 h-3.5 stroke-[2.2]" />
            </span>
            <span className="font-display font-bold text-[15px] tracking-[0.04em]">
              PROJECT D3V
            </span>
          </button>
        </div>

        {/* Center Search */}
        <div ref={searchBoxRef} className="relative flex-1 max-w-md hidden sm:block">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search Java chapters and topics..."
            aria-label="Search Java chapters and topics"
            className="w-full h-9 pl-10 pr-14 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border theme-input"
            style={{ borderRadius: '9999px' }}
          />
          {!searchQuery && (
            <kbd
              aria-hidden="true"
              className="hidden md:inline-flex items-center font-mono-tabular text-[10.5px] text-[var(--text-muted)] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
            >
              ⌘K
            </kbd>
          )}
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setSearchOpen(false);
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {searchOpen && searchQuery.trim().length > 0 && (
            <div
              className="absolute top-11 left-0 right-0 z-50 border overflow-hidden max-h-96 overflow-y-auto theme-surface"
              style={{
                borderColor: 'var(--border-strong)',
                boxShadow: 'var(--shadow-overlay)',
              }}
              role="listbox"
              aria-label="Java search results"
            >
              {searchHits.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-[var(--text-muted)]">
                  No Java topics match “{searchQuery.trim()}”.
                </div>
              ) : (
                <ul className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {searchHits.slice(0, 14).map((hit) => (
                    <li key={hit.chapter.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectChapterFromSearch(hit.chapter.id, hit.partId);
                          onSearchChange('');
                          setSearchOpen(false);
                        }}
                        className="w-full px-4 py-2.5 text-left hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
                      >
                        <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between gap-2">
                          <span className="truncate">{hit.partTitle}</span>
                          {chaptersWithLessons.has(hit.chapter.id) && (
                            <span className="shrink-0 text-[var(--accent)] font-medium">
                              Full lesson
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-medium text-[var(--text-primary)] mt-0.5">
                          <span className="font-mono-tabular text-xs text-[var(--accent)] mr-1.5">
                            {hit.chapter.number}.
                          </span>
                          {hit.chapter.title}
                        </div>
                        {hit.matchedSubtopic && (
                          <div className="text-[11.5px] text-[var(--text-muted)] mt-0.5 truncate">
                            {hit.matchedSubtopic}
                          </div>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Right Utility Icons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleLeftSidebar}
            aria-label={showLeftSidebar ? 'Hide left sidebar' : 'Show left sidebar'}
            aria-pressed={showLeftSidebar}
            title={showLeftSidebar ? 'Hide left sidebar' : 'Show left sidebar'}
            className={`hidden lg:inline-flex p-2 cursor-pointer theme-btn-ghost shrink-0 ${
              showLeftSidebar ? 'theme-btn-ghost-active' : ''
            }`}
          >
            <PanelLeft className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onToggleRightToc}
            aria-label={showRightToc ? 'Hide outline sidebar' : 'Show outline sidebar'}
            aria-pressed={showRightToc}
            title={showRightToc ? 'Hide outline sidebar' : 'Show outline sidebar'}
            className={`hidden xl:inline-flex p-2 cursor-pointer theme-btn-ghost shrink-0 ${
              showRightToc ? 'theme-btn-ghost-active' : ''
            }`}
          >
            <PanelRight className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open theme and display settings"
            title="Themes & Settings"
            className="p-2 cursor-pointer theme-btn-ghost shrink-0"
          >
            <SlidersHorizontal className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onToggleAppearance({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              });
            }}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
            className="p-2 cursor-pointer theme-btn-ghost shrink-0"
          >
            {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>
        </div>
      </div>

      {/* Row 2: Clean Breadcrumb Navigation & Theme Trigger */}
      <nav
        aria-label="Breadcrumb navigation"
        className="h-10 px-4 sm:px-6 flex items-center justify-between gap-4 overflow-hidden"
      >
        <div className="flex items-center gap-1.5 min-w-0 h-full">
          <button
            type="button"
            onClick={onResetTop}
            className={`relative h-full flex items-center text-[13px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              !selectedPart
                ? 'font-semibold text-[var(--text-primary)]'
                : 'font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Java
          </button>

          {selectedPart && (
            <>
              <ChevronRight
                className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => onOpenPart(selectedPart.id)}
                className={`relative h-full flex items-center text-[13px] cursor-pointer transition-colors truncate min-w-0 ${
                  !selectedLessonChapter
                    ? 'font-semibold text-[var(--text-primary)]'
                    : 'font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="truncate">{getShortPartTitle(selectedPart)}</span>
              </button>
            </>
          )}

          {selectedLessonChapter && (
            <>
              <ChevronRight
                className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 hidden sm:block"
                aria-hidden="true"
              />
              <span className="relative hidden sm:flex h-full items-center text-[13px] font-semibold text-[var(--text-primary)] truncate min-w-0">
                <span className="truncate">
                  {selectedLessonChapter.number}. {selectedLessonChapter.title}
                </span>
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="px-2.5 py-1 text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer theme-btn-secondary"
        >
          Theme: {activeThemeName}
        </button>
      </nav>

      {/* Hairline Reading Progress Bar flush on the header's bottom border (visible inside lessons) */}
      {readingProgress !== null && (
        <div
          className="pointer-events-none absolute left-0 right-0 -bottom-[1px] h-[2px] overflow-hidden"
          style={{ backgroundColor: 'transparent' }}
          aria-hidden="true"
        >
          <div
            className="h-full origin-left transition-transform duration-100 ease-out"
            style={{
              background: 'var(--accent-gradient)',
              transform: `scaleX(${Math.max(0, Math.min(1, readingProgress))})`,
            }}
          />
        </div>
      )}
    </header>
  );
}
