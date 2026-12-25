import { useState } from 'react';
import { ArrowLeft, Bookmark, Plus, Trash2 } from 'lucide-react';
import {
  getUrduLocationLabel,
  QuranIndexConfig,
} from '../data/quranIndex';
import { BookmarkItem } from '../lib/storage';

interface BookmarksViewProps {
  config: QuranIndexConfig;
  bookmarks: BookmarkItem[];
  currentPageIndex: number;
  onAddBookmark: (pageIndex: number, note: string) => void;
  onUpdateBookmarkNote: (id: string, note: string) => void;
  onDeleteBookmark: (id: string) => void;
  onOpenPageIndex: (pageIndex: number) => void;
}

export function BookmarksView({
  config,
  bookmarks,
  currentPageIndex,
  onAddBookmark,
  onUpdateBookmarkNote,
  onDeleteBookmark,
  onOpenPageIndex,
}: BookmarksViewProps) {
  const [newNote, setNewNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingNote, setEditingNote] = useState('');

  const sorted = [...bookmarks].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const alreadySaved = bookmarks.some((b) => b.pageIndex === currentPageIndex);

  const handleAdd = () => {
    onAddBookmark(currentPageIndex, newNote.trim());
    setNewNote('');
  };

  const commitEdit = (id: string) => {
    onUpdateBookmarkNote(id, editingNote.trim());
    setEditingId(null);
    setEditingNote('');
  };

  return (
    <main className="mx-auto max-w-[920px] px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      <div className="border-b border-[#E4DDD0] pb-6 dark:border-[#243029]">
        <h1 className="font-urdu text-2xl font-bold text-[#1C1917] sm:text-3xl dark:text-[#F2EFE9]">
          محفوظ بُک مارکس
        </h1>
        <p className="tabular-nums mt-1 text-xs text-[#5B534A] dark:text-[#A6A298]">
          {bookmarks.length} محفوظ مقامات
        </p>
      </div>

      {/* Quick Save Current Page */}
      <div className="mt-5 flex flex-col gap-3 rounded-lg border border-[#E4DDD0] bg-white p-4 sm:flex-row sm:items-center dark:border-[#243029] dark:bg-[#161D19]">
        <div className="shrink-0 sm:w-44">
          <div className="text-[11px] text-[#5B534A] dark:text-[#A6A298]">موجودہ صفحہ</div>
          <div className="font-arabic truncate text-lg font-bold text-[#1C1917] dark:text-[#F2EFE9]">
            {getUrduLocationLabel(currentPageIndex, config)}
          </div>
          <div className="tabular-nums text-[11px] text-[#5B534A] dark:text-[#A6A298]">
            صفحہ {currentPageIndex + 1}
          </div>
        </div>

        <input
          type="text"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="یادداشت لکھیں (اختیاری)..."
          className="h-11 flex-1 rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] px-3 text-sm text-[#1C1917] focus:border-[#0D3F1E] focus:outline-none dark:border-[#243029] dark:bg-[#0F1411] dark:text-[#F2EFE9]"
        />

        <button
          type="button"
          onClick={handleAdd}
          disabled={alreadySaved}
          className="font-urdu inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0D3F1E] px-5 text-xs font-bold text-[#FBF9F5] hover:bg-[#092C15] disabled:opacity-50 dark:bg-[#55A674] dark:text-[#0B140E]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{alreadySaved ? 'محفوظ ہے' : 'محفوظ کریں'}</span>
        </button>
      </div>

      {/* Saved List */}
      <div className="mt-6">
        {sorted.length === 0 ? (
          <div className="rounded-lg border border-[#E4DDD0] bg-white px-6 py-14 text-center dark:border-[#243029] dark:bg-[#161D19]">
            <Bookmark className="mx-auto h-6 w-6 text-[#926829] dark:text-[#D4AF55]" />
            <p className="font-urdu mt-3 text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              ابھی کوئی بُک مارک محفوظ نہیں ہے
            </p>
            <p className="font-urdu mt-1 text-xs text-[#5B534A] dark:text-[#A6A298]">
              تلاوت کے دوران بُک مارک آئیکن دبا کر کوئی بھی صفحہ محفوظ کر لیں
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E4DDD0] border-y border-[#E4DDD0] dark:divide-[#243029] dark:border-[#243029]">
            {sorted.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-arabic text-xl font-bold text-[#1C1917] dark:text-[#F2EFE9]">
                        {item.label}
                      </span>
                      <span aria-hidden="true" className="text-[#8C8378]">·</span>
                      <span className="tabular-nums text-xs text-[#5B534A] dark:text-[#A6A298]">
                        صفحہ {item.pageIndex + 1}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="mt-2 flex max-w-md items-center gap-2">
                        <input
                          type="text"
                          value={editingNote}
                          onChange={(e) => setEditingNote(e.target.value)}
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(item.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          className="h-9 flex-1 rounded-md border border-[#0D3F1E] bg-white px-2.5 text-sm dark:border-[#55A674] dark:bg-[#161D19]"
                        />
                        <button
                          type="button"
                          onClick={() => commitEdit(item.id)}
                          className="font-urdu h-9 rounded-md bg-[#0D3F1E] px-3 text-xs font-semibold text-[#FBF9F5] dark:bg-[#55A674] dark:text-[#0B140E]"
                        >
                          محفوظ
                        </button>
                      </div>
                    ) : (
                      <p className="mt-0.5 text-xs text-[#5B534A] dark:text-[#A6A298]">
                        {item.note || 'کوئی یادداشت نہیں۔'}{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditingNote(item.note);
                          }}
                          className="mr-1 font-medium text-[#0D3F1E] hover:underline dark:text-[#78C291]"
                        >
                          {item.note ? 'ترمیم' : 'یادداشت شامل کریں'}
                        </button>
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenPageIndex(item.pageIndex)}
                      className="font-urdu inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E4DDD0] bg-white px-3.5 text-xs font-semibold text-[#1C1917] hover:border-[#0D3F1E] dark:border-[#243029] dark:bg-[#161D19] dark:text-[#F2EFE9]"
                    >
                      <span>کھولیں</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteBookmark(item.id)}
                      aria-label="بُک مارک حذف کریں"
                      className="flex h-[38px] w-[38px] items-center justify-center rounded-lg text-[#5B534A] hover:bg-[#9A3412]/10 hover:text-[#9A3412] dark:text-[#A6A298] dark:hover:text-[#FDBA74]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
