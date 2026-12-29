import React from 'react';
import {
  Coins,
  Compass,
  Flame,
  Languages,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { useLearningStore } from '../store/useLearningStore';
import { t } from '../data/i18n';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  const language = useLearningStore((s) => s.language);
  const activeView = useLearningStore((s) => s.activeView);
  const xp = useLearningStore((s) => s.xp);
  const studioCoins = useLearningStore((s) => s.studioCoins ?? 0);
  const dailyStreak = useLearningStore((s) => s.dailyStreak?.currentStreak ?? 0);
  const mistakeCount = useLearningStore((s) => s.mistakeLogs.length);
  const toggleLanguage = useLearningStore((s) => s.toggleLanguage);
  const navigateToSkillTree = useLearningStore((s) => s.navigateToSkillTree);
  const navigateToMistakeClinic = useLearningStore((s) => s.navigateToMistakeClinic);
  const navigateToStudio = useLearningStore((s) => s.navigateToStudio);

  const dict = t(language);
  const studioLabel = language === 'en' ? 'My Studio' : '我的研習室';

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E2DFD6] bg-[#F6F5F0]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
          {/* Brand */}
          <button
            id="brand-home-btn"
            type="button"
            onClick={navigateToSkillTree}
            className="flex min-h-[44px] min-w-0 items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#141E28] text-[#F6F5F0] font-bold text-sm tracking-tight shadow-xs group-hover:bg-[#0F766E] transition-colors">
              DSE
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight text-[#141E28] sm:text-base">
                {dict.appName}
              </div>
              <div className="hidden truncate text-xs text-[#526277] sm:block">
                {dict.appTagline}
              </div>
            </div>
          </button>

          {/* Desktop navigation */}
          <nav
            className="hidden shrink-0 items-center gap-1 rounded-xl border border-[#E2DFD6] bg-white p-1 md:flex"
            aria-label="Main navigation"
          >
            <button
              id="nav-skill-tree"
              type="button"
              onClick={navigateToSkillTree}
              className={`flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === 'skill_tree' ||
                activeView === 'diagnostic' ||
                activeView === 'practice' ||
                activeView === 'spot_trap'
                  ? 'bg-[#141E28] text-white'
                  : 'text-[#3E4C5E] hover:bg-[#EFEDE6] hover:text-[#141E28]'
              }`}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span>{language === 'en' ? 'Mission Hub' : '學習主頁'}</span>
            </button>
            <button
              id="nav-mistake-clinic"
              type="button"
              onClick={navigateToMistakeClinic}
              className={`flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === 'mistake_clinic'
                  ? 'bg-[#141E28] text-white'
                  : 'text-[#3E4C5E] hover:bg-[#EFEDE6] hover:text-[#141E28]'
              }`}
            >
              <Stethoscope className="h-3.5 w-3.5 shrink-0" />
              <span>{dict.navMistakeClinic}</span>
              {mistakeCount > 0 && (
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    activeView === 'mistake_clinic'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#FFF1F2] text-[#BE123C]'
                  }`}
                >
                  {mistakeCount}
                </span>
              )}
            </button>
            <button
              id="nav-studio"
              type="button"
              onClick={navigateToStudio}
              className={`flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeView === 'studio'
                  ? 'bg-[#141E28] text-white'
                  : 'text-[#3E4C5E] hover:bg-[#EFEDE6] hover:text-[#141E28]'
              }`}
            >
              <Palette className="h-3.5 w-3.5 shrink-0" />
              <span>{studioLabel}</span>
            </button>
          </nav>

          {/* Right stats & controls (44px+ touch targets) */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Compact Gamification Stats: Daily Streak · Studio Coins · Practice XP */}
            <div className="hidden items-center gap-2 rounded-xl border border-[#E2DFD6] bg-white px-2.5 py-1.5 text-xs font-semibold lg:flex">
              <span
                className="flex items-center gap-1 text-[#EA580C]"
                title={language === 'en' ? 'Daily Learning Streak' : '連續學習天數'}
              >
                <Flame className="h-3.5 w-3.5 fill-current" />
                <span id="header-streak-value" className="font-mono-math">
                  {dailyStreak}d
                </span>
              </span>
              <span className="h-3.5 w-px bg-[#E2DFD6]" />
              <button
                type="button"
                onClick={navigateToStudio}
                className="flex items-center gap-1 text-[#B45309] hover:text-[#92400E] cursor-pointer"
                title={language === 'en' ? 'Studio Coins (Open Shop)' : '研習金幣（進入商店）'}
              >
                <Coins className="h-3.5 w-3.5" />
                <span id="header-coins-value" className="font-mono-math">
                  {studioCoins}
                </span>
              </button>
              <span className="h-3.5 w-px bg-[#E2DFD6]" />
              <span className="flex items-center gap-1 text-[#0F766E]" title={dict.xpLabel}>
                <Sparkles className="h-3.5 w-3.5" />
                <span id="header-xp-value" className="font-mono-math">
                  {xp}
                </span>
                <span className="text-[10px] font-medium text-[#526277]">{dict.xpLabel}</span>
              </span>
            </div>

            {/* Instant Bilingual Toggle (single-line, 44px touch height) */}
            <button
              id="lang-toggle-btn"
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language between English and Traditional Chinese"
              className="flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[#E2DFD6] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141E28] shadow-xs hover:border-[#0F766E] hover:text-[#0F766E] transition-colors cursor-pointer"
            >
              <Languages className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
              <span className={language === 'en' ? 'font-bold text-[#0F766E]' : 'text-[#526277]'}>
                EN
              </span>
              <span className="text-[#CBD5E1]">/</span>
              <span className={language === 'zh' ? 'font-bold text-[#0F766E]' : 'text-[#526277]'}>
                繁中
              </span>
            </button>

            {/* Settings, Accessibility & Teacher Export Trigger */}
            <button
              id="open-settings-btn"
              type="button"
              onClick={onOpenSettings}
              aria-label={dict.navSettingsExport}
              title={dict.navSettingsExport}
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#141E28] hover:text-[#141E28] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation (44px+ touch targets + safe-area padding) */}
      <nav
        className="mobile-bottom-nav fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[#E2DFD6] bg-white/95 px-2 pt-1.5 backdrop-blur-md md:hidden"
        aria-label="Mobile navigation"
      >
        <button
          type="button"
          onClick={navigateToSkillTree}
          className={`flex min-h-[48px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-semibold cursor-pointer ${
            activeView !== 'mistake_clinic' && activeView !== 'studio'
              ? 'text-[#0F766E]'
              : 'text-[#526277]'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>{language === 'en' ? 'Hub' : '主頁'}</span>
        </button>
        <button
          type="button"
          onClick={navigateToMistakeClinic}
          className={`relative flex min-h-[48px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-semibold cursor-pointer ${
            activeView === 'mistake_clinic' ? 'text-[#0F766E]' : 'text-[#526277]'
          }`}
        >
          <Stethoscope className="h-4 w-4" />
          <span>{dict.navMistakeClinic}</span>
          {mistakeCount > 0 && (
            <span className="absolute right-1 top-1 rounded-full bg-[#BE123C] px-1.5 text-[9px] font-bold text-white">
              {mistakeCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={navigateToStudio}
          className={`flex min-h-[48px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-semibold cursor-pointer ${
            activeView === 'studio' ? 'text-[#0F766E]' : 'text-[#526277]'
          }`}
        >
          <Palette className="h-4 w-4" />
          <span>{language === 'en' ? 'Studio' : '研習室'}</span>
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex min-h-[48px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#526277] cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>{language === 'en' ? 'Settings' : '設定'}</span>
        </button>
      </nav>
    </>
  );
};
