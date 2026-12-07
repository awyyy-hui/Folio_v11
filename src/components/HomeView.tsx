import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type {
  AppStoreData,
  BookId,
  BookProgress,
  StudyList,
  WordItem,
} from '../types/vocab';
import { WORDBOOK_META, WORDBOOK_WORDS } from '../data/wordbooks';
import {
  BOOK_IDS,
  computeExamCountdown,
  computeListAverageFamiliarity,
  computeStudyStreak,
  diffDays,
  getDueReviewLists,
  getNextNewList,
  getRecentDailyStats,
  MAX_FAMILIARITY,
  REVIEW_INTERVALS,
} from '../utils/studyEngine';
import { PlanSetupPanel } from './PlanSetupModal';
import { FolioLogo } from './FolioLogo';
import {
  BookTierEmblem,
  BrassRibbonIcon,
  StreakEmberIcon,
} from './FolioIcons';
import heroArt2x from '../assets/brand/hero-card@2x.jpg';
import heroArt1x from '../assets/brand/hero-card@1x.jpg';

interface HomeViewProps {
  store: AppStoreData;
  activeBookId: BookId;
  progress: BookProgress;
  today: string;
  onSelectBook: (bookId: BookId) => void;
  onSetDailyTarget: (dailyTarget: number) => void;
  onOpenEditPlan: () => void;
  onOpenSearch: () => void;
  onOpenList: (listId: string, targetBookId?: BookId) => void;
  onExportList: (list: StudyList) => void;
  onOpenSettings: () => void;
  onOpenCalendar: () => void;
  onToggleTheme: () => void;
}

function formatShortDate(dateStr: string): string {
  const [, mm, dd] = dateStr.split('-');
  return `${Number(mm)}/${Number(dd)}`;
}

function getListStatusLabel(list: StudyList, today: string): {
  text: string;
  highlight: boolean;
  overdue: boolean;
} {
  if (list.status === 'unlearned') {
    return { text: '未学习', highlight: false, overdue: false };
  }
  if (list.reviewStage >= REVIEW_INTERVALS.length || list.nextReviewDate === null) {
    return { text: '已完成全部 6 轮复习', highlight: false, overdue: false };
  }
  const round = list.reviewStage + 1;
  if (list.nextReviewDate <= today) {
    const overdue = diffDays(list.nextReviewDate, today);
    return {
      text: overdue > 0 ? `第 ${round} 轮待复习（顺延 ${overdue} 天）` : `第 ${round} 轮今日待复习`,
      highlight: true,
      overdue: overdue > 0,
    };
  }
  return {
    text: `第 ${round} 轮 · ${formatShortDate(list.nextReviewDate)} 复习`,
    highlight: false,
    overdue: false,
  };
}

