import { useEffect, useMemo, useState } from 'react';
import { JAVA_ROADMAP } from './data/javaRoadmap';
import {
  CHAPTER_IDS_WITH_LESSONS,
  getLessonByChapterId,
} from './data/chapter1Lessons';
import { THEMES } from './data/themes';
import { useSettings } from './hooks/useSettings';
import { DocHeader } from './components/DocHeader';
import { DocsLeftSidebar } from './components/DocsLeftSidebar';
import { JavaRoadmapView } from './components/JavaRoadmapView';
import { BigTopicChapterView } from './components/BigTopicChapterView';
import { ChapterLessonView } from './components/ChapterLessonView';
import { DocsRightToc, type TocHeading } from './components/DocsRightToc';
import { SettingsDrawer } from './components/SettingsDrawer';
import {
  filterPartsByLevel,
  getPartNeighbors,
  getRoadmapStats,
  searchRoadmap,
} from './utils/roadmapNavigation';

type LevelFilter = 'All' | 'Core' | 'Intermediate' | 'Advanced' | 'Modern';

export default function App() {
  const { settings, updateSettings, toggleAppearance, resetSettings } = useSettings();

  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [selectedLessonChapterId, setSelectedLessonChapterId] = useState<string | null>(null);
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('All');
  const [activeAnchorId, setActiveAnchorId] = useState('overview');
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);

  const stats = useMemo(() => getRoadmapStats(JAVA_ROADMAP), []);
  const activeTheme = THEMES[settings.themeId] ?? THEMES.aurora;

  const visibleOverviewParts = useMemo(
    () => filterPartsByLevel(JAVA_ROADMAP, levelFilter),
    [levelFilter]
  );

  const selectedPart = useMemo(
    () => JAVA_ROADMAP.find((p) => p.id === selectedPartId) ?? null,
    [selectedPartId]
  );

  const activeLesson = useMemo(
    () => getLessonByChapterId(selectedLessonChapterId),
    [selectedLessonChapterId]
  );

  const selectedLessonChapter = useMemo(() => {
    if (!selectedPart || !selectedLessonChapterId) return null;
    return selectedPart.chapters.find((c) => c.id === selectedLessonChapterId) ?? null;
  }, [selectedPart, selectedLessonChapterId]);

  const lessonNeighbors = useMemo(() => {
    if (!selectedPart || !selectedLessonChapterId) {
      return { index: -1, prev: null, next: null };
    }
    const idx = selectedPart.chapters.findIndex((c) => c.id === selectedLessonChapterId);
    return {
      index: idx,
      prev: idx > 0 ? selectedPart.chapters[idx - 1] : null,
      next: idx >= 0 && idx < selectedPart.chapters.length - 1 ? selectedPart.chapters[idx + 1] : null,
    };
  }, [selectedPart, selectedLessonChapterId]);

  const lessonHeadings: TocHeading[] | null = useMemo(() => {
    if (!activeLesson) return null;
    return activeLesson.blocks
      .filter((b): b is Extract<typeof b, { type: 'heading' }> => b.type === 'heading')
      .map((b) => ({ id: b.id, label: b.text.replace(/`/g, '') }));
  }, [activeLesson]);

  const neighbors = useMemo(
    () =>
      selectedPart
        ? getPartNeighbors(JAVA_ROADMAP, selectedPart.id)
        : { prev: null, next: null },
    [selectedPart]
  );

  const searchHits = useMemo(
    () => searchRoadmap(JAVA_ROADMAP, searchQuery),
    [searchQuery]
  );

  useEffect(() => {
    const ids = lessonHeadings
      ? ['lesson-top', ...lessonHeadings.map((h) => h.id)]
      : selectedPart
        ? ['chapter-overview', ...selectedPart.chapters.map((c) => c.id)]
        : ['overview'];

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActiveAnchorId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-105px 0px -65% 0px',
        threshold: 0,
      }
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [selectedPart, lessonHeadings, levelFilter]);

  useEffect(() => {
    if (!activeLesson) {
      setReadingProgress(0);
      return;
    }

    const updateProgress = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setReadingProgress(1);
        return;
      }
      setReadingProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [activeLesson, selectedLessonChapterId]);

  useEffect(() => {
    if (!activeLesson || settingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft' && lessonNeighbors.prev) {
        setSelectedLessonChapterId(lessonNeighbors.prev.id);
        setActiveChapterId(lessonNeighbors.prev.id);
        setActiveAnchorId('lesson-top');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (e.key === 'ArrowRight' && lessonNeighbors.next) {
        setSelectedLessonChapterId(lessonNeighbors.next.id);
        setActiveChapterId(lessonNeighbors.next.id);
        setActiveAnchorId('lesson-top');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLesson, lessonNeighbors, settingsOpen]);

  const handleOpenOverview = () => {
    setSelectedPartId(null);
    setSelectedLessonChapterId(null);
    setLevelFilter('All');
    setActiveChapterId(null);
    setActiveAnchorId('overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPart = (partId: string) => {
    setSelectedPartId(partId);
    setSelectedLessonChapterId(null);
    setLevelFilter('All');
    setActiveChapterId(null);
    setActiveAnchorId('chapter-overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartChapterOne = () => {
    const ch1Part = JAVA_ROADMAP[0];
    if (!ch1Part || !ch1Part.chapters[0]) return;
    setSelectedPartId(ch1Part.id);
    setSelectedLessonChapterId(ch1Part.chapters[0].id);
    setActiveChapterId(ch1Part.chapters[0].id);
    setActiveAnchorId('lesson-top');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectChapter = (chapterId: string, partId: string) => {
    // Chapters with detailed lesson notes open directly in the dedicated lesson reader
    if (CHAPTER_IDS_WITH_LESSONS.has(chapterId)) {
      setSelectedPartId(partId);
      setSelectedLessonChapterId(chapterId);
      setActiveChapterId(chapterId);
      setActiveAnchorId('lesson-top');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const switchingPart = selectedPartId !== partId;
    setSelectedPartId(partId);
    setSelectedLessonChapterId(null);
    setActiveChapterId(chapterId);
    setActiveAnchorId(chapterId);

    if (levelFilter !== 'All') {
      const targetPart = JAVA_ROADMAP.find((p) => p.id === partId);
      const match = targetPart?.chapters.find((c) => c.id === chapterId);
      if (!match || match.level !== levelFilter) {
        setLevelFilter('All');
      }
    }

    const scrollToTarget = () => {
      const el = document.getElementById(chapterId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (switchingPart) {
      setTimeout(scrollToTarget, 40);
    } else {
      requestAnimationFrame(scrollToTarget);
    }
  };

  const handleSelectLesson = (chapterId: string) => {
    if (!selectedPart) return;
    setSelectedLessonChapterId(chapterId);
    setActiveChapterId(chapterId);
    setActiveAnchorId('lesson-top');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToAnchor = (anchorId: string) => {
    setActiveAnchorId(anchorId);
    if (!activeLesson) {
      setActiveChapterId(anchorId);
    }
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpToTop = () => {
    setActiveAnchorId(activeLesson ? 'lesson-top' : selectedPart ? 'chapter-overview' : 'overview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <DocHeader
        appearance={settings.appearance}
        selectedPart={selectedPart}
        selectedLessonChapter={activeLesson ? selectedLessonChapter : null}
        activeThemeName={activeTheme.name}
        showLeftSidebar={settings.showLeftSidebar}
        showRightToc={settings.showRightToc}
        searchQuery={searchQuery}
        searchHits={searchHits}
        chaptersWithLessons={CHAPTER_IDS_WITH_LESSONS}
        readingProgress={activeLesson ? readingProgress : null}
        onResetTop={handleOpenOverview}
        onOpenPart={handleOpenPart}
        onSelectChapterFromSearch={handleSelectChapter}
        onSearchChange={setSearchQuery}
        onToggleLeftSidebar={() =>
          updateSettings({ showLeftSidebar: !settings.showLeftSidebar })
        }
        onToggleRightToc={() =>
          updateSettings({ showRightToc: !settings.showRightToc })
        }
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggleAppearance={toggleAppearance}
      />

      <div className="flex-1 flex min-w-0">
        <DocsLeftSidebar
          parts={JAVA_ROADMAP}
          selectedPartId={selectedPartId}
          activeChapterId={activeChapterId}
          chaptersWithLessons={CHAPTER_IDS_WITH_LESSONS}
          visibleDesktop={settings.showLeftSidebar}
          mobileOpen={mobileMenuOpen}
          onSelectOverview={handleOpenOverview}
          onSelectPart={handleOpenPart}
          onSelectChapter={handleSelectChapter}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0">
          {selectedPart && activeLesson && selectedLessonChapter ? (
            <ChapterLessonView
              key={selectedLessonChapter.id}
              part={selectedPart}
              chapter={selectedLessonChapter}
              lesson={activeLesson}
              lessonIndex={lessonNeighbors.index}
              totalLessons={selectedPart.chapters.length}
              prevChapter={lessonNeighbors.prev}
              nextChapter={lessonNeighbors.next}
              fontScale={settings.fontScale}
              readingWidth={settings.readingWidth}
              onBackToPart={() => handleOpenPart(selectedPart.id)}
              onSelectLesson={handleSelectLesson}
            />
          ) : selectedPart ? (
            <BigTopicChapterView
              key={selectedPart.id}
              part={selectedPart}
              totalParts={stats.partCount}
              prevPart={neighbors.prev}
              nextPart={neighbors.next}
              activeChapterId={activeChapterId}
              levelFilter={levelFilter}
              fontScale={settings.fontScale}
              readingWidth={settings.readingWidth}
              onChangeLevel={setLevelFilter}
              onBackToOverview={handleOpenOverview}
              onOpenPart={handleOpenPart}
              onSelectChapter={handleSelectChapter}
            />
          ) : (
            <JavaRoadmapView
              key="roadmap-overview"
              parts={visibleOverviewParts}
              totalParts={stats.partCount}
              totalChapters={stats.chapterCount}
              totalSubtopics={stats.subtopicCount}
              chaptersWithLessons={CHAPTER_IDS_WITH_LESSONS}
              levelFilter={levelFilter}
              fontScale={settings.fontScale}
              readingWidth={settings.readingWidth}
              onChangeLevel={setLevelFilter}
              onOpenPart={handleOpenPart}
              onStartChapterOne={handleStartChapterOne}
            />
          )}
        </main>

        <DocsRightToc
          parts={JAVA_ROADMAP}
          selectedPart={selectedPart}
          lessonHeadings={lessonHeadings}
          activeAnchorId={activeAnchorId}
          visible={settings.showRightToc}
          onJumpToPart={handleOpenPart}
          onJumpToAnchor={handleJumpToAnchor}
          onJumpToTop={handleJumpToTop}
        />
      </div>

      <SettingsDrawer
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onToggleAppearance={toggleAppearance}
        onResetDefaults={resetSettings}
      />
    </div>
  );
}
