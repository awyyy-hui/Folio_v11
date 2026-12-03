import React from 'react';
import { motion } from 'motion/react';
import {
  ArchivalSpaceIcon,
  CoachNibIcon,
  DeckBrushIcon,
  LexiconBookIcon,
} from './FolioIcons';

export type PrimaryTab = 'home' | 'allWords' | 'agent' | 'profile';

interface BottomTabBarProps {
  activeTab: PrimaryTab;
  agentRoundCount?: number;
  onSelectTab: (tab: PrimaryTab) => void;
}

const TABS: ReadonlyArray<{
  id: PrimaryTab;
  label: string;
  icon: React.FC<{ active?: boolean; className?: string }>;
}> = [
  { id: 'home', label: '刷词', icon: DeckBrushIcon },
  { id: 'allWords', label: '词表', icon: LexiconBookIcon },
  { id: 'agent', label: '教练', icon: CoachNibIcon },
  { id: 'profile', label: '我的', icon: ArchivalSpaceIcon },
];

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  agentRoundCount = 0,
  onSelectTab,
}) => {
  return (
    <div className="no-print pointer-events-none fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 px-3 pb-[calc(env(safe-area-inset-bottom,0px)+10px)]">
      <nav
        aria-label="主导航"
        data-testid="bottom-tab-bar"
        className="pointer-events-auto folio-dock rounded-[22px] p-1"
      >
        <div className="relative grid grid-cols-4 h-[52px]">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <motion.button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                whileTap={{ scale: 0.93 }}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-[18px] min-h-[48px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#114736] dark:focus-visible:ring-[#6BD0A3] ${
                  active
                    ? 'text-[#114736] dark:text-[#74D5AA]'
                    : 'text-[#616B66] dark:text-[#899690] hover:text-[#1D2521] dark:hover:text-[#D8DFDC]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="bottom-tab-indicator"
                    data-testid="bottom-tab-indicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[18px] bg-[#114736]/[0.085] dark:bg-[#6BD0A3]/[0.13] border border-[#114736]/[0.07] dark:border-[#6BD0A3]/[0.14]"
                  />
                )}

                <motion.span
                  animate={{
                    y: active ? -0.5 : 0,
                    scale: active ? 1.04 : 0.96,
                  }}
                  transition={{ type: 'spring', stiffness: 480, damping: 30 }}
                  className="relative z-10 flex items-center justify-center w-[22px] h-[22px]"
                >
                  <Icon active={active} className="w-[22px] h-[22px]" />
                  {id === 'agent' && agentRoundCount > 0 && (
                    <span
                      aria-label={`已完成 ${agentRoundCount} 轮短文训练`}
                      className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#B87D2F] dark:bg-[#E6B971] text-white dark:text-[#141008] text-[9.5px] font-semibold font-num leading-none flex items-center justify-center shadow-xs"
                    >
                      {agentRoundCount > 9 ? '9+' : agentRoundCount}
                    </span>
                  )}
                </motion.span>
                <span
                  className={`relative z-10 text-[10.5px] leading-none tracking-[0.02em] transition-colors ${
                    active ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
