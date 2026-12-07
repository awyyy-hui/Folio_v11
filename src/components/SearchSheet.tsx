import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, BookOpenText, Minus, Plus, Search, Volume2, X } from 'lucide-react';
import type { AppStoreData, BookId, WordItem } from '../types/vocab';
import { WORDBOOK_META, WORDBOOK_WORDS } from '../data/wordbooks';
import {
  getFamiliarityColors,
  groupSearchResultsByWord,
  MAX_FAMILIARITY,
  MIN_FAMILIARITY,
  parseMeaningSegments,
  searchWordsAcrossBooks,
} from '../utils/studyEngine';
import { speakWord } from '../utils/speech';
import { useBackHandler } from '../utils/backButton';

interface SearchSheetProps {
  store: AppStoreData;
  activeBookId: BookId;
  onUpdateFamiliarityForBook: (bookId: BookId, wordId: string, nextScore: number) => void;
  onOpenList: (listId: string, targetBookId: BookId) => void;
  onInspectWord?: (word: WordItem, bookName: string) => void;
  onClose: () => void;
}

const BOOK_SHORT_NAMES: Record<BookId, string> = {
  high: WORDBOOK_META.high.shortName,
  mid: WORDBOOK_META.mid.shortName,
  low: WORDBOOK_META.low.shortName,
  all: WORDBOOK_META.all.shortName,
};

