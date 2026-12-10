import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';

const Chapter01 = lazy(() => import('./chapters/Chapter01.tsx').then((m) => ({ default: m.Chapter01 })));
const Chapter02 = lazy(() => import('./chapters/Chapter02.tsx').then((m) => ({ default: m.Chapter02 })));
const Chapter03 = lazy(() => import('./chapters/Chapter03.tsx').then((m) => ({ default: m.Chapter03 })));
const Chapter04 = lazy(() => import('./chapters/Chapter04.tsx').then((m) => ({ default: m.Chapter04 })));
const Chapter05 = lazy(() => import('./chapters/Chapter05.tsx').then((m) => ({ default: m.Chapter05 })));
const Chapter06 = lazy(() => import('./chapters/Chapter06.tsx').then((m) => ({ default: m.Chapter06 })));
const Chapter07 = lazy(() => import('./chapters/Chapter07.tsx').then((m) => ({ default: m.Chapter07 })));
const Chapter08 = lazy(() => import('./chapters/Chapter08.tsx').then((m) => ({ default: m.Chapter08 })));
const Chapter09 = lazy(() => import('./chapters/Chapter09.tsx').then((m) => ({ default: m.Chapter09 })));
const Chapter10 = lazy(() => import('./chapters/Chapter10.tsx').then((m) => ({ default: m.Chapter10 })));
const Chapter11 = lazy(() => import('./chapters/Chapter11.tsx').then((m) => ({ default: m.Chapter11 })));
const Chapter12 = lazy(() => import('./chapters/Chapter12.tsx').then((m) => ({ default: m.Chapter12 })));
import {
  BOOK_IMPRINT,
  getChapterMeta,
  getDefaultReaderState,
  loadReaderState,
  saveReaderState,
  type ActiveChapter,
  type BookReaderState,
  type PublicationView,
} from './data/bookCatalog.ts';
import type { StudyTrackId } from './data/studyTrackData.ts';
import { loadStudyTrack, saveStudyTrack } from './utils/studyTrack.ts';
import {
  loadLearningDepth,
  saveLearningDepth,
  type LearningDepthMode,
} from './utils/learningDepth.ts';
import { BookFrontMatter } from './publication/BookFrontMatter.tsx';
import { ChapterFooter } from './publication/ChapterFooter.tsx';
import { GlobalSearchModal } from './publication/GlobalSearchModal.tsx';
import { NavHistoryDock } from './publication/NavHistoryDock.tsx';
import { PublicationContext } from './publication/PublicationContext.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { FormulaSymbolTooltip } from './components/FormulaSymbolTooltip.tsx';
import {
  findSectionElement,
  scrollAndFlashSection,
} from './utils/sectionAnchorResolver.ts';
import {
  canGoBack as canNavGoBack,
  canGoForward as canNavGoForward,
  createInitialNavHistory,
  detectCurrentBookAnchor,
  detectCurrentChapterSection,
  getNextNavEntry,
  getOriginNavEntry,
  getPreviousNavEntry,
  jumpToNavHistoryIndex,
  pushNavHistory,
  stepBackNavHistory,
  stepForwardNavHistory,
  type NavHistoryEntry,
  type NavHistoryState,
  type NavSnapshot,
} from './utils/navHistory.ts';

export type { ActiveChapter };

const THEME_KEY = 'em_book_theme_v1';

interface PendingScrollRestore {
  view: PublicationView;
  scrollY: number;
  section?: string;
  seq: number;
}

