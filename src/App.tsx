import { Suspense, lazy, startTransition, useCallback, useEffect, useMemo, useState } from 'react';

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
import { BookFrontMatter } from './publication/BookFrontMatter.tsx';
import { ChapterFooter } from './publication/ChapterFooter.tsx';
import { GlobalSearchModal } from './publication/GlobalSearchModal.tsx';
import { PublicationContext } from './publication/PublicationContext.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { FormulaSymbolTooltip } from './components/FormulaSymbolTooltip.tsx';
import {
  findSectionElement,
  scrollAndFlashSection,
} from './utils/sectionAnchorResolver.ts';

export type { ActiveChapter };

const THEME_KEY = 'em_book_theme_v1';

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
  const [presenterMode, setPresenterMode] = useState(false);
  const [pendingAnchor, setPendingAnchor] = useState<{
    chapter: ActiveChapter;
    section: string;
    seq: number;
  } | null>(null);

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
    if (view === 'book') {
      document.title = `《${BOOK_IMPRINT.title}》 · 交互式数字教材（全十二章）`;
      return;
    }
    const meta = getChapterMeta(view);
    document.title = `第 ${meta.id} 章 ${meta.title}：${meta.subtitle} · 《${BOOK_IMPRINT.title}》数字教材`;
  }, [view]);

  // Global Ctrl+K / Cmd+K (search) and Alt+P (teacher presenter mode) shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPresenterMode((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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

  const handleToggleTheme = useCallback(() => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  }, []);

  const handleSelectChapter = useCallback(
    (ch: ActiveChapter, sectionNum?: string) => {
      startTransition(() => {
        setView(ch);
      });
      updateReader((prev) => ({
        ...prev,
        lastChapter: ch,
        visitedChapters: prev.visitedChapters.includes(ch)
          ? prev.visitedChapters
          : [...prev.visitedChapters, ch],
        updatedAt: new Date().toISOString(),
      }));
      if (sectionNum && sectionNum.trim()) {
        setPendingAnchor({
          chapter: ch,
          section: sectionNum.trim(),
          seq: Date.now(),
        });
      } else {
        setPendingAnchor(null);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [updateReader],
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
      if (attempts < 8) {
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

  const handleReturnToBook = useCallback((sectionAnchor?: string) => {
    startTransition(() => {
      setView('book');
    });
    if (sectionAnchor) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionAnchor);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else window.scrollTo({ top: 0, behavior: 'auto' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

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
      onOpenSearch: () => setSearchOpen(true),
      bookmarks: readerState.bookmarks,
      completedChapters: readerState.completedChapters,
      visitedChapters: readerState.visitedChapters,
      onToggleBookmark: handleToggleBookmark,
      onToggleCompleted: handleToggleCompleted,
      studyTrack,
      onChangeStudyTrack: handleChangeStudyTrack,
      presenterMode,
      onTogglePresenterMode: handleTogglePresenterMode,
    }),
    [
      handleReturnToBook,
      handleSelectChapter,
      readerState.bookmarks,
      readerState.completedChapters,
      readerState.visitedChapters,
      handleToggleBookmark,
      handleToggleCompleted,
      studyTrack,
      handleChangeStudyTrack,
      presenterMode,
      handleTogglePresenterMode,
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

      <OfflineIndicator />
      <FormulaSymbolTooltip />
    </PublicationContext.Provider>
  );
}
