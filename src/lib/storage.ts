import { DEFAULT_QURAN_INDEX } from '../data/quranIndex';

export interface BookmarkItem {
  id: string;
  pageIndex: number; // internal 0-based index
  label: string;
  note: string;
  createdAt: string;
}

export type ReadingFilter = 'normal' | 'sepia' | 'night';
export type ViewMode = 'home' | 'reader' | 'paras' | 'bookmarks' | 'settings';
export type SpreadMode = 'single' | 'dual';
export type ReadingDirection = 'rtl' | 'ltr';

export interface ReaderSettings {
  theme: 'light' | 'dark';
  paperFilter: ReadingFilter;
  spreadMode: SpreadMode;
  direction: ReadingDirection;
  zoom: number;
}

const KEYS = {
  lastPageIndex: 'alnibras.lastPageIndex',
  bookmarks: 'alnibras.bookmarks',
  completedParas: 'alnibras.completedParas',
  settings: 'alnibras.settings',
};

export const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'light',
  paperFilter: 'normal',
  spreadMode: 'single',
  direction: 'rtl',
  zoom: 1,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in private browsing modes.
  }
}

export function loadLastPageIndex(): number {
  const val = safeRead<number>(
    KEYS.lastPageIndex,
    safeRead<number>('alfihrist.lastPageIndex', DEFAULT_QURAN_INDEX.surahFatihaIndex)
  );
  return typeof val === 'number' && Number.isFinite(val) && val >= 0
    ? val
    : DEFAULT_QURAN_INDEX.surahFatihaIndex;
}

export function saveLastPageIndex(pageIndex: number): void {
  safeWrite(KEYS.lastPageIndex, pageIndex);
}

export function loadBookmarks(): BookmarkItem[] {
  const list = safeRead<BookmarkItem[]>(
    KEYS.bookmarks,
    safeRead<BookmarkItem[]>('alfihrist.bookmarks', [])
  );
  return Array.isArray(list) ? list : [];
}

export function saveBookmarks(bookmarks: BookmarkItem[]): void {
  safeWrite(KEYS.bookmarks, bookmarks);
}

export function loadCompletedParas(): number[] {
  const list = safeRead<number[]>(
    KEYS.completedParas,
    safeRead<number[]>('alfihrist.completedParas', [])
  );
  return Array.isArray(list) ? list : [];
}

export function saveCompletedParas(paraNumbers: number[]): void {
  safeWrite(KEYS.completedParas, paraNumbers);
}

export function loadSettings(): ReaderSettings {
  const stored = safeRead<Partial<ReaderSettings>>(KEYS.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
  };
}

export function saveSettings(settings: ReaderSettings): void {
  safeWrite(KEYS.settings, settings);
}
