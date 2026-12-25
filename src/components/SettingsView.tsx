import { useState } from 'react';
import { Moon, RotateCcw, Smartphone, Sun, Trash2 } from 'lucide-react';
import { CENTER_LOGO_URL } from '../data/quranIndex';
import { ReaderSettings, ReadingFilter } from '../lib/storage';

interface SettingsViewProps {
  settings: ReaderSettings;
  completedCount: number;
  bookmarksCount: number;
  onUpdateSettings: (partial: Partial<ReaderSettings>) => void;
  onResetProgress: () => void;
  onClearBookmarks: () => void;
}

export function SettingsView({
  settings,
  completedCount,
  bookmarksCount,
  onUpdateSettings,
  onResetProgress,
  onClearBookmarks,
}: SettingsViewProps) {
  const [confirmAction, setConfirmAction] = useState<'progress' | 'bookmarks' | null>(null);

  const paperOptions: { id: ReadingFilter; label: string; desc: string }[] = [
    { id: 'normal', label: 'دن کا موڈ', desc: 'صاف سفید کاغذ' },
    { id: 'sepia', label: 'سیپیا موڈ', desc: 'آنکھوں کے لیے نرم گرم رنگ' },
    { id: 'night', label: 'رات کا موڈ', desc: 'کم روشنی میں آرام دہ تلاوت' },
  ];

  return (
    <main className="mx-auto max-w-[820px] px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      <div className="border-b border-[#E4DDD0] pb-6 dark:border-[#243029]">
        <h1 className="font-urdu text-2xl font-bold text-[#1C1917] sm:text-3xl dark:text-[#F2EFE9]">
          ایپ سیٹنگز
        </h1>
        <p className="font-urdu mt-1 text-xs text-[#5B534A] dark:text-[#A6A298]">
          تلاوت کی سہولت اور ظاہری شکل اپنی مرضی کے مطابق منتخب کریں
        </p>
      </div>

      <div className="mt-6 space-y-6">
        {/* Reading Paper Filter */}
        <section className="rounded-lg border border-[#E4DDD0] bg-white p-5 dark:border-[#243029] dark:bg-[#161D19]">
          <h2 className="font-urdu text-base font-bold text-[#1C1917] dark:text-[#F2EFE9]">
            تلاوت کا کاغذی موڈ
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {paperOptions.map((opt) => {
              const active = settings.paperFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ paperFilter: opt.id })}
                  className={`rounded-lg border p-3.5 text-right transition-colors ${
                    active
                      ? 'border-[#0D3F1E] bg-[#0D3F1E]/5 text-[#0D3F1E] dark:border-[#55A674] dark:bg-[#55A674]/15 dark:text-[#78C291]'
                      : 'border-[#E4DDD0] hover:bg-[#FBF9F5] dark:border-[#243029] dark:hover:bg-[#1D2621]'
                  }`}
                >
                  <div className="font-urdu text-sm font-bold">{opt.label}</div>
                  <div className="text-[11px] text-[#5B534A] dark:text-[#A6A298]">
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* App Appearance & Layout */}
        <section className="divide-y divide-[#E4DDD0] rounded-lg border border-[#E4DDD0] bg-white dark:divide-[#243029] dark:border-[#243029] dark:bg-[#161D19]">
          <div className="flex items-center justify-between gap-4 p-5">
            <div>
              <h3 className="font-urdu text-sm font-bold text-[#1C1917] dark:text-[#F2EFE9]">
                ایپ تھیم
              </h3>
              <p className="text-xs text-[#5B534A] dark:text-[#A6A298]">
                مکمل ایپ کے لیے روشن یا تاریک موڈ
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  theme: settings.theme === 'dark' ? 'light' : 'dark',
                })
              }
              className="font-urdu inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E4DDD0] px-4 text-xs font-semibold text-[#1C1917] hover:bg-[#F3EFE7] dark:border-[#2C3A32] dark:text-[#F2EFE9] dark:hover:bg-[#202923]"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[#D4AF55]" />
                  <span>روشن</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#0D3F1E]" />
                  <span>تاریک</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 p-5">
            <div>
              <h3 className="font-urdu text-sm font-bold text-[#1C1917] dark:text-[#F2EFE9]">
                صفحہ پلٹنے کا انداز
              </h3>
              <p className="text-xs text-[#5B534A] dark:text-[#A6A298]">
                مصحف کے مطابق دائیں سے بائیں یا بائیں سے دائیں
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-[#E4DDD0] bg-[#EFEAE0] p-0.5 dark:border-[#243029] dark:bg-[#0F1411]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ direction: 'rtl' })}
                className={`font-urdu rounded-md px-3 py-1.5 text-xs font-medium ${
                  settings.direction === 'rtl'
                    ? 'bg-white text-[#0D3F1E] shadow-xs dark:bg-[#232D27] dark:text-[#78C291]'
                    : 'text-[#5B534A] dark:text-[#A6A298]'
                }`}
              >
                دائیں سے بائیں
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ direction: 'ltr' })}
                className={`font-urdu rounded-md px-3 py-1.5 text-xs font-medium ${
                  settings.direction === 'ltr'
                    ? 'bg-white text-[#0D3F1E] shadow-xs dark:bg-[#232D27] dark:text-[#78C291]'
                    : 'text-[#5B534A] dark:text-[#A6A298]'
                }`}
              >
                بائیں سے دائیں
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-5">
            <div>
              <h3 className="font-urdu text-sm font-bold text-[#1C1917] dark:text-[#F2EFE9]">
                صفحات کا لے آؤٹ
              </h3>
              <p className="text-xs text-[#5B534A] dark:text-[#A6A298]">
                بڑی اسکرین پر ایک صفحہ یا دو صفحات ایک ساتھ
              </p>
            </div>
            <div className="flex items-center rounded-lg border border-[#E4DDD0] bg-[#EFEAE0] p-0.5 dark:border-[#243029] dark:bg-[#0F1411]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ spreadMode: 'single' })}
                className={`font-urdu rounded-md px-3 py-1.5 text-xs font-medium ${
                  settings.spreadMode === 'single'
                    ? 'bg-white text-[#0D3F1E] shadow-xs dark:bg-[#232D27] dark:text-[#78C291]'
                    : 'text-[#5B534A] dark:text-[#A6A298]'
                }`}
              >
                ایک صفحہ
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ spreadMode: 'dual' })}
                className={`font-urdu rounded-md px-3 py-1.5 text-xs font-medium ${
                  settings.spreadMode === 'dual'
                    ? 'bg-white text-[#0D3F1E] shadow-xs dark:bg-[#232D27] dark:text-[#78C291]'
                    : 'text-[#5B534A] dark:text-[#A6A298]'
                }`}
              >
                دو صفحات
              </button>
            </div>
          </div>
        </section>

        {/* Data Management */}
        <section className="divide-y divide-[#E4DDD0] rounded-lg border border-[#E4DDD0] bg-white dark:divide-[#243029] dark:border-[#243029] dark:bg-[#161D19]">
          <div className="flex items-center justify-between gap-4 p-5">
            <div>
              <h3 className="font-urdu text-sm font-bold text-[#1C1917] dark:text-[#F2EFE9]">
                ختمِ قرآن پروگریس ری سیٹ کریں
              </h3>
              <p className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
                موجودہ پروگریس: {completedCount} / 30 پارے مکمل
              </p>
            </div>
            {confirmAction === 'progress' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmAction(null);
                  }}
                  className="font-urdu h-9 rounded-md bg-[#9A3412] px-3 text-xs font-bold text-white"
                >
                  جی ہاں
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="font-urdu h-9 rounded-md border border-[#E4DDD0] px-3 text-xs dark:border-[#2C3A32]"
                >
                  نہیں
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={completedCount === 0}
                onClick={() => setConfirmAction('progress')}
                className="font-urdu inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4DDD0] px-3.5 text-xs font-medium text-[#5B534A] hover:text-[#9A3412] disabled:opacity-40 dark:border-[#2C3A32] dark:text-[#A6A298]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>ری سیٹ</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 p-5">
            <div>
              <h3 className="font-urdu text-sm font-bold text-[#1C1917] dark:text-[#F2EFE9]">
                تمام بُک مارکس صاف کریں
              </h3>
              <p className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
                محفوظ بُک مارکس: {bookmarksCount}
              </p>
            </div>
            {confirmAction === 'bookmarks' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearBookmarks();
                    setConfirmAction(null);
                  }}
                  className="font-urdu h-9 rounded-md bg-[#9A3412] px-3 text-xs font-bold text-white"
                >
                  حذف کریں
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAction(null)}
                  className="font-urdu h-9 rounded-md border border-[#E4DDD0] px-3 text-xs dark:border-[#2C3A32]"
                >
                  منسوخ
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={bookmarksCount === 0}
                onClick={() => setConfirmAction('bookmarks')}
                className="font-urdu inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4DDD0] px-3.5 text-xs font-medium text-[#5B534A] hover:text-[#9A3412] disabled:opacity-40 dark:border-[#2C3A32] dark:text-[#A6A298]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>صاف کریں</span>
              </button>
            )}
          </div>
        </section>

        {/* Android Home Screen Tip */}
        <section className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7]/70 p-5 dark:border-[#243029] dark:bg-[#131915]">
          <div className="flex items-center gap-2.5 text-[#0D3F1E] dark:text-[#78C291]">
            <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h2 className="font-urdu text-sm font-bold">
              اینڈرائیڈ موبائل پر ایپ کی طرح استعمال کریں
            </h2>
          </div>
          <p className="font-urdu mt-2 text-xs leading-relaxed text-[#5B534A] dark:text-[#A6A298]">
            اینڈرائیڈ کروم براؤزر میں اوپر تین نقطوں والے مینو کو کھول کر &ldquo;Add to Home screen&rdquo; یا &ldquo;Install app&rdquo; منتخب کریں تاکہ یہ آپ کے فون میں عام ایپ کی طرح شامل ہو جائے۔
          </p>
        </section>

        {/* About Card */}
        <section className="flex items-center gap-4 rounded-lg border border-[#E4DDD0] bg-white p-5 dark:border-[#243029] dark:bg-[#161D19]">
          <img
            src={CENTER_LOGO_URL}
            alt="النبراس اسلامک سینٹر"
            referrerPolicy="no-referrer"
            className="h-16 w-16 shrink-0 rounded-lg object-cover shadow-sm"
          />
          <div>
            <h2 className="font-arabic text-xl font-bold text-[#0D3F1E] dark:text-[#78C291]">
              قرآن کریم — النبراس اسلامک سینٹر
            </h2>
            <p className="font-urdu mt-0.5 text-xs text-[#5B534A] dark:text-[#A6A298]">
              15 لائن حافظی قرآنِ مجید · تمام 30 پارے · 621 صفحات
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