export const SearchSheet: React.FC<SearchSheetProps> = ({
  store,
  activeBookId,
  onUpdateFamiliarityForBook,
  onOpenList,
  onInspectWord,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'active'>('all');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { preferences } = store;
  const activeBookShort = WORDBOOK_META[activeBookId].shortName;

  useEffect(() => {
    inputRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Android back closes the search sheet rather than the app.
  useBackHandler(true, () => {
    onClose();
    return true;
  });

  const isSearching = query.trim().length > 0;

  const groupedResults = useMemo(() => {
    if (!isSearching) return [];
    const raw = searchWordsAcrossBooks(
      query,
      scope,
      activeBookId,
      WORDBOOK_WORDS,
      store.books,
      BOOK_SHORT_NAMES,
      120,
    );
    return groupSearchResultsByWord(raw, activeBookId).slice(0, 50);
  }, [isSearching, query, scope, activeBookId, store.books]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全局查词"
      data-testid="search-sheet"
      className="fixed inset-0 z-50 flex justify-center folio-studio-backdrop animate-page-enter"
    >
      <div className="w-full max-w-md min-h-dvh flex flex-col folio-app-shell">
        {/* Sticky Search Bar */}
        <header className="sticky top-0 z-10 px-3 pt-2.5 pb-2.5 folio-glass-bar space-y-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="返回"
              className="min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-xl text-[#2D3531] dark:text-[#D1D9D5] hover:bg-black/[0.045] dark:hover:bg-white/[0.07] transition-colors shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="relative flex-1 flex items-center">
              <Search
                className="w-4 h-4 text-[#838A87] dark:text-[#827978] pointer-events-none absolute left-3.5"
                aria-hidden="true"
              />
              <label htmlFor="global-search-input" className="sr-only">
                搜索英文单词或中文释义
              </label>
              <input
                ref={inputRef}
                id="global-search-input"
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入英文单词或中文释义…"
                className="w-full min-h-[44px] pl-10 pr-10 rounded-xl bg-[#FFFDF9] dark:bg-[#171E1B] border border-black/[0.08] dark:border-white/[0.09] focus:border-[#b3352b]/55 dark:focus:border-[#D96A54]/55 text-[14px] text-[#161C19] dark:text-[#EEF1EE] placeholder:text-[#8D9491] dark:placeholder:text-[#7A7170] focus:outline-none transition-colors"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  aria-label="清空搜索"
                  className="min-h-[44px] min-w-[44px] absolute right-0.5 flex items-center justify-center rounded-xl text-[#78807D] dark:text-[#988F8E] hover:text-[#161C19] dark:hover:text-[#EEF1EE]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Scope Toggle & Match Count */}
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs text-[#6A605F] dark:text-[#9B908E] font-num">
              {isSearching ? `共匹配 ${groupedResults.length} 个词条` : '支持中英双向即时检索'}
            </span>
            <div
              role="group"
              aria-label="搜索范围"
              className="relative inline-flex folio-segment-track"
            >
              <button
                type="button"
                aria-pressed={scope === 'all'}
                onClick={() => setScope('all')}
                className={`relative z-10 min-h-[40px] px-2.5 text-[11.5px] whitespace-nowrap rounded-[13px] transition-colors ${
                  scope === 'all'
                    ? 'text-[#161C19] dark:text-[#EEF1EE] font-semibold'
                    : 'text-[#6A605F] dark:text-[#9B908E]'
                }`}
              >
                {scope === 'all' && (
                  <motion.span
                    layoutId="search-scope-thumb"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 folio-segment-active"
                  />
                )}
                <span className="relative z-10">全部词书</span>
              </button>
              <button
                type="button"
                aria-pressed={scope === 'active'}
                onClick={() => setScope('active')}
                className={`relative z-10 min-h-[40px] px-2.5 text-[11.5px] whitespace-nowrap rounded-[13px] transition-colors ${
                  scope === 'active'
                    ? 'text-[#161C19] dark:text-[#EEF1EE] font-semibold'
                    : 'text-[#6A605F] dark:text-[#9B908E]'
                }`}
              >
                {scope === 'active' && (
                  <motion.span
                    layoutId="search-scope-thumb"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 folio-segment-active"
                  />
                )}
                <span className="relative z-10">仅{activeBookShort}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Scrollable Results */}
        <main className="flex-1 overflow-y-auto px-3.5 py-3.5 pb-10">
          {!isSearching ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-[#525A57] dark:text-[#A49B9A]">
                跨四本考研词书聚合查词
              </p>
              <p className="text-xs text-[#838A87] dark:text-[#827978]">
                同名单词自动去重合并，保留各词书独立熟记度与所在 List 入口
              </p>
            </div>
          ) : groupedResults.length === 0 ? (
            <div className="folio-card rounded-2xl px-5 py-10 text-center text-xs text-[#767D7A] dark:text-[#948B8A]">
              未找到包含「{query.trim()}」的词条，试试缩短关键词或切换“全部词书”。
            </div>
          ) : (
            <div
              data-testid="search-results-list"
              className="folio-card rounded-2xl divide-y divide-black/[0.055] dark:divide-white/[0.065] overflow-hidden"
            >
              {groupedResults.map((group) => {
                const segments = parseMeaningSegments(group.meaning);
                return (
                  <div key={group.key} className="px-4 py-3.5 space-y-2.5">
                    {/* Word + Pronunciation */}
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          speakWord(group.word, {
                            accent: preferences.accent,
                            rate: preferences.speechRate,
                          })
                        }
                        aria-label={`朗读 ${group.word}`}
                        className="text-left inline-flex items-center gap-2 min-h-[44px] min-w-0 group"
                      >
                        <span className="text-[17px] font-semibold tracking-[-0.015em] text-[#161918] dark:text-[#EAECEB] group-hover:text-[#b3352b] dark:group-hover:text-[#D96A54] break-words transition-colors">
                          {group.word}
                        </span>
                        <Volume2 className="w-4 h-4 text-[#8C9491] group-hover:text-[#b3352b] dark:group-hover:text-[#D96A54] shrink-0 transition-colors" />
                      </button>

                      {onInspectWord && group.entries[0] && (
                        <button
                          type="button"
                          onClick={() =>
                            onInspectWord(
                              group.entries[0].word,
                              WORDBOOK_META[group.entries[0].bookId].name,
                            )
                          }
                          aria-label={`AI 精讲 ${group.word}`}
                          className="min-h-[44px] px-2.5 rounded-lg bg-[#F9E9E5] dark:bg-[#2E1512] hover:bg-[#F3DAD5] dark:hover:bg-[#3a1712] text-[11.5px] font-semibold text-[#b3352b] dark:text-[#D96A54] inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                        >
                          <BookOpenText className="w-3.5 h-3.5 shrink-0" />
                          <span>精讲</span>
                        </button>
                      )}
                    </div>

                    {/* POS-highlighted Meaning */}
                    <div className="text-[13.5px] leading-relaxed text-[#333A37] dark:text-[#C8D0CD]">
                      {segments.map((seg, idx) => (
                        <span key={idx}>
                          {idx > 0 && (
                            <span className="text-[#A4ACA8] dark:text-[#6A6160]">；</span>
                          )}
                          {seg.pos && (
                            <span className="font-semibold text-[#571e15] dark:text-[#D96A54] mr-1">
                              {seg.pos}
                            </span>
                          )}
                          <span>{seg.text}</span>
                        </span>
                      ))}
                    </div>

                    {/* Independent Per-Book Rows with Generous Touch Hitboxes */}
                    <div className="pt-1 divide-y divide-black/[0.045] dark:divide-white/[0.055] border-t border-black/[0.045] dark:border-white/[0.055]">
                      {group.entries.map((entry) => {
                        const famColors = getFamiliarityColors(
                          entry.familiarity,
                          preferences.theme,
                        );
                        return (
                          <div
                            key={`${entry.bookId}-${entry.word.id}`}
                            className="py-2 first:pt-2 last:pb-0 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0 flex items-center gap-2 text-xs text-[#6A605F] dark:text-[#988F8E] font-num">
                              <span className="font-semibold text-[#2E3532] dark:text-[#D5DDD9] whitespace-nowrap">
                                {entry.bookShortName}
                              </span>
                              <span aria-hidden="true">·</span>
                              {entry.listId && entry.listNumber !== null ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onOpenList(entry.listId!, entry.bookId);
                                    onClose();
                                  }}
                                  className="min-h-[44px] inline-flex items-center text-[#b3352b] dark:text-[#D96A54] font-semibold hover:underline whitespace-nowrap"
                                >
                                  List {entry.listNumber}
                                  {entry.listStatus === 'learned' ? '（已学）' : ''} →
                                </button>
                              ) : (
                                <span className="whitespace-nowrap">未设计划</span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                style={{
                                  backgroundColor: famColors.bg,
                                  color: famColors.text,
                                }}
                                className="min-w-[44px] h-9 px-2 rounded-lg font-num text-xs font-semibold inline-flex items-center justify-center"
                                title={`${entry.bookShortName} 熟记度`}
                              >
                                {entry.familiarity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateFamiliarityForBook(
                                    entry.bookId,
                                    entry.word.id,
                                    Math.max(MIN_FAMILIARITY, entry.familiarity - 1),
                                  )
                                }
                                aria-label={`${entry.bookShortName} ${entry.word.word} 熟记度减1`}
                                className="min-w-[44px] min-h-[44px] rounded-xl bg-black/[0.045] dark:bg-white/[0.07] flex items-center justify-center text-[#4F5754] dark:text-[#BCB3B2] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] transition-colors"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateFamiliarityForBook(
                                    entry.bookId,
                                    entry.word.id,
                                    Math.min(MAX_FAMILIARITY, entry.familiarity + 1),
                                  )
                                }
                                aria-label={`${entry.bookShortName} ${entry.word.word} 熟记度加1`}
                                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#F9E9E5] dark:bg-[#2E1512] flex items-center justify-center text-[#b3352b] dark:text-[#D96A54] hover:bg-[#F3DAD5] dark:hover:bg-[#3a1712] transition-colors"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
