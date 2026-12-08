import { createContext, useContext } from 'react';
import type { ActiveChapter } from '../data/bookCatalog.ts';

export interface PublicationContextValue {
  onReturnToBook: (sectionAnchor?: string) => void;
  onSelectChapter: (ch: ActiveChapter) => void;
  onOpenSearch: () => void;
  bookmarks: ActiveChapter[];
  completedChapters: ActiveChapter[];
  visitedChapters: ActiveChapter[];
  onToggleBookmark: (ch: ActiveChapter) => void;
  onToggleCompleted: (ch: ActiveChapter) => void;
}

const noop = () => {};

export const PublicationContext = createContext<PublicationContextValue>({
  onReturnToBook: noop,
  onSelectChapter: noop,
  onOpenSearch: noop,
  bookmarks: [],
  completedChapters: [],
  visitedChapters: [],
  onToggleBookmark: noop,
  onToggleCompleted: noop,
});

export function usePublication(): PublicationContextValue {
  return useContext(PublicationContext);
}
