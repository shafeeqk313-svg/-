import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Compass,
  List,
  Moon,
  Search,
  Square,
  Sun,
  X,
} from 'lucide-react';
import {
  CENTER_LOGO_URL,
  getParaEndIndex,
  getParaForPageIndex,
  QuranIndexConfig,
} from '../data/quranIndex';
import {
  BookmarkItem,
  ReaderSettings,
  ReadingFilter,
} from '../lib/storage';
import { MushafPageCanvas } from './MushafPageCanvas';

interface QuranReaderViewProps {
  config: QuranIndexConfig;
  doc: PDFDocumentProxy | null;
  loading: boolean;
  error: string | null;
  currentPageIndex: number;
  bookmarks: BookmarkItem[];
  completedParas: number[];
  settings: ReaderSettings;
  onChangePageIndex: (index: number) => void;
  onUpdateSettings: (partial: Partial<ReaderSettings>) => void;
  onToggleBookmark: (pageIndex: number) => void;
  onToggleCompletePara: (paraNumber: number) => void;
  onBackHome: () => void;
  onRetryLoad: () => void;
}

export function QuranReaderView({
  config,
  doc,
  loading,
  error,
  currentPageIndex,
  bookmarks,
  completedParas,
  settings,
  onChangePageIndex,
  onUpdateSettings,
  onToggleBookmark,
  onToggleCompletePara,
  onBackHome,
  onRetryLoad,
}: QuranReaderViewProps) {
  const [controlsVisible, setControlsVisible] = useState(true);
  const [paraSheetOpen, setParaSheetOpen] = useState(false);
  const [jumpModalOpen, setJumpModalOpen] = useState(false);
  const [paraQuery, setParaQuery] = useState('');
  const [pageInput, setPageInput] = useState('');
  const [viewport, setViewport] = useState({ width: 900, height: 700 });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const totalPages = doc ? doc.numPages : config.totalPdfPages;
  const maxIndex = Math.max(0, totalPages - 1);

  const isDualActive = settings.spreadMode === 'dual' && viewport.width >= 960;
  const stepSize = isDualActive ? 2 : 1;

  useEffect(() => {
    const updateSize = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const visibleIndices = useMemo(() => {
    if (!isDualActive) return [currentPageIndex];
    const next = currentPageIndex + 1;
    if (next > maxIndex) return [currentPageIndex];
    return settings.direction === 'rtl'
      ? [next, currentPageIndex]
      : [currentPageIndex, next];
  }, [currentPageIndex, isDualActive, maxIndex, settings.direction]);

  const activePara = getParaForPageIndex(currentPageIndex, config.paras);
  const isBookmarked = bookmarks.some((b) => b.pageIndex === currentPageIndex);
  const isParaDone = activePara ? completedParas.includes(activePara.number) : false;

  const filteredParas = useMemo(() => {
    const q = paraQuery.trim().toLowerCase();
    if (!q) return config.paras;
    return config.paras.filter(
      (p) =>
        String(p.number).includes(q) ||
        p.name.includes(q) ||
        p.transliteration.toLowerCase().includes(q) ||
        String(p.pdfPageIndex + 1) === q
    );
  }, [config.paras, paraQuery]);

  const goNext = () => {
    onChangePageIndex(Math.min(maxIndex, currentPageIndex + stepSize));
  };

  const goPrev = () => {
    onChangePageIndex(Math.max(0, currentPageIndex - stepSize));
  };

  // Keyboard navigation honoring Mushaf RTL direction
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paraSheetOpen || jumpModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (settings.direction === 'rtl') goNext();
        else goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (settings.direction === 'rtl') goPrev();
        else goNext();
      } else if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        onToggleBookmark(currentPageIndex);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const cyclePaperFilter = () => {
    const order: ReadingFilter[] = ['normal', 'sepia', 'night'];
    const idx = order.indexOf(settings.paperFilter);
    const next = order[(idx + 1) % order.length];
    onUpdateSettings({ paperFilter: next });
  };

  const paperLabel =
    settings.paperFilter === 'sepia'
      ? 'سیپیا'
      : settings.paperFilter === 'night'
        ? 'رات'
        : 'دن';

  const handleJumpSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = parseInt(pageInput.trim(), 10);
    if (Number.isNaN(num)) return;
    const clamped = Math.max(1, Math.min(totalPages, num));
    onChangePageIndex(clamped - 1);
    setJumpModalOpen(false);
    setPageInput('');
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      // Swipe right => in RTL Mushaf goes to next page!
      if (settings.direction === 'rtl') {
        if (dx > 0) goNext();
        else goPrev();
      } else {
        if (dx < 0) goNext();
        else goPrev();
      }
    }
  };

  const canvasBg =
    settings.paperFilter === 'night'
      ? 'bg-[#090C0A]'
      : settings.paperFilter === 'sepia'
        ? 'bg-[#EAE0C8]'
        : 'bg-[#EFEAE0] dark:bg-[#0B0F0D]';

  const barSurface =
    settings.paperFilter === 'night'
      ? 'bg-[#0F1411]/95 border-[#243029] text-[#F2EFE9]'
      : 'bg-[#0D3F1E]/95 border-[#14532D] text-[#FBF9F5]';

  const pageMaxHeight = Math.max(360, viewport.height - 44);
  const pageMaxWidth = isDualActive
    ? Math.max(300, Math.min(540, (viewport.width - 120) / 2))
    : Math.max(280, Math.min(720, viewport.width - 24));

  return (
    <div className={`fixed inset-0 z-50 flex flex-col overflow-hidden ${canvasBg}`}>
      {/* Android Top App Bar (tap page to hide/show) */}
      <header
        className={`pt-safe fixed inset-x-0 top-0 z-30 border-b backdrop-blur-md transition-transform duration-200 ${barSurface} ${
          controlsVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-2 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="واپس ہوم پر جائیں"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10"
            >
              <ArrowRight className="h-5 w-5" />
            </button>

            <div className="min-w-0 text-right">
              <div className="flex items-center gap-2 truncate text-sm font-semibold">
                {activePara ? (
                  <>
                    <span>پارہ {activePara.number}</span>
                    <span aria-hidden="true" className="opacity-60">·</span>
                    <span className="font-arabic text-lg leading-none">
                      {activePara.name}
                    </span>
                  </>
                ) : currentPageIndex === config.surahFatihaIndex ? (
                  <span className="font-arabic text-lg leading-none">سورۃ الفاتحہ</span>
                ) : (
                  <span>قرآن کریم</span>
                )}
              </div>
              <div className="tabular-nums text-[11px] text-[#D4E4DA]">
                صفحہ {currentPageIndex + 1} از {totalPages}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {activePara && (
              <button
                type="button"
                onClick={() => onToggleCompletePara(activePara.number)}
                aria-label={isParaDone ? 'پارہ مکمل ہے' : 'پارہ مکمل نشان لگائیں'}
                title={isParaDone ? 'مکمل شدہ' : 'مکمل نشان لگائیں'}
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-white/10 ${
                  isParaDone ? 'text-[#D4AF55]' : 'text-white/80'
                }`}
              >
                <Check className={`h-5 w-5 ${isParaDone ? 'stroke-[2.5]' : ''}`} />
              </button>
            )}

            <button
              type="button"
              onClick={() => onToggleBookmark(currentPageIndex)}
              aria-label={isBookmarked ? 'بُک مارک ہٹائیں' : 'بُک مارک محفوظ کریں'}
              title={isBookmarked ? 'بُک مارک ہٹائیں' : 'بُک مارک محفوظ کریں'}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-white/10 ${
                isBookmarked ? 'text-[#D4AF55]' : 'text-white/90'
              }`}
            >
              <Bookmark className={`h-5 w-5 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Full-Screen Mushaf Stage */}
      <div
        className="flex flex-1 cursor-pointer items-center justify-center px-2 py-4 sm:px-6"
        onClick={() => setControlsVisible((v) => !v)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Subtle Desktop Turn Arrows */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (settings.direction === 'rtl') goPrev();
            else goNext();
          }}
          disabled={settings.direction === 'rtl' ? currentPageIndex <= 0 : currentPageIndex >= maxIndex}
          aria-label="پچھلا صفحہ"
          className={`fixed right-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-xs transition-opacity hover:bg-black/45 disabled:opacity-0 md:flex ${
            controlsVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {!doc ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-w-xs flex-col items-center rounded-xl border border-[#E4DDD0] bg-[#FBF9F5] p-8 text-center shadow-md dark:border-[#243029] dark:bg-[#161D19]"
          >
            <img
              src={CENTER_LOGO_URL}
              alt="النبراس اسلامک سینٹر"
              referrerPolicy="no-referrer"
              className="h-24 w-24 rounded-lg object-cover shadow-sm"
            />
            <h2 className="font-arabic mt-4 text-2xl font-bold text-[#0D3F1E] dark:text-[#78C291]">
              القرآن الکریم
            </h2>
            <p className="font-urdu mt-2 text-xs text-[#5B534A] dark:text-[#A6A298]">
              {error
                ? 'قرآنِ کریم کا صفحہ لوڈ نہیں ہو سکا۔'
                : loading
                  ? 'قرآنِ کریم تیار ہو رہا ہے…'
                  : 'مصحف لوڈ ہو رہا ہے…'}
            </p>
            {error && (
              <button
                type="button"
                onClick={onRetryLoad}
                className="font-urdu mt-4 min-h-[40px] rounded-md bg-[#0D3F1E] px-5 text-xs font-bold text-[#FBF9F5] dark:bg-[#55A674] dark:text-[#0B140E]"
              >
                دوبارہ کوشش کریں
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3">
            {visibleIndices.map((idx) => (
              <MushafPageCanvas
                key={idx}
                doc={doc}
                pageIndex={idx}
                paperFilter={settings.paperFilter}
                maxWidth={pageMaxWidth}
                maxHeight={pageMaxHeight}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (settings.direction === 'rtl') goNext();
            else goPrev();
          }}
          disabled={settings.direction === 'rtl' ? currentPageIndex >= maxIndex : currentPageIndex <= 0}
          aria-label="اگلا صفحہ"
          className={`fixed left-4 top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-xs transition-opacity hover:bg-black/45 disabled:opacity-0 md:flex ${
            controlsVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      </div>

      {/* Android Bottom Reader Control Bar */}
      <footer
        className={`pb-safe fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-md transition-transform duration-200 ${barSurface} ${
          controlsVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="mx-auto max-w-[1280px] px-4 pt-2.5">
          {/* Smooth RTL Page Slider */}
          <div className="flex items-center gap-3">
            <span className="tabular-nums w-9 text-right text-[11px] text-[#D4E4DA]">
              {currentPageIndex + 1}
            </span>
            <input
              type="range"
              min={0}
              max={maxIndex}
              value={currentPageIndex}
              onChange={(e) => onChangePageIndex(Number(e.target.value))}
              dir={settings.direction}
              aria-label="صفحہ منتخب کریں"
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/25 accent-[#D4AF55]"
            />
            <span className="tabular-nums w-9 text-left text-[11px] text-[#D4E4DA]">
              {totalPages}
            </span>
          </div>

          {/* 4 Classic Android Quran Controls */}
          <div className="mt-1 grid h-14 grid-cols-4 items-center">
            <button
              type="button"
              onClick={() => setParaSheetOpen(true)}
              className="flex h-full flex-col items-center justify-center gap-0.5 text-[#FBF9F5] transition-opacity hover:opacity-80"
            >
              <List className="h-5 w-5" aria-hidden="true" />
              <span className="font-urdu-tight text-[11px]">پارے</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPageInput(String(currentPageIndex + 1));
                setJumpModalOpen(true);
              }}
              className="flex h-full flex-col items-center justify-center gap-0.5 text-[#FBF9F5] transition-opacity hover:opacity-80"
            >
              <Compass className="h-5 w-5" aria-hidden="true" />
              <span className="font-urdu-tight text-[11px]">صفحہ</span>
            </button>

            <button
              type="button"
              onClick={cyclePaperFilter}
              className="flex h-full flex-col items-center justify-center gap-0.5 text-[#FBF9F5] transition-opacity hover:opacity-80"
            >
              {settings.paperFilter === 'night' ? (
                <Moon className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Sun className="h-5 w-5" aria-hidden="true" />
              )}
              <span className="font-urdu-tight text-[11px]">موڈ: {paperLabel}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  spreadMode: settings.spreadMode === 'single' ? 'dual' : 'single',
                })
              }
              className="flex h-full flex-col items-center justify-center gap-0.5 text-[#FBF9F5] transition-opacity hover:opacity-80"
            >
              {settings.spreadMode === 'single' ? (
                <Columns2 className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Square className="h-5 w-5" aria-hidden="true" />
              )}
              <span className="font-urdu-tight text-[11px]">
                {settings.spreadMode === 'single' ? 'دو صفحات' : 'ایک صفحہ'}
              </span>
            </button>
          </div>
        </div>
      </footer>

      {/* Para Selection Bottom Sheet / Drawer */}
      {paraSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs md:items-center md:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="پارہ منتخب کریں"
          onClick={(e) => {
            if (e.target === e.currentTarget) setParaSheetOpen(false);
          }}
        >
          <div className="flex h-[82vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-[#FBF9F5] text-[#1C1917] shadow-2xl md:h-[78vh] md:rounded-xl dark:bg-[#161D19] dark:text-[#F2EFE9]">
            <div className="border-b border-[#E4DDD0] p-4 dark:border-[#243029]">
              <div className="flex items-center justify-between">
                <h2 className="font-urdu text-base font-bold">پارہ منتخب کریں</h2>
                <button
                  type="button"
                  onClick={() => setParaSheetOpen(false)}
                  aria-label="بند کریں"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EFEAE0] dark:hover:bg-[#243029]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="relative mt-3">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6359]" />
                <input
                  type="text"
                  value={paraQuery}
                  onChange={(e) => setParaQuery(e.target.value)}
                  placeholder="پارہ نمبر یا نام تلاش کریں..."
                  className="h-10 w-full rounded-lg border border-[#E4DDD0] bg-white pl-3 pr-9 text-sm focus:border-[#0D3F1E] focus:outline-none dark:border-[#2C3A32] dark:bg-[#0F1411] dark:text-[#F2EFE9]"
                />
              </div>
            </div>

            <div className="quiet-scroll flex-1 overflow-y-auto p-2">
              {!paraQuery && (
                <button
                  type="button"
                  onClick={() => {
                    onChangePageIndex(config.surahFatihaIndex);
                    setParaSheetOpen(false);
                  }}
                  className="mb-1 flex min-h-[54px] w-full items-center justify-between rounded-lg px-3 py-2 text-right transition-colors hover:bg-[#EFEAE0] dark:hover:bg-[#202923]"
                >
                  <div>
                    <div className="font-arabic text-xl font-bold">سورۃ الفاتحہ</div>
                    <div className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
                      صفحہ {config.surahFatihaIndex + 1}
                    </div>
                  </div>
                  <span className="font-urdu text-xs text-[#926829] dark:text-[#D4AF55]">
                    آغازِ قرآن
                  </span>
                </button>
              )}

              <ul className="divide-y divide-[#E4DDD0]/60 dark:divide-[#243029]">
                {filteredParas.map((para) => {
                  const isCurrent = activePara?.number === para.number;
                  const endIdx = getParaEndIndex(para.number, config.paras, totalPages);
                  const isDone = completedParas.includes(para.number);
                  return (
                    <li key={para.number}>
                      <button
                        type="button"
                        onClick={() => {
                          onChangePageIndex(para.pdfPageIndex);
                          setParaSheetOpen(false);
                        }}
                        className={`flex min-h-[56px] w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-right transition-colors ${
                          isCurrent
                            ? 'bg-[#0D3F1E]/10 text-[#0D3F1E] dark:bg-[#55A674]/15 dark:text-[#78C291]'
                            : 'hover:bg-[#EFEAE0] dark:hover:bg-[#202923]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`tabular-nums flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                              isCurrent
                                ? 'bg-[#0D3F1E] text-[#FBF9F5] dark:bg-[#55A674] dark:text-[#0B140E]'
                                : 'bg-[#EFEAE0] text-[#1C1917] dark:bg-[#243029] dark:text-[#F2EFE9]'
                            }`}
                          >
                            {para.number}
                          </span>
                          <div>
                            <div className="font-arabic text-xl font-bold leading-snug">
                              {para.name}
                            </div>
                            <div className="tabular-nums text-[11px] text-[#5B534A] dark:text-[#A6A298]">
                              صفحہ {para.pdfPageIndex + 1} تا {endIdx + 1}
                            </div>
                          </div>
                        </div>

                        {isDone && (
                          <Check className="h-4 w-4 text-[#0D3F1E] dark:text-[#78C291]" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Go to Page Dialog */}
      {jumpModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="صفحہ نمبر پر جائیں"
          onClick={(e) => {
            if (e.target === e.currentTarget) setJumpModalOpen(false);
          }}
        >
          <form
            onSubmit={handleJumpSubmit}
            className="w-full max-w-sm rounded-xl border border-[#E4DDD0] bg-[#FBF9F5] p-6 text-[#1C1917] shadow-2xl dark:border-[#243029] dark:bg-[#161D19] dark:text-[#F2EFE9]"
          >
            <h2 className="font-urdu text-lg font-bold">صفحہ نمبر پر جائیں</h2>
            <p className="mt-1 text-xs text-[#5B534A] dark:text-[#A6A298]">
              1 سے {totalPages} کے درمیان صفحہ نمبر درج کریں
            </p>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              autoFocus
              className="tabular-nums mt-4 h-12 w-full rounded-lg border border-[#E4DDD0] bg-white px-4 text-center text-lg font-bold focus:border-[#0D3F1E] focus:outline-none dark:border-[#2C3A32] dark:bg-[#0F1411]"
            />
            <div className="mt-5 flex items-center gap-2">
              <button
                type="submit"
                className="font-urdu h-11 flex-1 rounded-lg bg-[#0D3F1E] text-sm font-bold text-[#FBF9F5] hover:bg-[#092C15] dark:bg-[#55A674] dark:text-[#0B140E]"
              >
                جائیں
              </button>
              <button
                type="button"
                onClick={() => setJumpModalOpen(false)}
                className="font-urdu h-11 rounded-lg border border-[#E4DDD0] px-4 text-sm text-[#5B534A] hover:bg-[#F3EFE7] dark:border-[#2C3A32] dark:text-[#A6A298]"
              >
                منسوخ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