export const HomeView: React.FC<HomeViewProps> = ({
  store,
  activeBookId,
  progress,
  today,
  onSelectBook,
  onSetDailyTarget,
  onOpenEditPlan,
  onOpenSearch,
  onOpenList,
  onExportList,
  onOpenSettings,
  onOpenCalendar,
  onToggleTheme,
}) => {
  const bookMeta = WORDBOOK_META[activeBookId];
  const allBookWords: WordItem[] = WORDBOOK_WORDS[activeBookId];
  const { preferences } = store;
  const isDark = preferences.theme === 'dark';

  const LIST_PAGE_SIZE = 40;
  const [isAllListsExpanded, setIsAllListsExpanded] = useState(false);
  const [visibleListCount, setVisibleListCount] = useState(LIST_PAGE_SIZE);
  const [heroArt, setHeroArt] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!heroArt) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const node = heroArt;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const travel = vh / 2 + rect.height / 2;
      const ratio = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - vh / 2) / travel));
      const offset = -ratio * 8;
      node.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(1.08)`;
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      heroArt.style.transform = '';
    };
  }, [heroArt]);

  useEffect(() => {
    setVisibleListCount(LIST_PAGE_SIZE);
    setIsAllListsExpanded(false);
  }, [activeBookId, progress.dailyTarget]);

  const learnedLists = progress.lists.filter((l) => l.status === 'learned');
  const dueReviewLists = getDueReviewLists(progress, today);
  const nextNewList = getNextNewList(progress);
  const todayLog = progress.dailyLogs[today] ?? { learned: 0, reviewed: 0 };

  const learnedWordCount = learnedLists.reduce((acc, l) => acc + l.wordIds.length, 0);
  const remainingWords = Math.max(0, allBookWords.length - learnedWordCount);
  const bookProgressPct =
    progress.lists.length > 0
      ? Math.round((learnedLists.length / progress.lists.length) * 100)
      : 0;
  const visibleLists = progress.lists.slice(0, visibleListCount);
  const hiddenListCount = Math.max(0, progress.lists.length - visibleLists.length);

  const examCountdown = useMemo(
    () =>
      computeExamCountdown(
        preferences.examDate,
        allBookWords.length,
        progress,
        today,
      ),
    [preferences.examDate, allBookWords.length, progress, today],
  );

  const recent7Days = useMemo(
    () => getRecentDailyStats(progress, 7, today),
    [progress, today],
  );
  const studyStreak = useMemo(
    () => computeStudyStreak(progress, today),
    [progress, today],
  );

  const heroRingRadius = 22;
  const heroRingCircumference = 2 * Math.PI * heroRingRadius;
  const heroRingOffset =
    heroRingCircumference -
    ((learnedLists.length > 0 ? Math.max(bookProgressPct, 2) : 0) / 100) *
      heroRingCircumference;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F6F4EE] dark:bg-[#0E1210] relative transition-colors animate-page-enter">
      {/* Editorial Top Masthead: Brand + Quick Theme Toggle + Search */}
      <header className="sticky top-0 z-30 min-h-[52px] px-4 folio-glass-bar flex items-center justify-between gap-2">
        <h1 className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <FolioLogo className="w-[28px] h-[28px] shrink-0 rounded-[8px] shadow-[0_3px_10px_-3px_rgba(71, 24, 17, 0.4)]" />
          <span className="font-display text-[21.5px] font-semibold tracking-[-0.03em] text-[#161C19] dark:text-[#EEF1EE] leading-none">
            Folio
          </span>
        </h1>

        <div className="flex items-center gap-0.5 -mr-1.5">
          <motion.button
            type="button"
            onClick={onToggleTheme}
            whileTap={{ scale: 0.92 }}
            aria-label={isDark ? '切换为浅色纸感模式' : '切换为深色护眼模式'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b3352b] dark:focus-visible:ring-[#D96A54]"
          >
            <span className="w-9 h-9 rounded-full bg-[#FFFDF9] dark:bg-[#171E1B] border border-black/[0.07] dark:border-white/[0.09] hover:border-[#b3352b]/25 dark:hover:border-[#D96A54]/30 text-[#443C3B] dark:text-[#D5DDD9] flex items-center justify-center shadow-[0_1px_2px_rgba(34, 18, 15, 0.05)] transition-colors">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDark ? 'sun' : 'moon'}
                  initial={{ rotate: -40, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 40, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.16 }}
                  className="flex items-center justify-center"
                >
                  {isDark ? (
                    <Sun className="w-[15.5px] h-[15.5px] text-[#E6B971]" strokeWidth={1.9} />
                  ) : (
                    <Moon className="w-[15.5px] h-[15.5px]" strokeWidth={1.9} />
                  )}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenSearch}
            whileTap={{ scale: 0.92 }}
            aria-label="搜索单词或释义"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b3352b] dark:focus-visible:ring-[#D96A54]"
          >
            <span className="w-9 h-9 rounded-full bg-[#FFFDF9] dark:bg-[#171E1B] border border-black/[0.07] dark:border-white/[0.09] hover:border-[#b3352b]/25 dark:hover:border-[#D96A54]/30 text-[#443C3B] dark:text-[#D5DDD9] flex items-center justify-center shadow-[0_1px_2px_rgba(34, 18, 15, 0.05)] transition-colors">
              <Search className="w-[15.5px] h-[15.5px]" strokeWidth={1.95} />
            </span>
          </motion.button>
        </div>
      </header>

      <main className="flex-1 pb-28">
        {/* 4 Independent Wordbooks Segmented Switcher with Spring Glider */}
        <nav aria-label="切换词书" className="px-4 pt-3.5">
          <div className="relative grid grid-cols-4 gap-1 folio-segment-track">
            {BOOK_IDS.map((id) => {
              const active = id === activeBookId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectBook(id)}
                  aria-pressed={active}
                  className={`relative z-10 min-h-[44px] px-1.5 flex items-center justify-center gap-1.5 text-[12.5px] whitespace-nowrap rounded-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b3352b] dark:focus-visible:ring-[#D96A54] ${
                    active
                      ? 'text-[#b3352b] dark:text-[#EEF3F0] font-semibold'
                      : 'text-[#6B6362] dark:text-[#9B908E] hover:text-[#161C19] dark:hover:text-[#EEF1EE] font-medium'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="book-switch-thumb"
                      data-testid="book-switch-thumb"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 folio-segment-active"
                    />
                  )}
                  <BookTierEmblem
                    bookId={id}
                    className={`relative z-10 w-[13.5px] h-[13.5px] shrink-0 transition-colors ${
                      active
                        ? 'text-[#B87D2F] dark:text-[#E6B971]'
                        : 'text-[#928A89] dark:text-[#756B69]'
                    }`}
                  />
                  <span className="relative z-10">{WORDBOOK_META[id].shortName}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {progress.dailyTarget === null ? (
          <div className="pt-1">
            <PlanSetupPanel
              book={bookMeta}
              totalWords={allBookWords.length}
              learnedListCount={0}
              remainingWords={allBookWords.length}
              currentDailyTarget={null}
              mode="initial"
              onConfirm={onSetDailyTarget}
            />
          </div>
        ) : (
          <div className="px-4 pt-3.5 space-y-4">
            {/* DOMINANT FOCAL ANCHOR: Collector's Hardcover Folio Plate */}
            <section aria-labelledby="section-new-study">
              <div className="relative rounded-[26px] overflow-hidden folio-book-cover folio-book-cover--art text-white border border-white/[0.11]">
                <img
                  ref={setHeroArt}
                  src={heroArt1x}
                  srcSet={`${heroArt1x} 1200w, ${heroArt2x} 2400w`}
                  sizes="(max-width: 480px) 92vw, 400px"
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  fetchPriority="high"
                  className="folio-book-cover__art will-change-transform"
                />

                {/* Inner Gold-Debossed Collector's Frame */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[9px] rounded-[18px] border border-[#F2CE8A]/[0.14] z-[1]"
                />

                {/* Book-Spine Crease Hairline */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 inset-y-4 w-px z-[1] bg-gradient-to-b from-white/[0.02] via-white/[0.15] to-white/[0.02]"
                />

                {/* Silk Brass Bookmark Ribbon */}
                <BrassRibbonIcon className="pointer-events-none select-none absolute right-6 top-0 w-6 h-9 z-[2] drop-shadow-[0_4px_8px_rgba(0,0,0,0.35)]" />

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeBookId}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10 pl-6 pr-5 pt-6 pb-5 space-y-5"
                  >
                    {/* Top Book Context Row */}
                    <div className="flex items-start justify-between gap-3 pr-8">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <BookTierEmblem
                            bookId={activeBookId}
                            className="w-[15px] h-[15px] text-[#E9BE73] shrink-0"
                          />
                          <span className="font-display text-[15px] font-semibold text-white/95 tracking-[0.01em] truncate">
                            {bookMeta.name}
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[11px] tracking-[0.04em] text-white/60 font-num">
                          <span>共 {allBookWords.length} 词</span>
                          <span aria-hidden="true">·</span>
                          <span>每日 {progress.dailyTarget} 词</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            已学 {learnedLists.length}/{progress.lists.length} 组
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Centerpiece Next Study List + Circular Progress Ring */}
                    {nextNewList ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <h2
                              id="section-new-study"
                              className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#E4ADA4] font-num"
                            >
                              今日新学 · 剩余 {remainingWords} 词
                            </h2>
                            <div className="mt-2 flex items-baseline gap-2.5">
                              <span className="font-display text-[44px] font-semibold tracking-[-0.025em] leading-none text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.22)]">
                                List {nextNewList.listNumber}
                              </span>
                              <span className="text-[13px] tracking-[0.03em] text-white/68 font-num">
                                {nextNewList.wordIds.length} 词
                              </span>
                            </div>
                          </div>

                          {/* Radial Book Progress Gauge */}
                          <div
                            className="relative w-[56px] h-[56px] shrink-0 flex items-center justify-center"
                            aria-label={`词书总进度 ${bookProgressPct}%`}
                          >
                            <svg
                              viewBox="0 0 56 56"
                              className="w-full h-full -rotate-90"
                              aria-hidden="true"
                            >
                              <circle
                                cx="28"
                                cy="28"
                                r={heroRingRadius}
                                fill="none"
                                strokeWidth="3.2"
                                className="stroke-white/[0.15]"
                              />
                              {learnedLists.length > 0 && (
                                <circle
                                  cx="28"
                                  cy="28"
                                  r={heroRingRadius}
                                  fill="none"
                                  strokeWidth="3.4"
                                  strokeLinecap="round"
                                  strokeDasharray={heroRingCircumference}
                                  strokeDashoffset={heroRingOffset}
                                  className="stroke-[#E5AAA1] transition-[stroke-dashoffset] duration-500 ease-out"
                                />
                              )}
                            </svg>
                            <span className="absolute font-num text-[11.5px] font-semibold text-white/95">
                              {bookProgressPct}%
                            </span>
                          </div>
                        </div>

                        {/* Balanced Primary Porcelain CTA + Translucent Plan Adjuster */}
                        <div className="flex items-center gap-2.5 pt-0.5">
                          <motion.button
                            type="button"
                            onClick={() => onOpenList(nextNewList.id)}
                            whileTap={{ scale: 0.98 }}
                            className="group flex-1 min-h-[48px] px-5 rounded-full folio-cta-ivory text-[14.5px] font-semibold tracking-[0.02em] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                          >
                            <span>开始刷词</span>
                            <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                          </motion.button>

                          <motion.button
                            type="button"
                            onClick={onOpenEditPlan}
                            whileTap={{ scale: 0.96 }}
                            aria-label="调整每日学习计划"
                            className="min-h-[48px] px-4 rounded-full bg-white/[0.11] hover:bg-white/[0.18] border border-white/[0.16] backdrop-blur-sm text-[12.5px] font-medium tracking-[0.02em] text-white/92 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                            <span>计划</span>
                          </motion.button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 py-1">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <h2
                              id="section-new-study"
                              className="font-display text-[22px] font-semibold text-white leading-snug"
                            >
                              首轮新学已全部完成
                            </h2>
                            <p className="mt-1 text-xs text-white/75 leading-relaxed">
                              本词书全部 {progress.lists.length} 组 List 均已学完，跟随下方艾宾浩斯节奏巩固即可。
                            </p>
                          </div>
                          <motion.button
                            type="button"
                            onClick={onOpenEditPlan}
                            whileTap={{ scale: 0.96 }}
                            className="min-h-[44px] px-3.5 rounded-full bg-white/[0.12] hover:bg-white/[0.2] border border-white/[0.15] text-xs font-medium text-white/92 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                            <span>计划</span>
                          </motion.button>
                        </div>
                      </div>
                    )}

                    {/* Quiet Archival Folio Footer Metrics Inside Cover */}
                    <div className="pt-3.5 border-t border-white/[0.10] grid grid-cols-3 gap-2 text-left">
                      <div>
                        <div className="text-[10px] tracking-[0.06em] text-white/52">今日新学</div>
                        <div className="mt-0.5 font-num text-[14px] font-semibold text-white/95">
                          {todayLog.learned} <span className="text-[10.5px] font-normal text-white/55">词</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] tracking-[0.06em] text-white/52">今日复习</div>
                        <div className="mt-0.5 font-num text-[14px] font-semibold text-white/95">
                          {todayLog.reviewed} <span className="text-[10.5px] font-normal text-white/55">词</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] tracking-[0.06em] text-white/52">连续打卡</div>
                        <div className="mt-0.5 font-num text-[14px] font-semibold text-[#F2CE8A] flex items-center gap-1">
                          {studyStreak.currentStreak > 0 && (
                            <StreakEmberIcon className="w-3.5 h-3.5 text-[#F2CE8A] shrink-0" />
                          )}
                          <span>{studyStreak.currentStreak}</span>
                          <span className="text-[10.5px] font-normal text-white/55">天</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </section>

            {/* Kaoyan Exam Countdown Strip (when examDate is set) */}
            {examCountdown && (
              <section
                aria-label="考研倒计时与进度预估"
                data-testid="exam-countdown-card"
                className="folio-card rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="shrink-0 min-w-[64px]">
                    {examCountdown.daysRemaining > 0 ? (
                      <>
                        <div className="flex items-baseline gap-0.5 leading-none">
                          <span className="font-display text-[28px] font-semibold text-[#B87D2F] dark:text-[#E6B971] tabular-nums">
                            {examCountdown.daysRemaining}
                          </span>
                          <span className="text-[11px] font-medium text-[#B87D2F] dark:text-[#E6B971]">
                            天
                          </span>
                        </div>
                        <div className="mt-1 text-[10.5px] font-medium text-[#857D7C] dark:text-[#9A908E]">
                          距考研初试
                        </div>
                      </>
                    ) : (
                      <div className="text-xs font-semibold text-[#B87D2F] dark:text-[#E6B971]">
                        {examCountdown.daysRemaining === 0 ? '今日初试' : '已过日期'}
                      </div>
                    )}
                  </div>

                  <div
                    className="w-px h-9 bg-black/[0.06] dark:bg-white/[0.08] shrink-0"
                    aria-hidden="true"
                  />

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="font-semibold text-[#161C19] dark:text-[#EEF1EE]">
                        考研目标日
                      </span>
                      <span className="font-num text-[11.5px] text-[#877E7D] dark:text-[#9A908E]">
                        {examCountdown.examDate}
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[#68605F] dark:text-[#A49A98] leading-snug font-num">
                      {examCountdown.status === 'completed'
                        ? '本词书首轮新学已完成，稳步巩固复习'
                        : examCountdown.status === 'onTrack' && examCountdown.estimatedFinishDate
                          ? `预计 ${formatShortDate(examCountdown.estimatedFinishDate)} 刷完 · 富余 ${examCountdown.bufferDays} 天`
                          : examCountdown.status === 'behind' && examCountdown.estimatedFinishDate
                            ? `预计 ${formatShortDate(examCountdown.estimatedFinishDate)} 刷完 · 建议 ${examCountdown.recommendedDailyTarget} 词/天`
                            : `剩余 ${examCountdown.remainingWords} 词，可在设置中更新日期`}
                    </div>
                  </div>
                </div>

                {examCountdown.status === 'behind' ? (
                  <button
                    type="button"
                    onClick={onOpenEditPlan}
                    className="min-h-[44px] px-3.5 rounded-xl bg-[#FDF0EE] dark:bg-[#351D1B] text-[#B42318] dark:text-[#F49C96] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                  >
                    提速
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    aria-label="修改考研日期"
                    className="min-h-[44px] px-2.5 rounded-xl text-xs font-medium text-[#7C7473] dark:text-[#988F8E] hover:text-[#b3352b] dark:hover:text-[#D96A54] hover:bg-black/[0.03] dark:hover:bg-white/[0.05] whitespace-nowrap shrink-0 transition-colors"
                  >
                    修改
                  </button>
                )}
              </section>
            )}

            {/* 7-Day Study Rhythm Card */}
            <section aria-label="近七日学习节奏">
              <motion.button
                type="button"
                onClick={onOpenCalendar}
                whileTap={{ scale: 0.99 }}
                data-testid="home-rhythm-card"
                className="w-full folio-card rounded-2xl px-4 py-3.5 text-left hover:bg-[#FFFFFF] dark:hover:bg-[#19201D] transition-colors space-y-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b3352b]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="folio-section-title text-[15px] text-[#161C19] dark:text-[#EEF1EE] whitespace-nowrap">
                      本周节奏
                    </span>
                    <span className="text-xs text-[#6E6564] dark:text-[#9B908E] font-num truncate">
                      {todayLog.learned > 0 || todayLog.reviewed > 0
                        ? `今日新学 ${todayLog.learned} · 复习 ${todayLog.reviewed} 词`
                        : studyStreak.currentStreak > 0
                          ? `已连续打卡 ${studyStreak.currentStreak} 天`
                          : '今日尚未打卡，开启第一组吧'}
                    </span>
                  </div>
                  <span className="text-[11.5px] font-medium text-[#b3352b] dark:text-[#E0785F] flex items-center gap-0.5 whitespace-nowrap shrink-0">
                    <span>日历</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {recent7Days.map((day, idx) => {
                    const isTodayCell = idx === recent7Days.length - 1;
                    const isDone = day.total > 0;
                    return (
                      <div
                        key={day.date}
                        className="flex flex-col items-center gap-1.5"
                      >
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-[background-color,border-color,color,box-shadow] ${
                            isDone
                              ? 'bg-gradient-to-b from-[#5B2017] to-[#421710] dark:from-[#80352A] dark:to-[#65281F] text-white shadow-[0_4px_10px_-4px_rgba(71, 24, 17, 0.45)]'
                              : isTodayCell
                                ? 'bg-[#F9E9E5] dark:bg-[#2E1512] border-[1.6px] border-dashed border-[#b3352b]/55 dark:border-[#D96A54]/60 text-[#b3352b] dark:text-[#E0785F]'
                                : 'bg-[#EFECE3] dark:bg-[#2B2322] ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.07] text-transparent'
                          }`}
                        >
                          {isDone ? (
                            <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                          ) : isTodayCell ? (
                            <span className="text-[10px] font-semibold leading-none">今</span>
                          ) : null}
                        </span>
                        <span
                          className={`text-[10.5px] font-num leading-none ${
                            isTodayCell
                              ? 'font-semibold text-[#b3352b] dark:text-[#E0785F]'
                              : 'text-[#736B6A] dark:text-[#887E7C]'
                          }`}
                        >
                          {day.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.button>
            </section>

            {/* Section 1: 今日待复习 List */}
            <section aria-labelledby="section-due-review" className="space-y-2.5 pt-0.5">
              <div className="flex items-baseline justify-between gap-2 px-0.5">
                <div className="flex items-baseline gap-2 min-w-0">
                  <h2
                    id="section-due-review"
                    className="folio-section-title text-[15px] text-[#242C28] dark:text-[#E2E7E4] whitespace-nowrap"
                  >
                    今日待复习
                  </h2>
                  <span className="text-[11.5px] tracking-[0.06em] text-[#877F7E] dark:text-[#9A908E] font-num whitespace-nowrap">
                    {dueReviewLists.length} 组
                  </span>
                </div>

                {dueReviewLists.length > 0 ? (
                  <button
                    type="button"
                    onClick={onOpenCalendar}
                    className="text-xs font-medium text-[#b3352b] dark:text-[#D96A54] hover:underline whitespace-nowrap shrink-0"
                  >
                    查看全部排期
                  </button>
                ) : (
                  <span className="text-xs text-[#8B8382] dark:text-[#867C7A] truncate">
                    暂无到期任务，专注新学
                  </span>
                )}
              </div>

              {dueReviewLists.length > 0 && (
                <div className="folio-card rounded-2xl divide-y divide-black/[0.055] dark:divide-white/[0.06] overflow-hidden">
                  {dueReviewLists.map((list) => {
                    const avg = computeListAverageFamiliarity(
                      list.wordIds,
                      progress.familiarity,
                    );
                    const statusInfo = getListStatusLabel(list, today);
                    const masteryRatio = Math.min(100, Math.round((avg / MAX_FAMILIARITY) * 100));
                    return (
                      <motion.button
                        key={list.id}
                        type="button"
                        whileTap={{ scale: 0.992 }}
                        onClick={() => onOpenList(list.id)}
                        className="w-full min-h-[66px] px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-[#FAF8F3] dark:hover:bg-[#1B221F] active:bg-[#F1F6F3] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <span
                            className={`w-10 h-10 rounded-[13px] font-num text-xs font-semibold flex items-center justify-center shrink-0 border ${
                              statusInfo.overdue
                                ? 'bg-[#FCF3E7] dark:bg-[#2F2316] border-[#E6B971]/35 text-[#B46E1E] dark:text-[#E6B971]'
                                : 'bg-[#F9E9E5] dark:bg-[#2E1512] border-[#b3352b]/12 dark:border-[#D96A54]/18 text-[#b3352b] dark:text-[#E0785F]'
                            }`}
                          >
                            L{list.listNumber}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-2">
                              <span className="text-[15px] font-semibold text-[#161C19] dark:text-[#EEF1EE]">
                                List {list.listNumber}
                              </span>
                              <span
                                className={`text-xs font-medium truncate ${
                                  statusInfo.overdue
                                    ? 'text-[#B46E1E] dark:text-[#E6B971]'
                                    : 'text-[#b3352b] dark:text-[#E0785F]'
                                }`}
                              >
                                {statusInfo.text}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-xs text-[#6E6564] dark:text-[#9A908E] font-num">
                              <span>
                                {list.wordIds.length} 词 · 均熟 {avg.toFixed(1)}
                              </span>
                              <span className="w-12 h-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden shrink-0">
                                <span
                                  className="block h-full rounded-full bg-[#b3352b] dark:bg-[#D96A54]"
                                  style={{ width: `${masteryRatio}%` }}
                                />
                              </span>
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#A19998] dark:text-[#766C6B] shrink-0" />
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Section 2: 全部 List 目录 */}
            <section aria-labelledby="section-all-lists" className="pt-0.5">
              <div className="folio-card rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsAllListsExpanded((prev) => !prev)}
                  aria-expanded={isAllListsExpanded}
                  aria-controls="all-lists-directory-panel"
                  className="w-full min-h-[54px] px-4 py-3.5 hover:bg-[#FAF8F3] dark:hover:bg-[#1B221F] flex items-center justify-between gap-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#b3352b]"
                >
                  <div className="flex items-baseline gap-2 min-w-0">
                    <h2
                      id="section-all-lists"
                      className="folio-section-title text-[15px] text-[#161C19] dark:text-[#EEF1EE] whitespace-nowrap"
                    >
                      全部 List 目录
                    </h2>
                    <span className="text-xs text-[#726968] dark:text-[#9A908E] font-num truncate">
                      共 {progress.lists.length} 组
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-medium text-[#646B68] dark:text-[#A49B9A] shrink-0 whitespace-nowrap">
                    <span>{isAllListsExpanded ? '收起' : '展开'}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#726968] dark:text-[#9A908E] transition-transform duration-200 ${
                        isAllListsExpanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-[240ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                    isAllListsExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div
                    id="all-lists-directory-panel"
                    aria-hidden={!isAllListsExpanded}
                    {...(isAllListsExpanded ? {} : { inert: true })}
                    className={`min-h-0 overflow-hidden ${
                      isAllListsExpanded
                        ? 'border-t border-black/[0.055] dark:border-white/[0.06] divide-y divide-black/[0.045] dark:divide-white/[0.055]'
                        : 'border-t-0'
                    }`}
                  >
                    {visibleLists.map((list) => {
                      const statusInfo = getListStatusLabel(list, today);
                      const avg = computeListAverageFamiliarity(
                        list.wordIds,
                        progress.familiarity,
                      );
                      const masteryRatio = Math.min(100, Math.round((avg / MAX_FAMILIARITY) * 100));
                      return (
                        <div
                          key={list.id}
                          className="flex items-center justify-between min-h-[62px]"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenList(list.id)}
                            className="flex-1 min-w-0 px-4 py-3 text-left hover:bg-[#FAF8F3] dark:hover:bg-[#1B221F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#b3352b]"
                          >
                            <div className="flex items-baseline gap-2">
                              <span className="text-[14.5px] font-semibold text-[#161C19] dark:text-[#EEF1EE]">
                                List {list.listNumber}
                              </span>
                              <span
                                className={`text-xs truncate ${
                                  statusInfo.overdue
                                    ? 'text-[#B46E1E] dark:text-[#E6B971] font-medium'
                                    : statusInfo.highlight
                                      ? 'text-[#b3352b] dark:text-[#E0785F] font-medium'
                                      : 'text-[#88807F] dark:text-[#9A908E]'
                                }`}
                              >
                                {statusInfo.text}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-xs text-[#726968] dark:text-[#897F7E] font-num">
                              <span>
                                {list.wordIds.length} 词
                                {list.status === 'learned' ? ` · 均熟 ${avg.toFixed(1)} / 20` : ''}
                              </span>
                              {list.status === 'learned' && (
                                <span className="w-14 h-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden shrink-0">
                                  <span
                                    className="block h-full rounded-full bg-[#b3352b] dark:bg-[#D96A54]"
                                    style={{ width: `${masteryRatio}%` }}
                                  />
                                </span>
                              )}
                            </div>
                          </button>

                          <div className="flex items-center pr-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => onExportList(list)}
                              aria-label={`导出或打印 List ${list.listNumber}`}
                              title={`导出 / 打印 List ${list.listNumber}`}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6E6564] dark:text-[#988F8E] hover:text-[#b3352b] dark:hover:text-[#E0785F] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
                            >
                              <Download className="w-[17px] h-[17px]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenList(list.id)}
                              aria-label={`打开 List ${list.listNumber}`}
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#A79F9E] dark:text-[#706766] hover:text-[#161C19] dark:hover:text-[#EEF1EE]"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {hiddenListCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setVisibleListCount((c) => c + LIST_PAGE_SIZE)}
                        className="w-full min-h-[48px] px-4 py-3 text-center text-xs font-semibold text-[#b3352b] dark:text-[#E0785F] hover:bg-[#F3F8F5] dark:hover:bg-[#281b19] transition-colors font-num"
                      >
                        展开更多 List（已显示 {visibleLists.length} / {progress.lists.length}）
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Quiet Exam Countdown Setup Prompt (only if not yet configured) */}
            {!preferences.examDate && (
              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="min-h-[44px] px-3 text-xs text-[#726968] dark:text-[#8E8584] hover:text-[#b3352b] dark:hover:text-[#E0785F] transition-colors"
                >
                  设定考研倒计时，自动反推每日背词量 →
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
