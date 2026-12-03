import React, { useId } from 'react';

interface FolioLogoProps {
  className?: string;
}

/**
 * Folio 品牌标识：深松针绒面底板上的层叠棉纸折页与铜金书签 glint。
 * 使用 useId 保证同一页面渲染多处标识时 SVG 渐变与滤镜 id 绝不冲突。
 */
export const FolioLogo: React.FC<FolioLogoProps> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `folioBg-${uid}`;
  const spineId = `folioSpine-${uid}`;
  const topId = `folioTop-${uid}`;
  const midId = `folioMid-${uid}`;
  const shadeId = `folioShade-${uid}`;
  const goldId = `folioGold-${uid}`;
  const dropId = `folioDrop-${uid}`;

  return (
    <svg
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={bgId} cx="30%" cy="18%" r="90%">
          <stop offset="0%" stopColor="#1E5541" />
          <stop offset="52%" stopColor="#123A2C" />
          <stop offset="100%" stopColor="#0A2119" />
        </radialGradient>
        <linearGradient id={spineId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#BDB4A2" />
          <stop offset="52%" stopColor="#DED6C7" />
          <stop offset="100%" stopColor="#C7BFAE" />
        </linearGradient>
        <linearGradient id={topId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#EBE4D6" />
          <stop offset="44%" stopColor="#FFFDF9" />
          <stop offset="100%" stopColor="#F3ECE0" />
        </linearGradient>
        <linearGradient id={midId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#DCD4C4" />
          <stop offset="46%" stopColor="#F4EFE5" />
          <stop offset="100%" stopColor="#E4DCCB" />
        </linearGradient>
        <linearGradient id={shadeId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#081812" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#081812" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F4D391" />
          <stop offset="100%" stopColor="#C58B39" />
        </linearGradient>
        <filter id={dropId} x="-20%" y="-20%" width="140%" height="145%">
          <feOffset dx="0" dy="8" in="SourceAlpha" result="off" />
          <feGaussianBlur stdDeviation="8" in="off" result="blur" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.02  0 0 0 0 0.07  0 0 0 0 0.05  0 0 0 0.56 0"
            in="blur"
            result="shadow"
          />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="256" height="256" rx="60" fill={`url(#${bgId})`} />
      <rect
        x="2"
        y="2"
        width="252"
        height="252"
        rx="58"
        fill="none"
        stroke="#F6E8CC"
        strokeOpacity="0.16"
        strokeWidth="2"
      />
      {/* 极细铜金丝书签点缀 */}
      <path d="M 192 2 L 210 2 L 210 42 L 201 35 L 192 42 Z" fill={`url(#${goldId})`} opacity="0.92" />

      <g filter={`url(#${dropId})`}>
        {/* 书脊底页 */}
        <path
          d="M 78 65 L 111 58 L 111 199 C 111 202.5, 109 204.5, 105.5 205 L 82.5 208.5 C 79.5 209, 78 207.2, 78 204.5 Z"
          fill={`url(#${spineId})`}
        />
        {/* 折页阴影 */}
        <path d="M 78 96 C 89 91.5, 100 88, 111 85.8 L 111 104 C 100 106.5, 89 110, 78 114.5 Z" fill={`url(#${shadeId})`} />
        <path d="M 78 153 C 89 148.5, 100 145, 111 143 L 111 161 C 100 163.5, 89 167, 78 171.5 Z" fill={`url(#${shadeId})`} />

        {/* 中层折页 */}
        <path
          d="M 78 124 C 104 113, 134 109, 158 110 Q 162 110.2, 162 114 L 162 136 Q 162 140.3, 158 140.2 C 134 139.2, 104 143.2, 78 153 Z"
          fill={`url(#${midId})`}
        />
        <path
          d="M 79 124.2 C 104 113.5, 134 109.5, 159.5 110.5"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.52"
          strokeWidth="1.4"
        />

        {/* 顶层折页 */}
        <path
          d="M 78 65 C 108 53, 147 48, 182 49 Q 186 49.2, 186 53 L 186 77 Q 186 81.3, 182 81.2 C 147 80.2, 108 85.2, 78 96 Z"
          fill={`url(#${topId})`}
        />
        <path
          d="M 79 65.2 C 108 53.5, 147 48.5, 183.5 49.5"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.82"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  );
};
