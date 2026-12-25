import {
  Bookmark,
  BookOpen,
  Home,
  List,
  Settings,
} from 'lucide-react';
import { ViewMode } from '../lib/storage';

interface AppNavProps {
  activeView: ViewMode;
  onChangeView: (view: ViewMode) => void;
  onResumeReading: () => void;
  hideOnMobile?: boolean;
}

const NAV_ITEMS: { id: ViewMode; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'ہوم', icon: Home },
  { id: 'reader', label: 'تلاوت', icon: BookOpen },
  { id: 'paras', label: 'پارے', icon: List },
  { id: 'bookmarks', label: 'بُک مارکس', icon: Bookmark },
  { id: 'settings', label: 'سیٹنگز', icon: Settings },
];

export function DesktopTopBar({
  activeView,
  onChangeView,
  onResumeReading,
}: Omit<AppNavProps, 'hideOnMobile'>) {
  return (
    <header className="sticky top-0 z-40 hidden h-16 border-b border-[#E4DDD0] bg-[#FBF9F5]/95 backdrop-blur-sm md:block dark:border-[#243029] dark:bg-[#0F1411]/95">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('home')}
          className="font-arabic whitespace-nowrap shrink-0 text-2xl font-bold tracking-tight text-[#0D3F1E] transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:text-[#78C291]"
        >
          قرآن کریم
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="مین مینو" className="flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`font-urdu relative whitespace-nowrap shrink-0 py-1 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                  isActive
                    ? 'text-[#0D3F1E] dark:text-[#78C291]'
                    : 'text-[#5B534A] hover:text-[#1C1917] dark:text-[#A6A298] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[14px] h-[2px] bg-[#0D3F1E] dark:bg-[#78C291]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onResumeReading}
            className="font-urdu inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[#0D3F1E] px-5 py-1 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#092C15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D3F1E] dark:bg-[#55A674] dark:text-[#0B140E] dark:hover:bg-[#6BBD8B]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>تلاوت شروع کریں</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  activeView,
  onChangeView,
  hideOnMobile = false,
}: Omit<AppNavProps, 'onResumeReading'>) {
  if (hideOnMobile) return null;

  return (
    <nav
      aria-label="ایپ مینو"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#E4DDD0] bg-[#FBF9F5]/95 backdrop-blur-md md:hidden dark:border-[#243029] dark:bg-[#0F1411]/95"
    >
      <div className="grid h-[62px] grid-cols-5 items-center">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-full min-w-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive
                  ? 'text-[#0D3F1E] dark:text-[#78C291]'
                  : 'text-[#6B6359] dark:text-[#98938A]'
              }`}
            >
              <Icon
                className={`h-5 w-5 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.7]'}`}
                aria-hidden="true"
              />
              <span className="font-urdu-tight text-[11px] font-medium leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
