import {
  BOOK_CHAPTERS,
  BOOK_IMPRINT,
  BOOK_READER_STORAGE_KEY,
  getDefaultReaderState,
  type ActiveChapter,
  type BookReaderState,
} from '../data/bookCatalog.ts';
import {
  DEFAULT_STUDY_TRACK,
  STUDY_TRACK_STORAGE_KEY,
  type StudyTrackId,
} from '../data/studyTrackData.ts';
import { isStudyTrackId } from './studyTrack.ts';
import { TRANSFER_MASTERY_KEY } from './methodologyTransfer.ts';
import { getReviewStorageKey } from './reviewCardProgress.ts';

export const ARCHIVE_SCHEMA_NAME = 'em-textbook-archive';
export const ARCHIVE_SCHEMA_VERSION = 1;
export const MAX_ARCHIVE_BYTES = 2 * 1024 * 1024; // 2 MB hard safety guard

export interface BookArchiveEnvelopeV1 {
  schema: typeof ARCHIVE_SCHEMA_NAME;
  schemaVersion: typeof ARCHIVE_SCHEMA_VERSION;
  exportedAt: string;
  bookEdition: string;
  studyTrack: StudyTrackId;
  readerState: BookReaderState;
  transferCompleted: number[];
  chapterProgress: Partial<Record<ActiveChapter, Record<string, unknown>>>;
  srsMastery: Partial<Record<ActiveChapter, string[]>>;
  inversionRecords?: Record<string, unknown>;
}

