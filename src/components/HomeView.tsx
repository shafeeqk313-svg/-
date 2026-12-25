import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Compass,
  List,
} from 'lucide-react';
import {
  CENTER_LOGO_URL,
  getParaForPageIndex,
  getUrduLocationLabel,
  QuranIndexConfig,
} from '../data/quranIndex';
import { ViewMode } from '../lib/storage';

interface HomeViewProps {
  config: QuranIndexConfig;
  currentPageIndex: number;
  totalPages: number;
  completedParas: number[];
  bookmarksCount: number;
  onOpenPageIndex: (pageIndex: number) => void;
  onChangeView: (view: ViewMode) => void;
}

export function HomeView({
  config,
  currentPageIndex,
  totalPages,
  completedParas,
  bookmarksCount,
  onOpenPageIndex,
  onChangeView,
}: HomeViewProps) {
  const [pageInput, setPageInput] = useState('');
  const [showPagePrompt, setShowPagePrompt] = useState(false);

  const lastLabel = getUrduLocationLabel(currentPageIndex, config);
  const activePara = getParaForPageIndex(currentPageIndex, config.paras);
  const completedCount = completedParas.length;
  const progressPct = Math.round((completedCount / config.paras.length) * 100);

  const featuredParas = [
    config.paras[0],
    config.paras[14],
    config.paras[28],
    config.paras[29],
  ].filter(Boolean);

  const handleGoToPage = (e: FormEvent) => {
    e.preventDefault();
    const num = parseInt(pageInput.trim(), 10);
    if (Number.isNaN(num)) return;
    const clamped = Math.max(1, Math.min(totalPages, num));
    setShowPagePrompt(false);
    setPageInput('');
    onOpenPageIndex(clamped - 1);
  };

  return (
    <main className="mx-auto max-w-[1160px] px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
      {/* Main Hero Banner with Uploaded Al-Nibras Islamic Center Logo */}
      <section className="overflow-hidden rounded-xl border border-[#0D3F1E]/20 bg-[#062712] text-[#FBF9F5] shadow-sm dark:border-[#243029]">
        <div className="grid grid-cols-1 items-stretch md:grid-cols-[0.85fr_1.15fr]">
          {/* Emblem Panel */}
          <div className="flex items-center justify-center bg-[#041C0C] p-6 sm:p-8">
            <img
              src={CENTER_LOGO_URL}
              alt="النبراس اسلامک سینٹر — Al-Nibras Islamic Center"
              referrerPolicy="no-referrer"
              className="aspect-square w-full max-w-[240px] rounded-lg object-cover shadow-lg sm:max-w-[280px]"
            />
          </div>

          {/* Primary Welcome & Resume Control */}
          <div className="flex flex-col justify-center p-6 text-right sm:p-8 lg:p-10">
            <p className="font-urdu text-sm font-medium text-[#D9B866]">
              النبراس اسلامک سینٹر پیش کرتا ہے
            </p>
            <h1 className="font-arabic mt-1 text-4xl font-bold leading-tight text-[#FBF9F5] sm:text-5xl">
              القرآن الکریم
            </h1>
            <p className="font-urdu mt-2 text-sm text-[#D7E4DB] sm:text-base">
              15 لائن حافظی قرآنِ مجید — تمام 30 پارے اور {totalPages} صفحات
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenPageIndex(currentPageIndex)}
                className="font-urdu inline-flex min-h-[48px] items-center gap-2.5 rounded-lg bg-[#D4AF55] px-6 py-2 text-sm font-bold text-[#092111] transition-colors hover:bg-[#E0BE6B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF55]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>تلاوت جاری رکھیں</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenPageIndex(config.surahFatihaIndex)}
                className="font-urdu inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#FBF9F5]/25 px-5 py-2 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#FBF9F5]/10"
              >
                <span>سورۃ الفاتحہ</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-4 text-xs text-[#B7CBBF]">
              آخری مقام: <span className="font-semibold text-[#FBF9F5]">{lastLabel}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">صفحہ {currentPageIndex + 1}</span>
              {activePara && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{activePara.transliteration}</span>
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Primary Android App Action Tiles (2x2 on mobile, 4-col on desktop) */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onChangeView('paras')}
          className="flex min-h-[104px] flex-col justify-between rounded-lg border border-[#E4DDD0] bg-white p-4 text-right transition-colors hover:border-[#0D3F1E] sm:p-5 dark:border-[#243029] dark:bg-[#161D19] dark:hover:border-[#55A674]"
        >
          <List className="h-5 w-5 text-[#0D3F1E] dark:text-[#78C291]" aria-hidden="true" />
          <div>
            <div className="font-urdu text-base font-bold text-[#1C1917] dark:text-[#F2EFE9]">
              30 پارے
            </div>
            <div className="text-xs text-[#5B534A] dark:text-[#A6A298]">
              مکمل فہرست
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenPageIndex(config.surahFatihaIndex)}
          className="flex min-h-[104px] flex-col justify-between rounded-lg border border-[#E4DDD0] bg-white p-4 text-right transition-colors hover:border-[#0D3F1E] sm:p-5 dark:border-[#243029] dark:bg-[#161D19] dark:hover:border-[#55A674]"
        >
          <BookOpen className="h-5 w-5 text-[#926829] dark:text-[#D4AF55]" aria-hidden="true" />
          <div>
            <div className="font-urdu text-base font-bold text-[#1C1917] dark:text-[#F2EFE9]">
              سورۃ الفاتحہ
            </div>
            <div className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
              صفحہ {config.surahFatihaIndex + 1}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChangeView('bookmarks')}
          className="flex min-h-[104px] flex-col justify-between rounded-lg border border-[#E4DDD0] bg-white p-4 text-right transition-colors hover:border-[#0D3F1E] sm:p-5 dark:border-[#243029] dark:bg-[#161D19] dark:hover:border-[#55A674]"
        >
          <Bookmark className="h-5 w-5 text-[#0D3F1E] dark:text-[#78C291]" aria-hidden="true" />
          <div>
            <div className="font-urdu text-base font-bold text-[#1C1917] dark:text-[#F2EFE9]">
              بُک مارکس
            </div>
            <div className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
              {bookmarksCount} محفوظ صفحات
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setShowPagePrompt(true)}
          className="flex min-h-[104px] flex-col justify-between rounded-lg border border-[#E4DDD0] bg-white p-4 text-right transition-colors hover:border-[#0D3F1E] sm:p-5 dark:border-[#243029] dark:bg-[#161D19] dark:hover:border-[#55A674]"
        >
          <Compass className="h-5 w-5 text-[#926829] dark:text-[#D4AF55]" aria-hidden="true" />
          <div>
            <div className="font-urdu text-base font-bold text-[#1C1917] dark:text-[#F2EFE9]">
              صفحہ تلاش کریں
            </div>
            <div className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
              صفحہ 1 تا {totalPages}
            </div>
          </div>
        </button>
      </section>

      {/* Khatam Progress Summary */}
      <section className="mt-6 rounded-lg border border-[#E4DDD0] bg-white p-5 dark:border-[#243029] dark:bg-[#161D19]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-urdu text-base font-bold text-[#1C1917] dark:text-[#F2EFE9]">
              ختمِ قرآن پروگریس
            </h2>
            <p className="text-xs text-[#5B534A] dark:text-[#A6A298]">
              تلاوت کے دوران مکمل ہونے والے پاروں پر نشان لگائیں
            </p>
          </div>
          <span className="tabular-nums text-sm font-bold text-[#0D3F1E] dark:text-[#78C291]">
            {completedCount} / {config.paras.length} پارے
          </span>
        </div>
        <div
          className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[#ECE6DA] dark:bg-[#243029]"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-[#0D3F1E] transition-transform duration-300 ease-out dark:bg-[#55A674]"
            style={{
              width: '100%',
              transformOrigin: 'right center',
              transform: `scaleX(${progressPct / 100})`,
            }}
          />
        </div>
      </section>

      {/* Featured Quick Jump Paras */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-urdu text-lg font-bold text-[#1C1917] dark:text-[#F2EFE9]">
            اہم پارے
          </h2>
          <button
            type="button"
            onClick={() => onChangeView('paras')}
            className="font-urdu inline-flex items-center gap-1 text-xs font-semibold text-[#0D3F1E] hover:underline dark:text-[#78C291]"
          >
            <span>تمام 30 پارے دیکھیں</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {featuredParas.map((para) => (
            <button
              key={para.number}
              type="button"
              onClick={() => onOpenPageIndex(para.pdfPageIndex)}
              className="flex flex-col justify-between rounded-lg border border-[#E4DDD0] bg-white p-4 text-right transition-colors hover:border-[#0D3F1E] dark:border-[#243029] dark:bg-[#161D19] dark:hover:border-[#55A674]"
            >
              <span className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
                پارہ {para.number}
              </span>
              <span className="font-arabic my-2 text-2xl font-bold text-[#1C1917] sm:text-3xl dark:text-[#F2EFE9]">
                {para.name}
              </span>
              <span className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
                صفحہ {para.pdfPageIndex + 1}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Go to Page Modal */}
      {showPagePrompt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="صفحہ نمبر پر جائیں"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPagePrompt(false);
          }}
        >
          <form
            onSubmit={handleGoToPage}
            className="w-full max-w-sm rounded-xl border border-[#E4DDD0] bg-[#FBF9F5] p-6 shadow-xl dark:border-[#243029] dark:bg-[#161D19]"
          >
            <h2 className="font-urdu text-lg font-bold text-[#1C1917] dark:text-[#F2EFE9]">
              صفحہ نمبر پر جائیں
            </h2>
            <p className="mt-1 text-xs text-[#5B534A] dark:text-[#A6A298]">
              1 سے {totalPages} کے درمیان کوئی صفحہ نمبر لکھیں
            </p>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              autoFocus
              placeholder={`مثلاً ${config.surahFatihaIndex + 1}`}
              className="tabular-nums mt-4 h-12 w-full rounded-lg border border-[#E4DDD0] bg-white px-4 text-center text-lg font-semibold text-[#1C1917] focus:border-[#0D3F1E] focus:outline-none dark:border-[#2C3A32] dark:bg-[#0F1411] dark:text-[#F2EFE9] dark:focus:border-[#55A674]"
            />
            <div className="mt-5 flex items-center gap-2">
              <button
                type="submit"
                className="font-urdu h-11 flex-1 rounded-lg bg-[#0D3F1E] text-sm font-bold text-[#FBF9F5] hover:bg-[#092C15] dark:bg-[#55A674] dark:text-[#0B140E]"
              >
                صفحہ کھولیں
              </button>
              <button
                type="button"
                onClick={() => setShowPagePrompt(false)}
                className="font-urdu h-11 rounded-lg border border-[#E4DDD0] px-4 text-sm font-medium text-[#5B534A] hover:bg-[#F3EFE7] dark:border-[#2C3A32] dark:text-[#A6A298] dark:hover:bg-[#1F2923]"
              >
                منسوخ
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
