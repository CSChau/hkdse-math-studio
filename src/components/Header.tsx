import React from 'react';
import {
  Award,
  Compass,
  Flame,
  Languages,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { useLearningStore } from '../store/useLearningStore';
import { t } from '../data/i18n';
import { SYLLABUS_NODES } from '../data/syllabus';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  const language = useLearningStore((s) => s.language);
  const activeView = useLearningStore((s) => s.activeView);
  const xp = useLearningStore((s) => s.xp);
  const globalStreak = useLearningStore((s) => s.globalStreak);
  const nodes = useLearningStore((s) => s.nodes);
  const mistakeCount = useLearningStore((s) => s.mistakeLogs.length);
  const toggleLanguage = useLearningStore((s) => s.toggleLanguage);
  const navigateToSkillTree = useLearningStore((s) => s.navigateToSkillTree);
  const navigateToMistakeClinic = useLearningStore((s) => s.navigateToMistakeClinic);

  const dict = t(language);
  const masteredCount = Object.values(nodes).filter((n) => n.mastered).length;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E4E1D9] bg-[#F7F6F2]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <button
            id="brand-home-btn"
            type="button"
            onClick={navigateToSkillTree}
            className="flex min-w-0 items-center gap-2.5 text-left group focus:outline-none cursor-pointer"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16202A] text-[#F7F6F2] font-bold text-sm tracking-tight shadow-sm group-hover:bg-[#0F766E] transition-colors">
              DSE
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight text-[#16202A] sm:text-base">
                {dict.appName}
              </div>
              <div className="hidden truncate text-xs text-[#64748B] sm:block">
                {dict.appTagline}
              </div>
            </div>
          </button>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-1 rounded-xl border border-[#E4E1D9] bg-white p-1 md:flex" aria-label="Main navigation">
            <button
              id="nav-skill-tree"
              type="button"
              onClick={navigateToSkillTree}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeView === 'skill_tree' || activeView === 'diagnostic' || activeView === 'practice'
                  ? 'bg-[#16202A] text-white'
                  : 'text-[#475569] hover:bg-[#F0EFE9] hover:text-[#16202A]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{dict.navSkillTree}</span>
            </button>
            <button
              id="nav-mistake-clinic"
              type="button"
              onClick={navigateToMistakeClinic}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeView === 'mistake_clinic'
                  ? 'bg-[#16202A] text-white'
                  : 'text-[#475569] hover:bg-[#F0EFE9] hover:text-[#16202A]'
              }`}
            >
              <Stethoscope className="h-3.5 w-3.5" />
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
          </nav>

          {/* Right stats & controls */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Compact Gamification Stats */}
            <div className="hidden items-center gap-2 rounded-xl border border-[#E4E1D9] bg-white px-2.5 py-1.5 text-xs font-semibold sm:flex">
              <span className="flex items-center gap-1 text-[#0F766E]" title={dict.xpLabel}>
                <Sparkles className="h-3.5 w-3.5" />
                <span id="header-xp-value">{xp}</span>
                <span className="text-[10px] font-medium text-[#64748B]">{dict.xpLabel}</span>
              </span>
              <span className="h-3.5 w-px bg-[#E4E1D9]" />
              <span className="flex items-center gap-1 text-[#D97706]" title={dict.streakLabel}>
                <Flame className="h-3.5 w-3.5" />
                <span id="header-streak-value">{globalStreak}</span>
              </span>
              <span className="h-3.5 w-px bg-[#E4E1D9]" />
              <span className="flex items-center gap-1 text-[#16202A]" title={dict.masteredCountLabel}>
                <Award className="h-3.5 w-3.5 text-[#0F766E]" />
                <span id="header-mastered-value">
                  {masteredCount}/{SYLLABUS_NODES.length}
                </span>
              </span>
            </div>

            {/* Instant Bilingual Toggle */}
            <button
              id="lang-toggle-btn"
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language between English and Traditional Chinese"
              className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[#E4E1D9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#16202A] shadow-xs hover:border-[#0F766E] hover:text-[#0F766E] transition-colors cursor-pointer"
            >
              <Languages className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
              <span className={language === 'en' ? 'font-bold text-[#0F766E]' : 'text-[#64748B]'}>
                EN
              </span>
              <span className="text-[#CBD5E1]">/</span>
              <span className={language === 'zh' ? 'font-bold text-[#0F766E]' : 'text-[#64748B]'}>
                繁中
              </span>
            </button>

            {/* Tutor & Teacher Export Trigger */}
            <button
              id="open-settings-btn"
              type="button"
              onClick={onOpenSettings}
              title={dict.navSettingsExport}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E4E1D9] bg-white text-[#475569] hover:border-[#16202A] hover:text-[#16202A] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[#E4E1D9] bg-white/95 px-3 py-2 backdrop-blur-md md:hidden"
        aria-label="Mobile navigation"
      >
        <button
          type="button"
          onClick={navigateToSkillTree}
          className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-semibold ${
            activeView !== 'mistake_clinic' ? 'text-[#0F766E]' : 'text-[#64748B]'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>{dict.navSkillTree}</span>
        </button>
        <button
          type="button"
          onClick={navigateToMistakeClinic}
          className={`relative flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-semibold ${
            activeView === 'mistake_clinic' ? 'text-[#0F766E]' : 'text-[#64748B]'
          }`}
        >
          <Stethoscope className="h-4 w-4" />
          <span>{dict.navMistakeClinic}</span>
          {mistakeCount > 0 && (
            <span className="absolute -right-0.5 top-0 rounded-full bg-[#BE123C] px-1.5 text-[9px] font-bold text-white">
              {mistakeCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-semibold text-[#64748B]"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>{dict.navSettingsExport}</span>
        </button>
      </nav>
    </>
  );
};