function instantScrollTo(top: number) {
  window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [view, setView] = useState<PublicationView>('book');
  const [searchOpen, setSearchOpen] = useState(false);
  const [readerState, setReaderState] = useState<BookReaderState>(() => loadReaderState());
  const [studyTrack, setStudyTrack] = useState<StudyTrackId>(() => loadStudyTrack());
  const [depthMode, setDepthMode] = useState<LearningDepthMode>(() => loadLearningDepth());
  const [presenterMode, setPresenterMode] = useState(false);
  const [pendingAnchor, setPendingAnchor] = useState<{
    chapter: ActiveChapter;
    section: string;
    seq: number;
  } | null>(null);
  const [pendingScrollRestore, setPendingScrollRestore] =
    useState<PendingScrollRestore | null>(null);

  const [navHistory, setNavHistory] = useState<NavHistoryState>(() =>
    createInitialNavHistory('book', 'cover', 0),
  );
  const navHistoryRef = useRef<NavHistoryState>(navHistory);
  navHistoryRef.current = navHistory;

  const viewRef = useRef<PublicationView>(view);
  viewRef.current = view;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.presenter = presenterMode ? 'on' : 'off';
  }, [presenterMode]);

  useEffect(() => {
    document.documentElement.dataset.depth = depthMode;
  }, [depthMode]);

  useEffect(() => {
    if (view === 'book') {
      document.title = `《${BOOK_IMPRINT.title}》 · 交互式数字教材（全十二章）`;
      return;
    }
    const meta = getChapterMeta(view);
    document.title = `第 ${meta.id} 章 ${meta.title}：${meta.subtitle} · 《${BOOK_IMPRINT.title}》数字教材`;
  }, [view]);

  // Seed initial browser history state so native Back/Forward aligns with entry 0
  useEffect(() => {
    try {
      window.history.replaceState({ emBookNavIndex: 0 }, '', window.location.href);
    } catch {
      // ignore sandboxed history restrictions
    }
  }, []);

  const captureCurrentSnapshot = useCallback((): NavSnapshot | undefined => {
    const cur = navHistoryRef.current;
    const activeEntry = cur.entries[cur.index];
    const curView = viewRef.current;
    if (!activeEntry || activeEntry.view !== curView) {
      return undefined;
    }
    const scrollY = Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0));
    const section =
      curView === 'book'
        ? detectCurrentBookAnchor(document)
        : detectCurrentChapterSection(document, curView);
    return { scrollY, section };
  }, []);

  const updateReader = useCallback(
    (updater: (prev: BookReaderState) => BookReaderState) => {
      setReaderState((prev) => {
        const next = updater(prev);
        saveReaderState(next);
        return next;
      });
    },
    [],
  );

  const restoreEntry = useCallback(
    (entry: NavHistoryEntry) => {
      setPendingAnchor(null);
      setView(entry.view);
      if (entry.view !== 'book') {
        const ch = entry.view;
        updateReader((prev) => ({
          ...prev,
          lastChapter: ch,
          visitedChapters: prev.visitedChapters.includes(ch)
            ? prev.visitedChapters
            : [...prev.visitedChapters, ch],
          updatedAt: new Date().toISOString(),
        }));
      }
      setPendingScrollRestore({
        view: entry.view,
        scrollY: entry.scrollY,
        section: entry.section,
        seq: Date.now(),
      });
    },
    [updateReader],
  );

  const handleGoBack = useCallback(() => {
    const cur = navHistoryRef.current;
    if (!canNavGoBack(cur)) return;
    const snapshot = captureCurrentSnapshot();
    const next = stepBackNavHistory(cur, snapshot);
    navHistoryRef.current = next;
    setNavHistory(next);
    const target = next.entries[next.index];
    if (target) {
      try {
        window.history.replaceState({ emBookNavIndex: next.index }, '', window.location.href);
      } catch {
        // ignore
      }
      restoreEntry(target);
    }
  }, [captureCurrentSnapshot, restoreEntry]);

  const handleGoForward = useCallback(() => {
    const cur = navHistoryRef.current;
    if (!canNavGoForward(cur)) return;
    const snapshot = captureCurrentSnapshot();
    const next = stepForwardNavHistory(cur, snapshot);
    navHistoryRef.current = next;
    setNavHistory(next);
    const target = next.entries[next.index];
    if (target) {
      try {
        window.history.replaceState({ emBookNavIndex: next.index }, '', window.location.href);
      } catch {
        // ignore
      }
      restoreEntry(target);
    }
  }, [captureCurrentSnapshot, restoreEntry]);

  const handleJumpNavHistory = useCallback(
    (targetIndex: number) => {
      const cur = navHistoryRef.current;
      if (
        targetIndex < 0 ||
        targetIndex >= cur.entries.length ||
        targetIndex === cur.index
      ) {
        return;
      }
      const snapshot = captureCurrentSnapshot();
      const next = jumpToNavHistoryIndex(cur, targetIndex, snapshot);
      navHistoryRef.current = next;
      setNavHistory(next);
      const target = next.entries[next.index];
      if (target) {
        try {
          window.history.replaceState({ emBookNavIndex: next.index }, '', window.location.href);
        } catch {
          // ignore
        }
        restoreEntry(target);
      }
    },
    [captureCurrentSnapshot, restoreEntry],
  );

  // Sync browser native Back / Forward (popstate) with the textbook navigation history stack
  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      const stateIdx = e.state?.emBookNavIndex;
      if (typeof stateIdx !== 'number') return;
      const cur = navHistoryRef.current;
      const clamped = Math.max(0, Math.min(cur.entries.length - 1, stateIdx));
      if (clamped === cur.index) return;
      const snapshot = captureCurrentSnapshot();
      const next = jumpToNavHistoryIndex(cur, clamped, snapshot);
      navHistoryRef.current = next;
      setNavHistory(next);
      const target = next.entries[next.index];
      if (target) {
        restoreEntry(target);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [captureCurrentSnapshot, restoreEntry]);

  // Global shortcuts: Ctrl/Cmd+K (search), Alt+P (presenter), Alt+ArrowLeft (Back), Alt+ArrowRight (Forward)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPresenterMode((v) => !v);
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key === 'ArrowLeft') {
        if (canNavGoBack(navHistoryRef.current)) {
          e.preventDefault();
          handleGoBack();
        }
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key === 'ArrowRight') {
        if (canNavGoForward(navHistoryRef.current)) {
          e.preventDefault();
          handleGoForward();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGoBack, handleGoForward]);

  const handleToggleTheme = useCallback(() => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }, []);

  const recordNavigationJump = useCallback(
    (target: { view: PublicationView; section?: string; scrollY?: number }) => {
      const snapshot = captureCurrentSnapshot();
      const prev = navHistoryRef.current;
      const next = pushNavHistory(prev, target, snapshot);
      navHistoryRef.current = next;
      setNavHistory(next);
      if (next.index !== prev.index || next.entries.length !== prev.entries.length) {
        try {
          window.history.pushState({ emBookNavIndex: next.index }, '', window.location.href);
        } catch {
          // ignore
        }
      }
    },
    [captureCurrentSnapshot],
  );

  const handleSelectChapter = useCallback(
    (ch: ActiveChapter, sectionNum?: string) => {
      const cleanSection = sectionNum?.trim() || undefined;
      setPendingScrollRestore(null);
      recordNavigationJump({
        view: ch,
        section: cleanSection,
        scrollY: 0,
      });
      setView(ch);
      updateReader((prev) => ({
        ...prev,
        lastChapter: ch,
        visitedChapters: prev.visitedChapters.includes(ch)
          ? prev.visitedChapters
          : [...prev.visitedChapters, ch],
        updatedAt: new Date().toISOString(),
      }));
      if (cleanSection) {
        setPendingAnchor({
          chapter: ch,
          section: cleanSection,
          seq: Date.now(),
        });
      } else {
        setPendingAnchor(null);
        instantScrollTo(0);
      }
    },
    [recordNavigationJump, updateReader],
  );

  const handleAnchorHandled = useCallback(() => {
    setPendingAnchor(null);
  }, []);

  // Scroll & briefly highlight the resolved target section for native React chapters (1–4, 6–12)
  useEffect(() => {
    if (!pendingAnchor || view !== pendingAnchor.chapter || pendingAnchor.chapter === 5) {
      return;
    }
    let cancelled = false;
    let attempts = 0;
    let rafId = 0;

    const tryJump = () => {
      if (cancelled) return;
      const el = findSectionElement(document, pendingAnchor.chapter, pendingAnchor.section);
      if (el) {
        scrollAndFlashSection(el);
        setPendingAnchor(null);
        return;
      }
      attempts += 1;
      if (attempts < 24) {
        rafId = requestAnimationFrame(tryJump);
      } else {
        setPendingAnchor(null);
      }
    };

    rafId = requestAnimationFrame(tryJump);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [pendingAnchor, view]);

  // Restore exact scroll position (or section anchor) when stepping Back / Forward / Trail jump
  useEffect(() => {
    if (!pendingScrollRestore || view !== pendingScrollRestore.view) {
      return;
    }
    let cancelled = false;
    let attempts = 0;
    let rafId = 0;

    const tryRestore = () => {
      if (cancelled) return;
      const targetY = pendingScrollRestore.scrollY;
      const maxScrollable = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );

      if (targetY > 0) {
        const canReachTarget = maxScrollable >= targetY - 80;
        if (canReachTarget || attempts >= 28) {
          instantScrollTo(targetY);
          if (Math.abs((window.scrollY || 0) - targetY) <= 60 || attempts >= 32) {
            setPendingScrollRestore(null);
            return;
          }
        }
        attempts += 1;
        rafId = requestAnimationFrame(tryRestore);
        return;
      }

      if (pendingScrollRestore.section) {
        if (pendingScrollRestore.view === 'book') {
          const el = document.getElementById(pendingScrollRestore.section);
          if (el) {
            el.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
            setPendingScrollRestore(null);
            return;
          }
        } else if (pendingScrollRestore.view !== 5) {
          const el = findSectionElement(
            document,
            pendingScrollRestore.view,
            pendingScrollRestore.section,
          );
          if (el) {
            scrollAndFlashSection(el);
            setPendingScrollRestore(null);
            return;
          }
        }
        attempts += 1;
        if (attempts < 24) {
          rafId = requestAnimationFrame(tryRestore);
          return;
        }
      }

      instantScrollTo(0);
      setPendingScrollRestore(null);
    };

    rafId = requestAnimationFrame(tryRestore);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [pendingScrollRestore, view]);

  const handleReturnToBook = useCallback(
    (sectionAnchor?: string) => {
      const cleanAnchor = sectionAnchor?.trim() || 'cover';
      setPendingScrollRestore(null);
      setPendingAnchor(null);
      recordNavigationJump({
        view: 'book',
        section: cleanAnchor,
        scrollY: 0,
      });
      setView('book');
      if (sectionAnchor) {
        window.setTimeout(() => {
          const el = document.getElementById(sectionAnchor);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
          else instantScrollTo(0);
        }, 50);
      } else {
        instantScrollTo(0);
      }
    },
    [recordNavigationJump],
  );

  const handleNavigateBookSection = useCallback(
    (sectionAnchor: string) => {
      const el = document.getElementById(sectionAnchor);
      if (!el) return;
      const targetTop = Math.max(
        0,
        Math.round(el.getBoundingClientRect().top + (window.scrollY || 0) - 64),
      );
      if (Math.abs(targetTop - (window.scrollY || 0)) > 240) {
        recordNavigationJump({
          view: 'book',
          section: sectionAnchor,
          scrollY: targetTop,
        });
      }
      el.scrollIntoView({ behavior: 'smooth' });
    },
    [recordNavigationJump],
  );

  const handleToggleBookmark = useCallback(
    (ch: ActiveChapter) => {
      updateReader((prev) => ({
        ...prev,
        bookmarks: prev.bookmarks.includes(ch)
          ? prev.bookmarks.filter((id) => id !== ch)
          : [...prev.bookmarks, ch].sort((a, b) => a - b),
        updatedAt: new Date().toISOString(),
      }));
    },
    [updateReader],
  );

  const handleToggleCompleted = useCallback(
    (ch: ActiveChapter) => {
      updateReader((prev) => ({
        ...prev,
        completedChapters: prev.completedChapters.includes(ch)
          ? prev.completedChapters.filter((id) => id !== ch)
          : [...prev.completedChapters, ch].sort((a, b) => a - b),
        visitedChapters: prev.visitedChapters.includes(ch)
          ? prev.visitedChapters
          : [...prev.visitedChapters, ch],
        updatedAt: new Date().toISOString(),
      }));
    },
    [updateReader],
  );

  const handleResetReaderState = useCallback(() => {
    const fresh = getDefaultReaderState();
    saveReaderState(fresh);
    setReaderState(fresh);
  }, []);

  const handleChangeStudyTrack = useCallback((track: StudyTrackId) => {
    setStudyTrack(track);
    saveStudyTrack(track);
  }, []);

  const handleChangeDepthMode = useCallback((mode: LearningDepthMode) => {
    setDepthMode(mode);
    saveLearningDepth(mode);
  }, []);

  const handleArchiveImported = useCallback(
    (next: { readerState: BookReaderState; studyTrack: StudyTrackId }) => {
      setReaderState(next.readerState);
      setStudyTrack(next.studyTrack);
    },
    [],
  );

  const handleTogglePresenterMode = useCallback(() => {
    setPresenterMode((v) => !v);
  }, []);

  const pubContextValue = useMemo(
    () => ({
      onReturnToBook: handleReturnToBook,
      onSelectChapter: handleSelectChapter,
      onNavigateBookSection: handleNavigateBookSection,
      onOpenSearch: () => setSearchOpen(true),
      bookmarks: readerState.bookmarks,
      completedChapters: readerState.completedChapters,
      visitedChapters: readerState.visitedChapters,
      onToggleBookmark: handleToggleBookmark,
      onToggleCompleted: handleToggleCompleted,
      studyTrack,
      onChangeStudyTrack: handleChangeStudyTrack,
      depthMode,
      onChangeDepthMode: handleChangeDepthMode,
      presenterMode,
      onTogglePresenterMode: handleTogglePresenterMode,
      navHistoryEntries: navHistory.entries,
      navHistoryIndex: navHistory.index,
      canGoBack: canNavGoBack(navHistory),
      canGoForward: canNavGoForward(navHistory),
      previousNavEntry: getPreviousNavEntry(navHistory),
      nextNavEntry: getNextNavEntry(navHistory),
      originNavEntry: getOriginNavEntry(navHistory),
      onGoBack: handleGoBack,
      onGoForward: handleGoForward,
      onJumpNavHistory: handleJumpNavHistory,
    }),
    [
      handleReturnToBook,
      handleSelectChapter,
      handleNavigateBookSection,
      readerState.bookmarks,
      readerState.completedChapters,
      readerState.visitedChapters,
      handleToggleBookmark,
      handleToggleCompleted,
      studyTrack,
      handleChangeStudyTrack,
      depthMode,
      handleChangeDepthMode,
      presenterMode,
      handleTogglePresenterMode,
      navHistory,
      handleGoBack,
      handleGoForward,
      handleJumpNavHistory,
    ],
  );

  const renderChapter = (ch: ActiveChapter) => {
    switch (ch) {
      case 1:
        return (
          <Chapter01
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 2:
        return (
          <Chapter02
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 3:
        return (
          <Chapter03
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 4:
        return (
          <Chapter04
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 5:
        return (
          <Chapter05
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
            pendingSection={
              pendingAnchor?.chapter === 5 ? pendingAnchor.section : null
            }
            onAnchorHandled={handleAnchorHandled}
          />
        );
      case 6:
        return (
          <Chapter06
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 7:
        return (
          <Chapter07
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 8:
        return (
          <Chapter08
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 9:
        return (
          <Chapter09
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 10:
        return (
          <Chapter10
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 11:
        return (
          <Chapter11
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
      case 12:
        return (
          <Chapter12
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSelectChapter={handleSelectChapter}
          />
        );
    }
  };

  return (
    <PublicationContext.Provider value={pubContextValue}>
      {view === 'book' ? (
        <BookFrontMatter
          theme={theme}
          onToggleTheme={handleToggleTheme}
          presenterMode={presenterMode}
          onTogglePresenterMode={handleTogglePresenterMode}
          readerState={readerState}
          studyTrack={studyTrack}
          onChangeStudyTrack={handleChangeStudyTrack}
          depthMode={depthMode}
          onChangeDepthMode={handleChangeDepthMode}
          onArchiveImported={handleArchiveImported}
          onSelectChapter={handleSelectChapter}
          onToggleBookmark={handleToggleBookmark}
          onResetReaderState={handleResetReaderState}
          onOpenSearch={() => setSearchOpen(true)}
        />
      ) : (
        <Suspense
          fallback={
            <div
              style={{
                minHeight: '72vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--f-mono)',
                fontSize: 13,
                color: 'var(--c-ink3)',
                background: 'var(--c-bg)',
              }}
            >
              正在载入第 {view} 章互动教材…
            </div>
          }
        >
          {renderChapter(view)}
          {view !== 5 && <ChapterFooter currentChapter={view} />}
        </Suspense>
      )}

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectChapter={handleSelectChapter}
      />

      <NavHistoryDock />
      <OfflineIndicator />
      <FormulaSymbolTooltip />
    </PublicationContext.Provider>
  );
}
