import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, Search } from 'lucide-react';
import {
  getParaEndIndex,
  QuranIndexConfig,
} from '../data/quranIndex';

interface ParasViewProps {
  config: QuranIndexConfig;
  totalPages: number;
  currentPageIndex: number;
  completedParas: number[];
  onOpenPageIndex: (index: number) => void;
  onToggleComplete: (paraNumber: number) => void;
}

type StatusFilter = 'all' | 'remaining' | 'completed';

export function ParasView({
  config,
  totalPages,
  currentPageIndex,
  completedParas,
  onOpenPageIndex,
  onToggleComplete,
}: ParasViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return config.paras.filter((para) => {
      const done = completedParas.includes(para.number);
      if (filter === 'completed' && !done) return false;
      if (filter === 'remaining' && done) return false;
      if (!q) return true;
      return (
        String(para.number).includes(q) ||
        para.name.includes(q) ||
        para.transliteration.toLowerCase().includes(q) ||
        String(para.pdfPageIndex + 1) === q
      );
    });
  }, [completedParas, config.paras, filter, query]);

  const completedCount = completedParas.length;

  return (
    <main className="mx-auto max-w-[1160px] px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4DDD0] pb-6 sm:flex-row sm:items-end dark:border-[#243029]">
        <div>
          <h1 className="font-urdu text-2xl font-bold text-[#1C1917] sm:text-3xl dark:text-[#F2EFE9]">
            فہرستِ پارہ جات
          </h1>
          <p className="tabular-nums mt-1 text-xs text-[#5B534A] dark:text-[#A6A298]">
            30 پارے · {totalPages} صفحات · {completedCount} مکمل
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenPageIndex(config.surahFatihaIndex)}
          className="font-urdu inline-flex min-h-[42px] shrink-0 items-center gap-2 self-start rounded-lg border border-[#E4DDD0] bg-white px-4 text-xs font-semibold text-[#1C1917] transition-colors hover:border-[#0D3F1E] sm:self-auto dark:border-[#243029] dark:bg-[#161D19] dark:text-[#F2EFE9] dark:hover:border-[#55A674]"
        >
          <BookOpen className="h-4 w-4 text-[#926829] dark:text-[#D4AF55]" aria-hidden="true" />
          <span>سورۃ الفاتحہ (صفحہ {config.surahFatihaIndex + 1})</span>
        </button>
      </div>

      {/* Search & Segmented Filter */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6359]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="پارہ نمبر، نام یا صفحہ تلاش کریں..."
            aria-label="پارہ تلاش کریں"
            className="h-11 w-full rounded-lg border border-[#E4DDD0] bg-white pl-3 pr-9 text-sm text-[#1C1917] placeholder:text-[#787066] focus:border-[#0D3F1E] focus:outline-none dark:border-[#243029] dark:bg-[#161D19] dark:text-[#F2EFE9] dark:focus:border-[#55A674]"
          />
        </div>

        <div className="flex w-fit items-center gap-1 rounded-lg border border-[#E4DDD0] bg-[#EFEAE0] p-1 dark:border-[#243029] dark:bg-[#141A16]">
          {(
            [
              { id: 'all', label: `تمام (${config.paras.length})` },
              { id: 'remaining', label: `باقی (${config.paras.length - completedCount})` },
              { id: 'completed', label: `مکمل (${completedCount})` },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`font-urdu whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                filter === tab.id
                  ? 'bg-white text-[#0D3F1E] shadow-xs dark:bg-[#232D27] dark:text-[#78C291]'
                  : 'text-[#5B534A] hover:text-[#1C1917] dark:text-[#A6A298] dark:hover:text-[#F2EFE9]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Para Cards / List */}
      {filtered.length === 0 ? (
        <div className="font-urdu mt-10 rounded-lg border border-[#E4DDD0] bg-white px-6 py-12 text-center text-sm text-[#5B534A] dark:border-[#243029] dark:bg-[#161D19] dark:text-[#A6A298]">
          کوئی پارہ نہیں ملا۔
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((para) => {
            const endIdx = getParaEndIndex(para.number, config.paras, totalPages);
            const isCurrent =
              currentPageIndex >= para.pdfPageIndex && currentPageIndex <= endIdx;
            const isDone = completedParas.includes(para.number);

            return (
              <div
                key={para.number}
                className={`flex flex-col justify-between rounded-lg border bg-white p-4 transition-colors dark:bg-[#161D19] ${
                  isCurrent
                    ? 'border-[#0D3F1E] dark:border-[#55A674]'
                    : 'border-[#E4DDD0] hover:border-[#C9C1B4] dark:border-[#243029] dark:hover:border-[#3A4A40]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenPageIndex(para.pdfPageIndex)}
                  className="flex w-full items-center justify-between gap-3 text-right"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`tabular-nums flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                        isCurrent
                          ? 'bg-[#0D3F1E] text-[#FBF9F5] dark:bg-[#55A674] dark:text-[#0B140E]'
                          : 'bg-[#F3EFE7] text-[#0D3F1E] dark:bg-[#222C26] dark:text-[#78C291]'
                      }`}
                    >
                      {para.number}
                    </span>
                    <div className="min-w-0">
                      <div className="font-arabic truncate text-2xl font-bold leading-snug text-[#1C1917] dark:text-[#F2EFE9]">
                        {para.name}
                      </div>
                      <div className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
                        صفحہ {para.pdfPageIndex + 1} تا {endIdx + 1}
                      </div>
                    </div>
                  </div>
                  <ArrowLeft className="h-4 w-4 shrink-0 text-[#8C8378]" aria-hidden="true" />
                </button>

                <div className="mt-3 flex items-center justify-between border-t border-[#E4DDD0]/70 pt-2.5 dark:border-[#243029]">
                  <span className="text-[11px] text-[#787066] dark:text-[#98938A]">
                    {para.transliteration}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleComplete(para.number)}
                    className={`font-urdu inline-flex min-h-[32px] items-center gap-1 rounded-md px-2 text-xs font-medium transition-colors ${
                      isDone
                        ? 'text-[#0D3F1E] dark:text-[#78C291]'
                        : 'text-[#6B6359] hover:text-[#0D3F1E] dark:text-[#98938A] dark:hover:text-[#78C291]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isDone ? 'مکمل' : 'نشان لگائیں'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
