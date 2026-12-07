import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { BookId, BookProgress } from '../types/vocab';
import { WORDBOOK_META } from '../data/wordbooks';
import {
  buildCalendarMonthGrid,
  computeListAverageFamiliarity,
  getCalendarDayDetail,
  getUpcomingReviewForecast,
} from '../utils/studyEngine';
import { BookPickerSheet } from './BookPickerSheet';
import { EmptyState } from './EmptyState';
import { BookTierEmblem } from './FolioIcons';

interface CalendarViewProps {
  activeBookId: BookId;
  books: Record<BookId, BookProgress>;
  today: string;
  onSelectBook: (bookId: BookId) => void;
  onOpenList: (bookId: BookId, listId: string) => void;
  onBack: () => void;
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  activeBookId,
  books,
  today,
  onSelectBook,
  onOpenList,
  onBack,
}) => {
  const [todayYear, todayMonth] = today.split('-').map(Number);
  const [viewYear, setViewYear] = useState<number>(todayYear);
  const [viewMonthIndex, setViewMonthIndex] = useState<number>(todayMonth - 1);
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [showBookPicker, setShowBookPicker] = useState(false);

  const progress = books[activeBookId];
  const bookMeta = WORDBOOK_META[activeBookId];

  const cells = useMemo(
    () => buildCalendarMonthGrid(viewYear, viewMonthIndex, progress, today),
    [viewYear, viewMonthIndex, progress, today],
  );

  const selectedDetail = useMemo(
    () => getCalendarDayDetail(selectedDate, progress, today),
    [selectedDate, progress, today],
  );

  const forecast = useMemo(
    () => getUpcomingReviewForecast(progress, 7, today),
    [progress, today],
  );

  const maxForecastLists = Math.max(1, ...forecast.map((d) => d.listCount));

  const handlePrevMonth = () => {
    if (viewMonthIndex === 0) {
      setViewYear((y) => y - 1);
      setViewMonthIndex(11);
    } else {
      setViewMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonthIndex === 11) {
      setViewYear((y) => y + 1);
      setViewMonthIndex(0);
    } else {
      setViewMonthIndex((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    setViewYear(todayYear);
    setViewMonthIndex(todayMonth - 1);
    setSelectedDate(today);
  };

  const isViewingCurrentMonth =
    viewYear === todayYear && viewMonthIndex === todayMonth - 1;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F2E9] dark:bg-[#12151A] transition-colors animate-page-enter">
      {/* Frosted Sticky Top Bar */}
      <header className="sticky top-0 z-30 min-h-[52px] px-4 folio-glass-bar flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回首页"
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#4B5350] dark:text-[#C3BBBA] hover:bg-black/[0.045] dark:hover:bg-white/[0.07] transition-colors shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="folio-section-title text-[17px] text-[#262420] dark:text-[#EDEAE3] whitespace-nowrap">
            复习日历
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowBookPicker(true)}
          aria-label={`选择词书，当前 ${bookMeta.shortName}`}
          className="min-h-[44px] px-3 rounded-xl bg-[#FFFDF9] dark:bg-[#171E1B] border border-black/[0.07] dark:border-white/[0.08] hover:bg-[#FFFFFF] dark:hover:bg-[#1E2622] text-xs font-semibold text-[#262420] dark:text-[#EDEAE3] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
        >
          <BookTierEmblem
            bookId={activeBookId}
            className="w-3.5 h-3.5 text-[#B87D2F] dark:text-[#E6B971] shrink-0"
          />
          <span>{bookMeta.shortName}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#6A605F] dark:text-[#9B908E]" />
        </button>
      </header>

      <main className="flex-1 px-4 pt-4 pb-16 space-y-4">
        {/* Monthly Calendar Card */}
        <section
          aria-label="月度复习排期"
          className="folio-card rounded-2xl p-4 space-y-3"
        >
          {/* Month Controls — Unified clean sans typography (no Fraunces/CJK clash) */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="上个月"
                className="min-h-[44px] min-w-[44px] -ml-1.5 flex items-center justify-center rounded-xl text-[#4B5350] dark:text-[#C3BBBA] hover:bg-black/[0.045] dark:hover:bg-white/[0.07] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[16px] font-bold tracking-[-0.015em] text-[#161918] dark:text-[#EAECEB] px-1 font-num">
                {viewYear} 年 {viewMonthIndex + 1} 月
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="下个月"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4B5350] dark:text-[#C3BBBA] hover:bg-black/[0.045] dark:hover:bg-white/[0.07] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {!isViewingCurrentMonth || selectedDate !== today ? (
              <button
                type="button"
                onClick={handleJumpToday}
                className="min-h-[44px] px-2.5 rounded-xl bg-[#E9EBEF] dark:bg-[#232A33] text-[#41546E] dark:text-[#8FA1B8] text-xs font-semibold whitespace-nowrap transition-colors"
              >
                回到今日
              </button>
            ) : (
              <span className="text-[11px] font-num text-[#726968] dark:text-[#8E8584]">
                1·2·4·7·15·30 天
              </span>
            )}
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 text-center text-[11px] font-medium text-[#726968] dark:text-[#887F7E]">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          {/* 42-Day Calendar Grid — Dual-State (Checked-in ✓ + Scheduled nL never overwrite each other) */}
          <div className="grid grid-cols-7 gap-1" data-testid="calendar-grid">
            {cells.map((cell) => {
              const isSelected = cell.date === selectedDate;
              const hasStudied = cell.learnedCount + cell.reviewedCount > 0;
              const hasScheduled = cell.scheduledCount > 0;

              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => setSelectedDate(cell.date)}
                  aria-label={`${cell.date}${cell.isToday ? ' 今日' : ''}${
                    hasScheduled ? ` 待复习 ${cell.scheduledCount} 个List` : ''
                  }${hasStudied ? ` 已打卡 ${cell.learnedCount + cell.reviewedCount} 词` : ''}`}
                  aria-pressed={isSelected}
                  className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 relative transition-colors ${
                    isSelected
                      ? 'text-white font-semibold'
                      : cell.isToday
                        ? 'bg-[#F4EAE9] dark:bg-[#232A33] ring-1 ring-inset ring-[#41546E]/30 dark:ring-[#8FA1B8]/35 text-[#3B140E] dark:text-[#E0978C] font-semibold'
                        : hasScheduled
                          ? 'bg-[#F3F6F4] dark:bg-[#19211E] text-[#262420] dark:text-[#EDEAE3] hover:bg-[#E9EBEF] dark:hover:bg-[#2E211F]'
                          : cell.inCurrentMonth
                            ? 'text-[#262420] dark:text-[#DEE4E1] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                            : 'text-[#B8BFBC] dark:text-[#58504F] hover:bg-black/[0.025] dark:hover:bg-white/[0.03]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="calendar-selected-day"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-b from-[#5B2017] to-[#421710] dark:from-[#793227] dark:to-[#61261D] shadow-[0_6px_14px_-6px_rgba(30, 28, 25, 0.5)]"
                    />
                  )}
                  {/* Top-right Check Indicator when studied */}
                  {hasStudied && (
                    <span
                      aria-hidden="true"
                      className={`absolute z-10 top-1 right-1 flex items-center justify-center ${
                        isSelected
                          ? 'text-[#EABEB7]'
                          : 'text-[#41546E] dark:text-[#93A5BB]'
                      }`}
                    >
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  )}

                  <span className="relative z-10 text-[13.5px] font-num leading-none">
                    {cell.dayOfMonth}
                  </span>

                  {hasScheduled && (
                    <span
                      className={`relative z-10 mt-0.5 text-[10px] font-num leading-none ${
                        isSelected
                          ? 'text-[#F2CE8A] font-semibold'
                          : cell.overdueCount > 0
                            ? 'text-[#B46E1E] dark:text-[#E6B971] font-semibold'
                            : 'text-[#41546E] dark:text-[#93A5BB] font-semibold'
                      }`}
                    >
                      {cell.scheduledCount}L
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quiet Legend */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#726968] dark:text-[#9A908E] border-t border-black/[0.05] dark:border-white/[0.06]">
            <span className="inline-flex items-center gap-1">
              <Check className="w-3 h-3 text-[#41546E] dark:text-[#8FA1B8]" strokeWidth={2.6} />
              <span>右上角勾 = 当日已打卡</span>
            </span>
            <span>底部 L = 待复习 List 数</span>
          </div>
        </section>

        {/* Selected Day Details — Clean single-level card with hairline dividers */}
        <section
          aria-labelledby="calendar-day-detail-heading"
          className="folio-card rounded-2xl overflow-hidden"
        >
          <div className="px-4 py-3.5 flex items-baseline justify-between gap-2">
            <h2
              id="calendar-day-detail-heading"
              className="text-[14.5px] font-semibold text-[#161918] dark:text-[#EAECEB] font-num"
            >
              {selectedDetail.date}
              {selectedDetail.date === today ? '（今日）' : ''}
            </h2>
            <span className="text-xs text-[#6E7672] dark:text-[#988F8E] font-num">
              {selectedDetail.learned + selectedDetail.reviewed > 0
                ? `已学 ${selectedDetail.learned} · 复习 ${selectedDetail.reviewed} 词`
                : '暂无打卡记录'}
            </span>
          </div>

          {selectedDetail.scheduledLists.length === 0 ? (
            <EmptyState
              art="checkin"
              compact
              title="这天还没有打卡记录"
              description="该日没有排期的艾宾浩斯复习 List，去刷一组词就会点亮这一格。"
            />
          ) : (
            <div className="border-t border-black/[0.055] dark:border-white/[0.06] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              {selectedDetail.scheduledLists.map(({ list, round, isOverdue }) => {
                const avg = computeListAverageFamiliarity(
                  list.wordIds,
                  progress.familiarity,
                );
                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() => onOpenList(activeBookId, list.id)}
                    className="w-full min-h-[58px] px-4 py-3 text-left flex items-center justify-between gap-2 hover:bg-[#F5FAF7] dark:hover:bg-[#281b19] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-[#161918] dark:text-[#EAECEB]">
                          List {list.listNumber}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            isOverdue
                              ? 'text-[#B46E1E] dark:text-[#E5B067]'
                              : 'text-[#41546E] dark:text-[#8FA1B8]'
                          }`}
                        >
                          第 {round} 轮复习{isOverdue ? '（已顺延）' : ''}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-[#726968] dark:text-[#9A908E] font-num">
                        {list.wordIds.length} 词 · 均熟 {avg.toFixed(1)}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#41546E] dark:text-[#8FA1B8] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Upcoming 7-Day Review Load Forecast — Clean spacious vertical bar chart (no cramped 9.5px cards) */}
        <section
          aria-labelledby="forecast-heading"
          className="folio-card rounded-2xl p-4 space-y-3"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="forecast-heading"
              className="text-[14px] font-semibold text-[#161918] dark:text-[#EAECEB]"
            >
              未来 7 天复习负载
            </h2>
            <span className="text-[11px] text-[#726968] dark:text-[#9A908E]">
              点按柱体查看当日
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 items-end h-[112px] pt-2">
            {forecast.map((day) => {
              const active = day.date === selectedDate;
              const barPct =
                day.listCount > 0
                  ? Math.max(18, Math.round((day.listCount / maxForecastLists) * 100))
                  : 0;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDate(day.date)}
                  aria-label={`${day.date} 待复习 ${day.listCount} 组共 ${day.wordCount} 词`}
                  aria-pressed={active}
                  className="h-full rounded-xl py-1 px-0.5 flex flex-col items-center justify-end gap-1.5 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
                >
                  <span
                    className={`text-[11px] font-num leading-none h-3 ${
                      day.listCount > 0
                        ? 'font-semibold text-[#41546E] dark:text-[#8FA1B8]'
                        : 'text-transparent'
                    }`}
                  >
                    {day.listCount > 0 ? `${day.listCount}L` : '0'}
                  </span>

                  <div className="w-4 flex-1 flex items-end justify-center">
                    {day.listCount > 0 ? (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${barPct}%` }}
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                        className={`w-full rounded-t-md rounded-b-[2px] transition-colors ${
                          active
                            ? 'bg-gradient-to-t from-[#41546E] to-[#2F3D4F] dark:from-[#6B7E97] dark:to-[#93A5BB]'
                            : 'bg-[#9AABC0] dark:bg-[#4A5A6E]'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-[3px] rounded-full bg-black/[0.07] dark:bg-white/[0.08]" />
                    )}
                  </div>

                  <span
                    className={`text-[10.5px] font-num leading-none px-1.5 py-0.5 rounded-md whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#41546E] dark:bg-[#41546E] text-white font-semibold'
                        : 'text-[#6E6564] dark:text-[#9A908E]'
                    }`}
                  >
                    {day.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {showBookPicker && (
        <BookPickerSheet
          selectedBookId={activeBookId}
          books={books}
          title="切换日历所属词书"
          onSelect={onSelectBook}
          onClose={() => setShowBookPicker(false)}
        />
      )}
    </div>
  );
};