export interface StorageReadWrite {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export type ArchiveImportMode = 'merge' | 'overwrite';

export interface ArchiveParseResult {
  ok: true;
  envelope: BookArchiveEnvelopeV1;
  summary: {
    exportedAt: string;
    visitedCount: number;
    completedCount: number;
    masteredCardsCount: number;
    transferCount: number;
    studyTrack: StudyTrackId;
  };
}

export interface ArchiveParseError {
  ok: false;
  error: string;
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isValidChapter(n: unknown): n is ActiveChapter {
  return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 12;
}

function sanitizePlainObject(input: unknown, depth = 0): Record<string, unknown> | null {
  if (depth > 5 || !input || typeof input !== 'object' || Array.isArray(input)) {
    return null;
  }
  const out: Record<string, unknown> = Object.create(null);
  for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    if (val === null || typeof val === 'boolean' || typeof val === 'number' || typeof val === 'string') {
      out[key] = val;
    } else if (Array.isArray(val)) {
      out[key] = val
        .slice(0, 500)
        .filter((item) => typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean');
    } else if (typeof val === 'object') {
      const nested = sanitizePlainObject(val, depth + 1);
      if (nested) out[key] = nested;
    }
  }
  return { ...out };
}

function hasForbiddenKeys(rawText: string): boolean {
  return /"(__proto__|constructor|prototype)"\s*:/.test(rawText);
}

function sanitizeReaderState(raw: unknown): BookReaderState {
  const def = getDefaultReaderState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return def;
  const obj = raw as Record<string, unknown>;
  return {
    lastChapter: isValidChapter(obj.lastChapter) ? obj.lastChapter : 1,
    visitedChapters: Array.isArray(obj.visitedChapters)
      ? Array.from(new Set(obj.visitedChapters.filter(isValidChapter))).sort((a, b) => a - b)
      : [],
    completedChapters: Array.isArray(obj.completedChapters)
      ? Array.from(new Set(obj.completedChapters.filter(isValidChapter))).sort((a, b) => a - b)
      : [],
    bookmarks: Array.isArray(obj.bookmarks)
      ? Array.from(new Set(obj.bookmarks.filter(isValidChapter))).sort((a, b) => a - b)
      : [],
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt.slice(0, 64) : null,
  };
}

export function exportBookArchive(
  storage?: StorageReadWrite | null,
  nowIso: string = new Date().toISOString(),
): BookArchiveEnvelopeV1 {
  const store =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  let studyTrack: StudyTrackId = DEFAULT_STUDY_TRACK;
  let readerState: BookReaderState = getDefaultReaderState();
  let transferCompleted: number[] = [];
  const chapterProgress: Partial<Record<ActiveChapter, Record<string, unknown>>> = {};
  const srsMastery: Partial<Record<ActiveChapter, string[]>> = {};

  if (store) {
    const rawTrack = store.getItem(STUDY_TRACK_STORAGE_KEY);
    if (isStudyTrackId(rawTrack)) studyTrack = rawTrack;

    try {
      const rawReader = store.getItem(BOOK_READER_STORAGE_KEY);
      if (rawReader) readerState = sanitizeReaderState(JSON.parse(rawReader));
    } catch {
      // keep default
    }

    try {
      const rawTransfer = store.getItem(TRANSFER_MASTERY_KEY);
      if (rawTransfer) {
        const parsed = JSON.parse(rawTransfer);
        if (Array.isArray(parsed)) {
          transferCompleted = Array.from(new Set(parsed.filter(isValidChapter))).sort((a, b) => a - b);
        }
      }
    } catch {
      // keep empty
    }

    for (const ch of BOOK_CHAPTERS) {
      try {
        const rawProg = store.getItem(ch.storageKey);
        if (rawProg) {
          const clean = sanitizePlainObject(JSON.parse(rawProg));
          if (clean && Object.keys(clean).length > 0) {
            chapterProgress[ch.id] = clean;
          }
        }
      } catch {
        // ignore malformed chapter progress
      }

      try {
        const rawSrs = store.getItem(getReviewStorageKey(ch.id));
        if (rawSrs) {
          const parsed = JSON.parse(rawSrs);
          if (Array.isArray(parsed)) {
            const ids = Array.from(
              new Set(parsed.filter((x): x is string => typeof x === 'string' && x.length <= 128)),
            );
            if (ids.length > 0) srsMastery[ch.id] = ids;
          }
        }
      } catch {
        // ignore malformed review mastery
      }
    }
  }

  return {
    schema: ARCHIVE_SCHEMA_NAME,
    schemaVersion: ARCHIVE_SCHEMA_VERSION,
    exportedAt: nowIso,
    bookEdition: BOOK_IMPRINT.edition,
    studyTrack,
    readerState,
    transferCompleted,
    chapterProgress,
    srsMastery,
  };
}

export function parseBookArchiveJson(rawText: string): ArchiveParseResult | ArchiveParseError {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    return { ok: false, error: '档案文件内容为空，请选择有效的 JSON 学习档案。' };
  }
  if (rawText.length > MAX_ARCHIVE_BYTES) {
    return { ok: false, error: '档案文件超过 2 MB 安全限制，已拒绝导入。' };
  }
  if (hasForbiddenKeys(rawText)) {
    return { ok: false, error: '档案文件包含不允许的保留键名，已触发安全拦截。' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'JSON 格式无效，无法解析学习档案。' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: '档案根节点必须为 JSON 对象。' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.schema !== ARCHIVE_SCHEMA_NAME) {
    return { ok: false, error: '文件标识不匹配：不是《天线与电波传播》数字教材学习档案。' };
  }
  if (obj.schemaVersion !== ARCHIVE_SCHEMA_VERSION) {
    return { ok: false, error: `不支持的档案版本号（${String(obj.schemaVersion)}），当前支持版本 1。` };
  }

  const studyTrack: StudyTrackId = isStudyTrackId(obj.studyTrack)
    ? obj.studyTrack
    : DEFAULT_STUDY_TRACK;
  const readerState = sanitizeReaderState(obj.readerState);
  const transferCompleted = Array.isArray(obj.transferCompleted)
    ? Array.from(new Set(obj.transferCompleted.filter(isValidChapter))).sort((a, b) => a - b)
    : [];

  const chapterProgress: Partial<Record<ActiveChapter, Record<string, unknown>>> = {};
  if (obj.chapterProgress && typeof obj.chapterProgress === 'object' && !Array.isArray(obj.chapterProgress)) {
    for (const [k, v] of Object.entries(obj.chapterProgress as Record<string, unknown>)) {
      const chNum = Number(k);
      if (!isValidChapter(chNum)) continue;
      const clean = sanitizePlainObject(v);
      if (clean) chapterProgress[chNum] = clean;
    }
  }

  const srsMastery: Partial<Record<ActiveChapter, string[]>> = {};
  let masteredCardsCount = 0;
  if (obj.srsMastery && typeof obj.srsMastery === 'object' && !Array.isArray(obj.srsMastery)) {
    for (const [k, v] of Object.entries(obj.srsMastery as Record<string, unknown>)) {
      const chNum = Number(k);
      if (!isValidChapter(chNum) || !Array.isArray(v)) continue;
      const ids = Array.from(
        new Set(v.filter((x): x is string => typeof x === 'string' && x.length <= 128)),
      );
      if (ids.length > 0) {
        srsMastery[chNum] = ids;
        masteredCardsCount += ids.length;
      }
    }
  }

  const exportedAt =
    typeof obj.exportedAt === 'string' && obj.exportedAt.length <= 64
      ? obj.exportedAt
      : new Date().toISOString();

  const envelope: BookArchiveEnvelopeV1 = {
    schema: ARCHIVE_SCHEMA_NAME,
    schemaVersion: ARCHIVE_SCHEMA_VERSION,
    exportedAt,
    bookEdition: typeof obj.bookEdition === 'string' ? obj.bookEdition.slice(0, 120) : BOOK_IMPRINT.edition,
    studyTrack,
    readerState,
    transferCompleted,
    chapterProgress,
    srsMastery,
  };

  if (obj.inversionRecords && typeof obj.inversionRecords === 'object' && !Array.isArray(obj.inversionRecords)) {
    const cleanInv = sanitizePlainObject(obj.inversionRecords);
    if (cleanInv) envelope.inversionRecords = cleanInv;
  }

  return {
    ok: true,
    envelope,
    summary: {
      exportedAt,
      visitedCount: readerState.visitedChapters.length,
      completedCount: readerState.completedChapters.length,
      masteredCardsCount,
      transferCount: transferCompleted.length,
      studyTrack,
    },
  };
}

export function applyBookArchive(
  envelope: BookArchiveEnvelopeV1,
  mode: ArchiveImportMode,
  storage?: StorageReadWrite | null,
): { readerState: BookReaderState; studyTrack: StudyTrackId } {
  const store =
    storage !== undefined
      ? storage
      : typeof window !== 'undefined'
        ? window.localStorage
        : null;

  if (!store) {
    return { readerState: envelope.readerState, studyTrack: envelope.studyTrack };
  }

  const current = exportBookArchive(store);

  if (mode === 'overwrite') {
    store.setItem(STUDY_TRACK_STORAGE_KEY, envelope.studyTrack);
    store.setItem(BOOK_READER_STORAGE_KEY, JSON.stringify(envelope.readerState));
    store.setItem(TRANSFER_MASTERY_KEY, JSON.stringify(envelope.transferCompleted));
    for (const ch of BOOK_CHAPTERS) {
      const prog = envelope.chapterProgress[ch.id];
      if (prog) store.setItem(ch.storageKey, JSON.stringify(prog));
      else store.removeItem?.(ch.storageKey);

      const srs = envelope.srsMastery[ch.id];
      if (srs && srs.length > 0) store.setItem(getReviewStorageKey(ch.id), JSON.stringify(srs));
      else store.removeItem?.(getReviewStorageKey(ch.id));
    }
    return { readerState: envelope.readerState, studyTrack: envelope.studyTrack };
  }

  // Merge mode (union sets without losing existing local progress)
  const mergedReader: BookReaderState = {
    lastChapter: envelope.readerState.lastChapter,
    visitedChapters: Array.from(
      new Set([...current.readerState.visitedChapters, ...envelope.readerState.visitedChapters]),
    ).sort((a, b) => a - b) as ActiveChapter[],
    completedChapters: Array.from(
      new Set([...current.readerState.completedChapters, ...envelope.readerState.completedChapters]),
    ).sort((a, b) => a - b) as ActiveChapter[],
    bookmarks: Array.from(
      new Set([...current.readerState.bookmarks, ...envelope.readerState.bookmarks]),
    ).sort((a, b) => a - b) as ActiveChapter[],
    updatedAt: new Date().toISOString(),
  };

  const mergedTransfer = Array.from(
    new Set([...current.transferCompleted, ...envelope.transferCompleted]),
  ).sort((a, b) => a - b);

  store.setItem(STUDY_TRACK_STORAGE_KEY, envelope.studyTrack);
  store.setItem(BOOK_READER_STORAGE_KEY, JSON.stringify(mergedReader));
  store.setItem(TRANSFER_MASTERY_KEY, JSON.stringify(mergedTransfer));

  for (const ch of BOOK_CHAPTERS) {
    const existingProg = current.chapterProgress[ch.id];
    const incomingProg = envelope.chapterProgress[ch.id];
    if (incomingProg) {
      store.setItem(ch.storageKey, JSON.stringify({ ...(existingProg ?? {}), ...incomingProg }));
    }

    const existingSrs = current.srsMastery[ch.id] ?? [];
    const incomingSrs = envelope.srsMastery[ch.id] ?? [];
    const mergedSrs = Array.from(new Set([...existingSrs, ...incomingSrs]));
    if (mergedSrs.length > 0) {
      store.setItem(getReviewStorageKey(ch.id), JSON.stringify(mergedSrs));
    }
  }

  return { readerState: mergedReader, studyTrack: envelope.studyTrack };
}

export function buildArchiveFilename(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `antenna-em-archive-${y}${m}${d}.json`;
}
