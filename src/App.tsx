/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from 'pdfjs-dist';
import { DesktopTopBar, MobileBottomNav } from './components/AppNav';
import { BookmarksView } from './components/BookmarksView';
import { HomeView } from './components/HomeView';
import { ParasView } from './components/ParasView';
import { QuranReaderView } from './components/QuranReaderView';
import { SettingsView } from './components/SettingsView';
import {
  BUNDLED_QURAN_ASSET_URL,
  DEFAULT_QURAN_INDEX,
  getUrduLocationLabel,
} from './data/quranIndex';
import {
  BookmarkItem,
  loadBookmarks,
  loadCompletedParas,
  loadLastPageIndex,
  loadSettings,
  ReaderSettings,
  saveBookmarks,
  saveCompletedParas,
  saveLastPageIndex,
  saveSettings,
  ViewMode,
} from './lib/storage';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export default function App() {
  const config = DEFAULT_QURAN_INDEX;
  const [activeView, setActiveView] = useState<ViewMode>('home');
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(() => {
    const last = loadLastPageIndex();
    return Math.max(0, Math.min(config.totalPdfPages - 1, last));
  });
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => loadBookmarks());
  const [completedParas, setCompletedParas] = useState<number[]>(() =>
    loadCompletedParas()
  );
  const [settings, setSettings] = useState<ReaderSettings>(() => loadSettings());

  const [mushafDoc, setMushafDoc] = useState<PDFDocumentProxy | null>(null);
  const [mushafLoading, setMushafLoading] = useState<boolean>(false);
  const [mushafError, setMushafError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadingTaskRef = useRef<PDFDocumentLoadingTask | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef<boolean>(true);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  useEffect(() => {
    saveLastPageIndex(currentPageIndex);
  }, [currentPageIndex]);

  useEffect(() => {
    saveBookmarks(bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    saveCompletedParas(completedParas);
  }, [completedParas]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const loadMushaf = useCallback(async () => {
    setMushafLoading(true);
    setMushafError(null);
    try {
      const prevTask = loadingTaskRef.current;
      const loadingTask = pdfjsLib.getDocument({
        url: BUNDLED_QURAN_ASSET_URL,
        rangeChunkSize: 262144,
        disableAutoFetch: true,
        disableStream: false,
      });
      loadingTaskRef.current = loadingTask;
      const loaded = await loadingTask.promise;

      if (!isMountedRef.current || loadingTaskRef.current !== loadingTask) {
        loadingTask.destroy().catch(() => {});
        return;
      }

      prevTask?.destroy().catch(() => {});
      setMushafDoc(loaded);
      setCurrentPageIndex((prev) =>
        Math.max(0, Math.min(loaded.numPages - 1, prev))
      );
    } catch {
      if (!isMountedRef.current) return;
      setMushafError('load_failed');
    } finally {
      if (isMountedRef.current) {
        setMushafLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    void loadMushaf();
    return () => {
      isMountedRef.current = false;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      loadingTaskRef.current?.destroy().catch(() => {});
    };
  }, [loadMushaf]);

  const handleUpdateSettings = useCallback((partial: Partial<ReaderSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleToggleCompletePara = useCallback((paraNumber: number) => {
    setCompletedParas((prev) =>
      prev.includes(paraNumber)
        ? prev.filter((n) => n !== paraNumber)
        : [...prev, paraNumber].sort((a, b) => a - b)
    );
  }, []);

  const handleAddBookmark = useCallback(
    (pageIndex: number, note = '') => {
      setBookmarks((prev) => {
        if (prev.some((b) => b.pageIndex === pageIndex)) return prev;
        const item: BookmarkItem = {
          id: `${Date.now()}-${pageIndex}`,
          pageIndex,
          label: getUrduLocationLabel(pageIndex, config),
          note,
          createdAt: new Date().toISOString(),
        };
        return [item, ...prev];
      });
      showToast(`صفحہ ${pageIndex + 1} محفوظ ہو گیا`);
    },
    [config, showToast]
  );

  const handleToggleBookmark = useCallback(
    (pageIndex: number) => {
      const existing = bookmarks.find((b) => b.pageIndex === pageIndex);
      if (existing) {
        setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
        showToast(`بُک مارک ہٹا دیا گیا`);
      } else {
        handleAddBookmark(pageIndex);
      }
    },
    [bookmarks, handleAddBookmark, showToast]
  );

  const handleUpdateBookmarkNote = useCallback((id: string, note: string) => {
    setBookmarks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, note } : item))
    );
  }, []);

  const handleDeleteBookmark = useCallback((id: string) => {
    setBookmarks((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleResetProgress = useCallback(() => {
    setCompletedParas([]);
    showToast('پروگریس ری سیٹ ہو گئی');
  }, [showToast]);

  const handleClearBookmarks = useCallback(() => {
    setBookmarks([]);
    showToast('تمام بُک مارکس صاف ہو گئے');
  }, [showToast]);

  const handleOpenPageIndex = useCallback((pageIndex: number) => {
    setCurrentPageIndex(pageIndex);
    setActiveView('reader');
  }, []);

  const totalPages = mushafDoc ? mushafDoc.numPages : config.totalPdfPages;
  const clampedPageIndex = Math.min(currentPageIndex, Math.max(0, totalPages - 1));

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#FBF9F5] text-[#1C1917] transition-colors dark:bg-[#0F1411] dark:text-[#F2EFE9]"
    >
      {activeView !== 'reader' && (
        <DesktopTopBar
          activeView={activeView}
          onChangeView={setActiveView}
          onResumeReading={() => setActiveView('reader')}
        />
      )}

      {activeView === 'home' && (
        <HomeView
          config={config}
          currentPageIndex={clampedPageIndex}
          totalPages={totalPages}
          completedParas={completedParas}
          bookmarksCount={bookmarks.length}
          onOpenPageIndex={handleOpenPageIndex}
          onChangeView={setActiveView}
        />
      )}

      {activeView === 'reader' && (
        <QuranReaderView
          config={config}
          doc={mushafDoc}
          loading={mushafLoading}
          error={mushafError}
          currentPageIndex={clampedPageIndex}
          bookmarks={bookmarks}
          completedParas={completedParas}
          settings={settings}
          onChangePageIndex={setCurrentPageIndex}
          onUpdateSettings={handleUpdateSettings}
          onToggleBookmark={handleToggleBookmark}
          onToggleCompletePara={handleToggleCompletePara}
          onBackHome={() => setActiveView('home')}
          onRetryLoad={() => void loadMushaf()}
        />
      )}

      {activeView === 'paras' && (
        <ParasView
          config={config}
          totalPages={totalPages}
          currentPageIndex={clampedPageIndex}
          completedParas={completedParas}
          onOpenPageIndex={handleOpenPageIndex}
          onToggleComplete={handleToggleCompletePara}
        />
      )}

      {activeView === 'bookmarks' && (
        <BookmarksView
          config={config}
          bookmarks={bookmarks}
          currentPageIndex={clampedPageIndex}
          onAddBookmark={handleAddBookmark}
          onUpdateBookmarkNote={handleUpdateBookmarkNote}
          onDeleteBookmark={handleDeleteBookmark}
          onOpenPageIndex={handleOpenPageIndex}
        />
      )}

      {activeView === 'settings' && (
        <SettingsView
          settings={settings}
          completedCount={completedParas.length}
          bookmarksCount={bookmarks.length}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClearBookmarks={handleClearBookmarks}
        />
      )}

      <MobileBottomNav
        activeView={activeView}
        onChangeView={setActiveView}
        hideOnMobile={activeView === 'reader'}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="font-urdu pointer-events-none fixed bottom-20 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-[#0D3F1E] px-5 py-2 text-xs font-semibold text-[#FBF9F5] shadow-lg md:bottom-6 dark:bg-[#F2EFE9] dark:text-[#0F1411]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
