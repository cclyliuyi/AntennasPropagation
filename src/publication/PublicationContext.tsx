import { createContext, useContext } from 'react';
import type { ActiveChapter } from '../data/bookCatalog.ts';
import { DEFAULT_STUDY_TRACK, type StudyTrackId } from '../data/studyTrackData.ts';

export interface PublicationContextValue {
  onReturnToBook: (sectionAnchor?: string) => void;
  onSelectChapter: (ch: ActiveChapter, sectionNum?: string) => void;
  onOpenSearch: () => void;
  bookmarks: ActiveChapter[];
  completedChapters: ActiveChapter[];
  visitedChapters: ActiveChapter[];
  onToggleBookmark: (ch: ActiveChapter) => void;
  onToggleCompleted: (ch: ActiveChapter) => void;
  studyTrack: StudyTrackId;
  onChangeStudyTrack: (track: StudyTrackId) => void;
  presenterMode: boolean;
  onTogglePresenterMode: () => void;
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
  studyTrack: DEFAULT_STUDY_TRACK,
  onChangeStudyTrack: noop,
  presenterMode: false,
  onTogglePresenterMode: noop,
});

export function usePublication(): PublicationContextValue {
  return useContext(PublicationContext);
}
