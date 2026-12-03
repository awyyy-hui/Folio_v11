import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { CheckCircle2, MinusCircle, Sparkles } from 'lucide-react';
import { useWordSwipe } from './useWordSwipe';
import type { AppFontSize, AppTheme, WordItem } from '../types/vocab';
import {
  getFamiliarityColors,
  MAX_FAMILIARITY,
  MIN_FAMILIARITY,
  parseMeaningSegments,
} from '../utils/studyEngine';

interface WordRowCardProps {
  word: WordItem;
  familiarity: number;
  isRevealed: boolean;
  isSwipedOpen: boolean;
  theme?: AppTheme;
  fontSize?: AppFontSize;
  metaLabel?: string | null;
  /** Staggered fade-in delay for rows appended by "load more"; null = no anim. */
  enterDelayMs?: number | null;
  onToggleMeaning: (word: WordItem, isRevealed: boolean) => void;
  onWordClick: (word: WordItem, isRevealed: boolean) => void;
  onMasterWord: (wordId: string) => void;
  onDecrementFamiliarity: (wordId: string) => void;
  onSwipeOpenChange: (wordId: string | null) => void;
  onInspect?: (word: WordItem) => void;
}

const ACTION_WIDTH = 160;
const ACTION_BUTTON_CLASS =
  'flex flex-1 min-w-0 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/85 disabled:pointer-events-none disabled:text-white/75';
