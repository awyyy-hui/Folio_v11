import React from 'react';
import type { BookId } from '../types/vocab';

interface TabIconProps {
  active?: boolean;
  className?: string;
}

/** 刷词：精装双层词卡与书签切口 */
export const DeckBrushIcon: React.FC<TabIconProps> = ({ active = false, className = 'w-[22px] h-[22px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M5.5 7.5C5.5 6.12 6.62 5 8 5H17.5C18.88 5 20 6.12 20 7.5V16.5C20 17.88 18.88 19 17.5 19H8C6.62 19 5.5 17.88 5.5 16.5V7.5Z"
      fill={active ? 'currentColor' : 'none'}
      fillOpacity={active ? 0.16 : 0}
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.5 9.5V17.5C3.5 19.43 5.07 21 7 21H15.5"
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.65}
      strokeLinecap="round"
      opacity={active ? 0.9 : 0.6}
    />
    <path
      d="M14.5 5V11L16.25 9.6L18 11V5"
      fill={active ? '#C8923E' : 'none'}
      stroke={active ? '#C8923E' : 'currentColor'}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8.75 11.5H11.75M8.75 14.75H14.5"
      stroke="currentColor"
      strokeWidth={active ? 1.9 : 1.6}
      strokeLinecap="round"
    />
  </svg>
);

/** 词表：展开的精装词典双栏 */
export const LexiconBookIcon: React.FC<TabIconProps> = ({ active = false, className = 'w-[22px] h-[22px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M12 6.25C10.2 4.95 7.45 4.45 4.25 5.15C3.52 5.31 3 5.95 3 6.7V17.65C3 18.58 3.86 19.27 4.77 19.09C7.6 18.52 10.15 18.92 12 20.15C13.85 18.92 16.4 18.52 19.23 19.09C20.14 19.27 21 18.58 21 17.65V6.7C21 5.95 20.48 5.31 19.75 5.15C16.55 4.45 13.8 4.95 12 6.25Z"
      fill={active ? 'currentColor' : 'none'}
      fillOpacity={active ? 0.16 : 0}
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 6.25V20.15"
      stroke="currentColor"
      strokeWidth={active ? 1.9 : 1.6}
      strokeLinecap="round"
    />
    <path
      d="M6.25 9.5H9.25M6.25 13H9.25M14.75 9.5H17.75M14.75 13H17.75"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      opacity={active ? 0.95 : 0.7}
    />
  </svg>
);

/** 教练：铜金钢笔尖与稿纸基线 */
export const CoachNibIcon: React.FC<TabIconProps> = ({ active = false, className = 'w-[22px] h-[22px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M12 3.25L18.2 10.2C18.65 10.7 18.75 11.42 18.45 12.02L15.6 17.75H8.4L5.55 12.02C5.25 11.42 5.35 10.7 5.8 10.2L12 3.25Z"
      fill={active ? 'currentColor' : 'none'}
      fillOpacity={active ? 0.16 : 0}
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 3.5V10.5"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
    />
    <circle
      cx="12"
      cy="12"
      r="1.5"
      fill={active ? '#C8923E' : 'currentColor'}
    />
    <path
      d="M7 20.5H17"
      stroke={active ? '#C8923E' : 'currentColor'}
      strokeWidth={active ? 2.1 : 1.7}
      strokeLinecap="round"
    />
  </svg>
);

/** 我的：学者罗盘印记 */
export const ArchivalSpaceIcon: React.FC<TabIconProps> = ({ active = false, className = 'w-[22px] h-[22px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <circle
      cx="12"
      cy="12"
      r="8.75"
      fill={active ? 'currentColor' : 'none'}
      fillOpacity={active ? 0.15 : 0}
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.7}
    />
    <path
      d="M12 6.8L13.75 10.25L17.2 12L13.75 13.75L12 17.2L10.25 13.75L6.8 12L10.25 10.25L12 6.8Z"
      fill={active ? '#C8923E' : 'none'}
      stroke={active ? '#C8923E' : 'currentColor'}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="1.2" fill={active ? '#FFFDF8' : 'currentColor'} />
  </svg>
);

/** 四本词书专属微徽章（高频 / 中频 / 低频 / 总词） */
export const BookTierEmblem: React.FC<{ bookId: BookId; className?: string }> = ({
  bookId,
  className = 'w-4 h-4',
}) => {
  if (bookId === 'high') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
        <path
          d="M10 2.5L12.6 7.4L17.5 10L12.6 12.6L10 17.5L7.4 12.6L2.5 10L7.4 7.4L10 2.5Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="10" cy="10" r="1.6" fill="currentColor" />
      </svg>
    );
  }
  if (bookId === 'mid') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
        <rect
          x="3.5"
          y="3.5"
          width="13"
          height="13"
          rx="3.5"
          fill="currentColor"
          fillOpacity="0.15"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M7 10H13M10 7V13"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (bookId === 'low') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
        <path
          d="M5 3.5H15V16.75L10 13.4L5 16.75V3.5Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3.5 6.5L10 3.25L16.5 6.5L10 9.75L3.5 6.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 10.25L10 13.5L16.5 10.25M3.5 13.75L10 17L16.5 13.75"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/** 精装丝绸书签带（用于封面右上角） */
export const BrassRibbonIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-9',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const gradId = `folioRibbonGold-${uid}`;
  return (
    <svg viewBox="0 0 28 42" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F2CE8A" />
          <stop offset="52%" stopColor="#D6A152" />
          <stop offset="100%" stopColor="#B67C32" />
        </linearGradient>
      </defs>
      <path d="M2 0H26V39L14 31L2 39V0Z" fill={`url(#${gradId})`} />
      <path
        d="M5.5 0V33.5M22.5 0V33.5"
        stroke="#FFF7E2"
        strokeOpacity="0.4"
        strokeWidth="0.85"
        strokeDasharray="2 2.5"
      />
      <path d="M2 0H26V3H2V0Z" fill="#092119" fillOpacity="0.28" />
    </svg>
  );
};

/** 连续打卡温润火苗 */
export const StreakEmberIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
    <path
      d="M10.4 2.2C10.9 5.3 14.8 7 14.8 11.4C14.8 14.8 12.4 17.5 9.8 17.5C6.8 17.5 4.8 15 4.8 11.9C4.8 9.2 6.5 7.4 7.3 6.2C7.4 7.7 8.2 8.4 8.7 8.4C8.4 6.2 9.2 3.8 10.4 2.2Z"
      fill="currentColor"
      fillOpacity="0.22"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M9.9 10.4C10.9 11.6 11.6 12.6 11.6 13.8C11.6 15 10.8 15.8 9.8 15.8C8.8 15.8 8 15 8 13.8C8 12.7 8.8 11.8 9.9 10.4Z"
      fill="currentColor"
    />
  </svg>
);

/** 蜡封掌握印章 */
export const MasterySealIcon: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M12 2.5L14.3 4.1L17.1 3.9L18.1 6.5L20.5 8L19.9 10.8L21.2 13.3L19.2 15.3L19 18.1L16.3 18.7L14.5 21L12 19.9L9.5 21L7.7 18.7L5 18.1L4.8 15.3L2.8 13.3L4.1 10.8L3.5 8L5.9 6.5L6.9 3.9L9.7 4.1L12 2.5Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 12.2L10.9 14.6L15.8 9.5"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