const RING_RADIUS = 12;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const WordRowCard = memo(function WordRowCard({
  word,
  familiarity,
  isRevealed,
  isSwipedOpen,
  theme = 'light',
  fontSize = 'normal',
  metaLabel = null,
  enterDelayMs = null,
  onToggleMeaning,
  onWordClick,
  onMasterWord,
  onDecrementFamiliarity,
  onSwipeOpenChange,
  onInspect,
}: WordRowCardProps) {
  const isMastered = familiarity >= MAX_FAMILIARITY;
  const isLarge = fontSize === 'large';
  const [bumpAnim, setBumpAnim] = useState(false);
  const [floatDelta, setFloatDelta] = useState<{
    key: number;
    text: string;
    positive: boolean;
  } | null>(null);
  const [justSpoke, setJustSpoke] = useState(false);

  const prevFamRef = useRef(familiarity);
  const spokeTimerRef = useRef<number | null>(null);
  const bumpTimerRef = useRef<number | null>(null);

  const trayId = useId();
  const trayRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const swipe = useWordSwipe(isSwipedOpen, ACTION_WIDTH, (open) => {
    if (open) onSwipeOpenChange(word.id);
    else closeActions();
  });

  useEffect(() => {
    if (familiarity !== prevFamRef.current) {
      const delta = familiarity - prevFamRef.current;
      prevFamRef.current = familiarity;
      setBumpAnim(true);
      setFloatDelta((previous) =>
        Math.abs(delta) === 1
          ? {
              key: (previous?.key ?? 0) + 1,
              text: delta > 0 ? '+1' : '−1',
              positive: delta > 0,
            }
          : null,
      );
      if (bumpTimerRef.current) window.clearTimeout(bumpTimerRef.current);
      bumpTimerRef.current = window.setTimeout(() => setBumpAnim(false), 220);
    }
  }, [familiarity]);

  useEffect(() => {
    return () => {
      if (spokeTimerRef.current) window.clearTimeout(spokeTimerRef.current);
      if (bumpTimerRef.current) window.clearTimeout(bumpTimerRef.current);
    };
  }, []);

  const famColors = getFamiliarityColors(familiarity, theme);
  const meaningSegments = useMemo(() => parseMeaningSegments(word.meaning), [word.meaning]);
  const ringOffset = RING_CIRCUMFERENCE * (1 - familiarity / MAX_FAMILIARITY);

  function closeActions(restoreFocus = false) {
    if (restoreFocus || trayRef.current?.contains(document.activeElement)) {
      triggerRef.current?.focus({ preventScroll: true });
    }
    onSwipeOpenChange(null);
  }

  function handleForegroundClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (!isSwipedOpen) return;
    event.preventDefault();
    event.stopPropagation();
    closeActions();
  }

  function handleRowKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || !isSwipedOpen) return;
    event.preventDefault();
    event.stopPropagation();
    closeActions(true);
  }

  function runAction(event: React.MouseEvent<HTMLButtonElement>, action: (id: string) => void) {
    closeActions(event.detail === 0);
    action(word.id);
  }

  const triggerSpokeFeedback = () => {
    setJustSpoke(true);
    if (spokeTimerRef.current) window.clearTimeout(spokeTimerRef.current);
    spokeTimerRef.current = window.setTimeout(() => setJustSpoke(false), 560);
  };

  const handleWordButtonClick = () => {
    triggerSpokeFeedback();
    onWordClick(word, isRevealed);
  };

  const handleMeaningButtonClick = () => onToggleMeaning(word, isRevealed);

  const badgeFill = isMastered
    ? theme === 'dark'
      ? '#215B44'
      : '#114736'
    : familiarity === 0
      ? theme === 'dark'
        ? '#1D2420'
        : '#F1EFE7'
      : famColors.bg;

  const badgeText = isMastered
    ? '#FFFDF9'
    : familiarity === 0
      ? theme === 'dark'
        ? '#9AA5A0'
        : '#5F6A65'
      : famColors.text;

  const ringStrokeColor = isMastered
    ? '#E6B971'
    : theme === 'dark'
      ? '#6BD0A3'
      : '#145C45';

  const renderFamiliarityRing = () => (
    <button
      ref={triggerRef}
      type="button"
      aria-label={`熟记度操作 ${word.word}，当前 ${familiarity}`}
      aria-expanded={isSwipedOpen}
      aria-controls={trayId}
      title="熟记度操作"
      onClick={(event) => {
        event.stopPropagation();
        onSwipeOpenChange(word.id);
      }}
      className="size-11 shrink-0 inline-flex items-center justify-center rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#114736] dark:focus-visible:ring-[#6BD0A3] transition-colors"
    >
      <span
        className={`relative w-[29px] h-[29px] rounded-full inline-flex items-center justify-center shrink-0 transition-transform duration-200 ${
          bumpAnim ? 'animate-bump' : ''
        } ${
          isMastered
            ? 'ring-[1.5px] ring-[#E6B971]/70 shadow-[0_2px_8px_-3px_rgba(17,71,54,0.45)]'
            : ''
        }`}
        style={{ backgroundColor: badgeFill, color: badgeText }}
      >
        <svg
          viewBox="0 0 28 28"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full -rotate-90"
        >
          <circle
            cx="14"
            cy="14"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="1.6"
            className={
              isMastered
                ? 'stroke-transparent'
                : 'stroke-black/[0.06] dark:stroke-white/[0.08]'
            }
          />
          {familiarity > 0 && !isMastered && (
            <circle
              cx="14"
              cy="14"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              stroke={ringStrokeColor}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={ringOffset}
              className="transition-[stroke-dashoffset] duration-300 ease-out"
            />
          )}
        </svg>

        <span className="relative z-10 font-num text-[11px] font-semibold leading-none">
          {familiarity}
        </span>

        {floatDelta && (
          <span
            key={floatDelta.key}
            aria-hidden="true"
            className={`pointer-events-none absolute -top-1 left-1/2 text-[10.5px] font-num font-bold animate-float-plus motion-reduce:hidden ${
              floatDelta.positive
                ? 'text-[#114736] dark:text-[#74D5AA]'
                : 'text-[#B87D2F] dark:text-[#E6B971]'
            }`}
          >
            {floatDelta.text}
          </span>
        )}
      </span>
    </button>
  );

  const renderSpeakingWave = () =>
    justSpoke ? (
      <span
        aria-hidden="true"
        className="inline-flex items-end gap-[2px] h-3 shrink-0 ml-0.5"
      >
        <span
          className="w-[2px] h-2 rounded-full bg-[#114736] dark:bg-[#6BD0A3] folio-sound-bar"
          style={{ animationDelay: '0ms' }}
        />
        <span
          className="w-[2px] h-3 rounded-full bg-[#B87D2F] dark:bg-[#E6B971] folio-sound-bar"
          style={{ animationDelay: '120ms' }}
        />
        <span
          className="w-[2px] h-2 rounded-full bg-[#114736] dark:bg-[#6BD0A3] folio-sound-bar"
          style={{ animationDelay: '240ms' }}
        />
      </span>
    ) : null;

  const renderMeaningContent = () => (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ease-out ${
          isRevealed ? 'opacity-0' : isMastered ? 'opacity-50' : 'opacity-100'
        } folio-mask-grain`}
      />
      <div
        aria-hidden={!isRevealed}
        className={`relative z-10 folio-meaning-text text-[13.5px] leading-[1.54] break-words transition-[opacity,filter] duration-200 ease-out ${
          isRevealed ? '' : 'folio-meaning-clamp'
        } ${isRevealed ? 'opacity-100' : 'opacity-22 blur-[5px] select-none'} ${
          isMastered
            ? 'text-[#646E69] dark:text-[#8E9A94]'
            : 'text-[#28302C] dark:text-[#D2DAD6]'
        }`}
      >
        {meaningSegments.map((seg, idx) => (
          <span key={idx}>
            {idx > 0 && (
              <span className="text-[#727C77] dark:text-[#6F7A75] mx-[1px]">；</span>
            )}
            {seg.pos && (
              <span
                className={`italic font-medium mr-1 tracking-[-0.01em] ${
                  isMastered
                    ? 'text-[#5F7A6E] dark:text-[#7FA394]'
                    : 'text-[#135B44] dark:text-[#74D5AA]'
                }`}
              >
                {seg.pos}
              </span>
            )}
            <span>{seg.text}</span>
          </span>
        ))}
      </div>
    </>
  );

  return (
    <div
      data-testid={`word-row-${word.word}`}
      data-familiarity={familiarity}
      data-mastered={isMastered ? 'true' : 'false'}
      data-swiped={isSwipedOpen ? 'true' : 'false'}
      {...swipe}
      onKeyDown={handleRowKeys}
      className={`folio-word-row relative overflow-hidden border-b last:border-b-0 border-black/[0.048] dark:border-white/[0.055] bg-[#ECE8DD] dark:bg-[#0D110F] select-none ${
        enterDelayMs !== null ? 'animate-row-enter' : ''
      }`}
      style={
        enterDelayMs !== null ? { animationDelay: `${enterDelayMs}ms` } : undefined
      }
    >
      <div
        onClickCapture={handleForegroundClickCapture}
        className={`relative z-10 ${
          isMastered
            ? 'bg-[#F7F5EE] dark:bg-[#121715]'
            : 'bg-[#FFFDF9] dark:bg-[#151B18]'
        }`}
      >
        {isLarge ? (
          /* Large-font two-tier stacked layout */
          <div className="px-3.5 py-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {renderFamiliarityRing()}

                <button
                  type="button"
                  tabIndex={isSwipedOpen ? -1 : undefined}
                  onClick={handleWordButtonClick}
                  aria-label={
                    isRevealed ? `朗读 ${word.word} 并熟记度加1` : `朗读 ${word.word}`
                  }
                  className={`flex-1 min-w-0 min-h-[44px] text-left flex items-center gap-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#114736] ${
                    isMastered
                      ? 'text-[#646E69] dark:text-[#8E9A94]'
                      : 'text-[#161C19] dark:text-[#EEF1EE]'
                  }`}
                >
                  <span className="folio-word-text break-words">
                    {word.word}
                  </span>
                  {metaLabel && (
                    <span className="font-num text-[11px] font-normal text-[#737E7A] dark:text-[#8B958F] shrink-0">
                      {metaLabel}
                    </span>
                  )}
                  {renderSpeakingWave()}
                </button>

                {onInspect && (
                  <button
                    type="button"
                    tabIndex={isSwipedOpen ? -1 : undefined}
                    onClick={() => onInspect(word)}
                    aria-label={`AI 精讲 ${word.word}`}
                    title={`AI 精讲 ${word.word}`}
                    className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#78827D] dark:text-[#8B958F] hover:text-[#114736] dark:hover:text-[#74D5AA] hover:bg-[#EAF4EF] dark:hover:bg-[#192F26] transition-colors shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              tabIndex={isSwipedOpen ? -1 : undefined}
              onClick={handleMeaningButtonClick}
              aria-expanded={isRevealed}
              aria-label={isRevealed ? `隐藏 ${word.word} 释义` : `显示 ${word.word} 释义`}
              className="relative w-full min-h-[44px] px-3 py-2 text-left flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#114736]"
            >
              {renderMeaningContent()}
            </button>
          </div>
        ) : (
          /* High-density editorial two-column layout */
          <div className="flex items-stretch min-h-[62px]">
            <div className="w-11 shrink-0 self-stretch flex items-center justify-center">
              {renderFamiliarityRing()}
            </div>

            <button
              type="button"
              tabIndex={isSwipedOpen ? -1 : undefined}
              onClick={handleWordButtonClick}
              aria-label={
                isRevealed
                  ? `朗读 ${word.word} 并熟记度加1`
                  : `朗读 ${word.word}`
              }
              className={`w-[37%] min-w-[116px] shrink-0 pl-1.5 pr-2 py-2.5 text-left flex items-center justify-between gap-1.5 min-h-[62px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#114736] ${
                isMastered
                  ? 'text-[#646E69] dark:text-[#8E9A94] hover:bg-black/[0.015] dark:hover:bg-white/[0.02]'
                  : 'text-[#161C19] dark:text-[#EEF1EE] hover:bg-black/[0.02] dark:hover:bg-white/[0.03] active:bg-black/[0.04]'
              }`}
            >
              <div className="min-w-0">
                <span className="folio-word-text block leading-snug break-words">
                  {word.word}
                </span>
                {metaLabel && (
                  <span className="block mt-0.5 font-num text-[10.5px] font-normal leading-none text-[#737E7A] dark:text-[#8B958F]">
                    {metaLabel}
                  </span>
                )}
              </div>
              {renderSpeakingWave()}
            </button>

            <div className="flex-1 min-w-0 flex items-stretch">
              <button
                type="button"
                tabIndex={isSwipedOpen ? -1 : undefined}
                onClick={handleMeaningButtonClick}
                aria-expanded={isRevealed}
                aria-label={
                  isRevealed ? `隐藏 ${word.word} 释义` : `显示 ${word.word} 释义`
                }
                className="relative flex-1 min-w-0 self-stretch px-2.5 pr-3 py-2.5 text-left flex items-center min-h-[62px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#114736] hover:bg-black/[0.012] dark:hover:bg-white/[0.018]"
              >
                {renderMeaningContent()}
              </button>

              {onInspect && (
                <button
                  type="button"
                  tabIndex={isSwipedOpen ? -1 : undefined}
                  onClick={() => onInspect(word)}
                  aria-label={`AI 精讲 ${word.word}`}
                  title={`AI 精讲 ${word.word}`}
                  className="w-11 shrink-0 self-stretch flex items-center justify-center border-l border-black/[0.045] dark:border-white/[0.055] text-[#78827D] dark:text-[#8B958F] hover:text-[#114736] dark:hover:text-[#74D5AA] hover:bg-[#EAF4EF] dark:hover:bg-[#192F26] transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div
        ref={trayRef}
        id={trayId}
        role="group"
        aria-label={`${word.word} 的熟记度操作`}
        inert={!isSwipedOpen}
        onClick={(event) => event.stopPropagation()}
        className={`folio-word-tray absolute inset-y-0 right-0 z-20 flex shadow-[-10px_0_18px_-12px_rgba(0,0,0,0.42)] ${
          isSwipedOpen ? '' : 'pointer-events-none'
        }`}
        style={{ width: ACTION_WIDTH }}
      >
        <button
          type="button"
          disabled={familiarity <= MIN_FAMILIARITY}
          aria-label={`熟记度减1 ${word.word}`}
          onClick={(event) => runAction(event, onDecrementFamiliarity)}
          className={`${ACTION_BUTTON_CLASS} bg-[#4C5752] enabled:hover:bg-[#3F4A45] enabled:active:bg-[#333D39] border-r border-white/[0.1]`}
        >
          <MinusCircle aria-hidden="true" className="size-4 shrink-0" />
          <span className="whitespace-nowrap">
            {familiarity <= MIN_FAMILIARITY ? '已是 0' : '熟记 −1'}
          </span>
        </button>
        <button
          type="button"
          disabled={isMastered}
          aria-label={`完全掌握 ${word.word}`}
          onClick={(event) => runAction(event, onMasterWord)}
          className={`${ACTION_BUTTON_CLASS} bg-[#114736] enabled:hover:bg-[#0C382A] enabled:active:bg-[#082A1F] dark:bg-[#1F5C45] dark:enabled:hover:bg-[#194D39]`}
        >
          <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
          <span className="whitespace-nowrap">
            {isMastered ? '已掌握' : '完全掌握'}
          </span>
        </button>
      </div>
    </div>
  );
});
