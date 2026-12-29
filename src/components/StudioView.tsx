import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Check,
  Coins,
  Eye,
  Lock,
  Palette,
  Shield,
  Sparkles,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  computeEvidenceMetrics,
  getPracticeLevelInfo,
} from '../data/progression';
import { COIN_RULES } from '../data/dailyRewards';
import { getSectionAReadiness, HKDSE_TITLE_MAP, HKDSE_TITLES } from '../data/gamification';
import { SYLLABUS_NODES } from '../data/syllabus';
import {
  getNextStudioUnlock,
  STUDIO_CATALOG,
} from '../data/studioCatalog';
import { useLearningStore } from '../store/useLearningStore';
import type { StudioEquipState, StudioSlot } from '../types';
import { playSubtleChime } from '../utils/sound';
import { StudioArtwork } from './StudioArtwork';

const SLOT_LABELS: Record<StudioSlot, { en: string; zh: string }> = {
  desk: { en: 'Desk Surface', zh: '書桌桌面' },
  lamp: { en: 'Desk Lamp', zh: '研習檯燈' },
  companion: { en: 'Desk Companion', zh: '桌面擺設' },
  poster: { en: 'Wall Print', zh: '牆上掛畫' },
};

export const StudioView: React.FC = () => {
  const language = useLearningStore((s) => s.language);
  const xp = useLearningStore((s) => s.xp);
  const studioCoins = useLearningStore((s) => s.studioCoins ?? 0);
  const dailyStreak = useLearningStore((s) => s.dailyStreak);
  const soundEnabled = useLearningStore((s) => s.preferences?.soundEnabled ?? false);
  const nodes = useLearningStore((s) => s.nodes);
  const completedMissions = useLearningStore((s) => s.completedMissions);
  const sessionDates = useLearningStore((s) => s.sessionDates);
  const unlockedAchievements = useLearningStore((s) => s.unlockedAchievements);
  const unlockedStudioIds = useLearningStore((s) => s.unlockedStudioIds);
  const purchasedStudioIds = useLearningStore((s) => s.purchasedStudioIds);
  const unlockedTitles = useLearningStore((s) => s.unlockedTitles ?? ['foundation_explorer']);
  const equippedTitle = useLearningStore((s) => s.equippedTitle ?? 'foundation_explorer');
  const equippedStudio = useLearningStore((s) => s.equippedStudio);
  const equipStudioItem = useLearningStore((s) => s.equipStudioItem);
  const equipTitle = useLearningStore((s) => s.equipTitle);
  const purchaseStudioItem = useLearningStore((s) => s.purchaseStudioItem);
  const purchaseStreakShield = useLearningStore((s) => s.purchaseStreakShield);
  const navigateToSkillTree = useLearningStore((s) => s.navigateToSkillTree);

  const [activeSlot, setActiveSlot] = useState<StudioSlot>('desk');
  const [previewOverride, setPreviewOverride] = useState<Partial<StudioEquipState>>({});

  const metrics = useMemo(
    () =>
      computeEvidenceMetrics({
        nodes,
        completedMissions: completedMissions ?? [],
        sessionDates: sessionDates ?? [],
      }),
    [nodes, completedMissions, sessionDates]
  );

  const levelInfo = getPracticeLevelInfo(xp);
  const nextUnlock = useMemo(() => getNextStudioUnlock(metrics), [metrics]);
  const unlockedSet = useMemo(
    () => new Set([...(unlockedStudioIds ?? []), ...(purchasedStudioIds ?? [])]),
    [unlockedStudioIds, purchasedStudioIds]
  );

  const displayedStudio: StudioEquipState = {
    ...equippedStudio,
    ...previewOverride,
  };

  const slotItems = STUDIO_CATALOG.filter((item) => item.slot === activeSlot);
  const shieldCount = dailyStreak?.streakShields ?? 0;
  const canBuyShield =
    shieldCount < COIN_RULES.MAX_STREAK_SHIELDS && studioCoins >= COIN_RULES.STREAK_SHIELD_PRICE;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-safe-nav pt-6 sm:px-6 sm:pb-14 sm:pt-8">
      <button
        type="button"
        onClick={navigateToSkillTree}
        className="mb-4 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#3E4C5E] hover:text-[#141E28] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{language === 'en' ? 'Back to Mission Hub' : '返回學習主頁'}</span>
      </button>

      {/* Studio Header */}
      <section className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#0F766E]">
            <Palette className="h-3.5 w-3.5" />
            <span>
              {language === 'en' ? 'My Mathematical Studio & Coin Shop' : '我的數學研習室與金幣商店'}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#141E28] sm:text-3xl">
            {language === 'en' ? 'Personalise Your Study Workspace' : '佈置你的個人數學研習空間'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#3E4C5E]">
            {language === 'en'
              ? 'Unlock milestone gear through independent math work, or spend Studio Coins earned from Daily Blitzes & Quests.'
              : '透過獨立解題解鎖里程碑裝備，或以每日挑戰及懸賞賺取的研習金幣兌換港式擺設與連勝保護盾。'}
          </p>
        </div>

        {/* Separated Studio Coins, Practice Activity & Skill Evidence Summary */}
        <div className="flex flex-wrap gap-2.5">
          <div className="paper-card rounded-xl border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-[#B45309]">
              {language === 'en' ? 'Studio Coins' : '研習金幣'}
            </div>
            <div
              id="studio-coins-balance"
              className="mt-0.5 flex items-center gap-1.5 font-mono-math text-sm font-extrabold text-[#92400E]"
            >
              <Coins className="h-3.5 w-3.5 text-[#B45309]" />
              <span>{studioCoins}</span>
            </div>
          </div>
          <div className="paper-card rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-[#526277]">
              {language === 'en' ? 'Practice Activity' : '練習活躍度'}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 font-mono-math text-sm font-extrabold text-[#0F766E]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                Lv.{levelInfo.level} · {xp} XP
              </span>
            </div>
          </div>
          <div className="paper-card rounded-xl px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-[#526277]">
              {language === 'en' ? 'Skill Evidence' : '數學實證'}
            </div>
            <div className="mt-0.5 font-mono-math text-sm font-extrabold text-[#141E28]">
              {metrics.totalIndependentCorrect}{' '}
              <span className="font-sans text-xs font-semibold text-[#526277]">
                {language === 'en' ? 'independent' : '題獨立答對'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Studio Canvas & Customisation Picker */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Live SVG Studio Canvas + Next Unlock + Streak Shield Gear */}
        <div className="space-y-4 lg:col-span-6">
          <div className="paper-card flex flex-col items-center rounded-2xl p-5">
            <StudioArtwork equipped={displayedStudio} />
            {Object.keys(previewOverride).length > 0 && (
              <div className="mt-3 flex items-center justify-between gap-2 w-full rounded-xl bg-[#EFF6FF] px-3 py-2 text-xs text-[#1D4ED8]">
                <span className="font-semibold">
                  {language === 'en'
                    ? 'Previewing locked item—unlock to equip permanently.'
                    : '正在預覽未解鎖物品——解鎖後即可永久裝備。'}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewOverride({})}
                  className="shrink-0 rounded-lg bg-white px-2.5 py-1 font-bold text-[#1D4ED8] border border-[#BFDBFE] cursor-pointer"
                >
                  {language === 'en' ? 'Reset Preview' : '結束預覽'}
                </button>
              </div>
            )}
          </div>

          {nextUnlock && (
            <div
              id="studio-next-unlock"
              className="paper-card rounded-2xl p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F766E]">
                  {language === 'en' ? 'Next Milestone Unlock' : '下一個里程碑佈置'}
                </span>
                <span className="font-mono-math text-xs font-bold text-[#141E28]">
                  {nextUnlock.current} / {nextUnlock.target}
                </span>
              </div>
              <div className="mt-1 text-sm font-bold text-[#141E28]">
                {nextUnlock.item.name[language]}
              </div>
              <p className="mt-0.5 text-xs text-[#3E4C5E]">
                {nextUnlock.item.requirementText[language]}
              </p>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#EFEDE6]">
                <div
                  className="h-full rounded-full bg-[#0F766E] transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((nextUnlock.current / Math.max(1, nextUnlock.target)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Streak Shield Habit Support Card */}
          <div
            id="studio-streak-shield-card"
            className="paper-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-[#141E28]">
                    {language === 'en' ? 'Daily Streak Shield' : '每日連勝保護盾'}
                  </h3>
                  <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 font-mono-math text-[11px] font-bold text-[#1D4ED8]">
                    {shieldCount}/{COIN_RULES.MAX_STREAK_SHIELDS}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#3E4C5E]">
                  {language === 'en'
                    ? 'Automatically protects your streak if you miss 1 busy school or exam day.'
                    : '若遇上測驗或課外活動忙碌漏溫一天，會自動保住你的連續紀錄。'}
                </p>
              </div>
            </div>

            <button
              id="buy-streak-shield-btn"
              type="button"
              disabled={!canBuyShield}
              onClick={() => {
                if (purchaseStreakShield()) {
                  playSubtleChime('shop_buy', soundEnabled);
                }
              }}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors ${
                shieldCount >= COIN_RULES.MAX_STREAK_SHIELDS
                  ? 'bg-[#ECFDF5] text-[#0F766E] cursor-default'
                  : canBuyShield
                    ? 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF] cursor-pointer'
                    : 'border border-[#E2DFD6] bg-[#FAF9F6] text-[#94A3B8] cursor-not-allowed'
              }`}
            >
              {shieldCount >= COIN_RULES.MAX_STREAK_SHIELDS ? (
                <span>{language === 'en' ? 'Max Shields' : '已達上限'}</span>
              ) : (
                <>
                  <Coins className="h-3.5 w-3.5" />
                  <span>
                    {language === 'en'
                      ? `Get (${COIN_RULES.STREAK_SHIELD_PRICE} Coins)`
                      : `兌換（${COIN_RULES.STREAK_SHIELD_PRICE} 金幣）`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Slot Tabs & Item Cards */}
        <div className="paper-card rounded-2xl p-5 lg:col-span-6">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="tablist">
            {(Object.keys(SLOT_LABELS) as StudioSlot[]).map((slot) => (
              <button
                key={slot}
                id={`studio-slot-${slot}`}
                type="button"
                role="tab"
                aria-selected={activeSlot === slot}
                onClick={() => {
                  setActiveSlot(slot);
                  setPreviewOverride({});
                }}
                className={`min-h-[44px] rounded-xl px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  activeSlot === slot
                    ? 'bg-[#141E28] text-white'
                    : 'border border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#94A3B8]'
                }`}
              >
                {SLOT_LABELS[slot][language]}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {slotItems.map((item) => {
              const unlockEval = item.evaluateUnlock(metrics);
              const isUnlocked =
                item.isDefault ||
                (!item.coinCost && unlockEval.unlocked) ||
                unlockedSet.has(item.id);
              const isEquipped = equippedStudio[item.slot] === item.id;
              const isPreviewing = previewOverride[item.slot] === item.id;
              const canAfford = Boolean(item.coinCost && studioCoins >= item.coinCost);

              return (
                <div
                  key={item.id}
                  id={`studio-item-${item.id}`}
                  className={`rounded-xl border p-4 transition-all ${
                    isEquipped
                      ? 'border-[#0F766E] bg-[#ECFDF5]/60'
                      : 'border-[#E2DFD6] bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span
                        className="mt-0.5 h-8 w-8 shrink-0 rounded-lg border border-black/10"
                        style={{ backgroundColor: item.previewHex }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-[#141E28]">
                            {item.name[language]}
                          </h3>
                          {item.coinCost && !isUnlocked && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2 py-0.5 font-mono-math text-[10px] font-bold text-[#B45309] border border-[#FDE68A]">
                              <Coins className="h-3 w-3" />
                              {item.coinCost}
                            </span>
                          )}
                          {isEquipped && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#0F766E] px-2 py-0.5 text-[10px] font-bold text-white">
                              <Check className="h-3 w-3" />
                              <span>{language === 'en' ? 'Equipped' : '已裝備'}</span>
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#3E4C5E]">
                          {item.description[language]}
                        </p>
                        <div className="mt-1.5 text-[11px] font-semibold text-[#526277]">
                          {isUnlocked
                            ? language === 'en'
                              ? `Owned · ${item.requirementText.en}`
                              : `已擁有・${item.requirementText.zh}`
                            : item.coinCost
                              ? language === 'en'
                                ? `Coin Shop · Need ${Math.max(0, item.coinCost - studioCoins)} more coin(s)`
                                : `金幣商店・尚差 ${Math.max(0, item.coinCost - studioCoins)} 金幣`
                              : `${item.requirementText[language]} (${unlockEval.current}/${unlockEval.target})`}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {isUnlocked ? (
                        <button
                          id={`studio-equip-${item.id}`}
                          type="button"
                          disabled={isEquipped}
                          onClick={() => {
                            setPreviewOverride({});
                            equipStudioItem(item.slot, item.id);
                          }}
                          className={`min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                            isEquipped
                              ? 'bg-[#ECFDF5] text-[#0F766E] cursor-default'
                              : 'bg-[#141E28] text-white hover:bg-[#0F766E] cursor-pointer'
                          }`}
                        >
                          {isEquipped
                            ? language === 'en'
                              ? 'Active'
                              : '使用中'
                            : language === 'en'
                              ? 'Equip'
                              : '裝備'}
                        </button>
                      ) : (
                        <>
                          <button
                            id={`studio-preview-${item.id}`}
                            type="button"
                            onClick={() =>
                              setPreviewOverride(
                                isPreviewing ? {} : { [item.slot]: item.id }
                              )
                            }
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F6] px-3 py-2 text-xs font-bold text-[#3E4C5E] hover:border-[#141E28] hover:text-[#141E28] cursor-pointer"
                          >
                            {isPreviewing ? (
                              <Eye className="h-3.5 w-3.5 text-[#1D4ED8]" />
                            ) : (
                              <Lock className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {isPreviewing
                                ? language === 'en'
                                  ? 'Previewing'
                                  : '預覽中'
                                : language === 'en'
                                  ? 'Preview'
                                  : '預覽'}
                            </span>
                          </button>

                          {item.coinCost && (
                            <button
                              id={`studio-buy-${item.id}`}
                              type="button"
                              disabled={!canAfford}
                              onClick={() => {
                                if (purchaseStudioItem(item.id)) {
                                  setPreviewOverride({});
                                  playSubtleChime('shop_buy', soundEnabled);
                                }
                              }}
                              className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${
                                canAfford
                                  ? 'bg-[#B45309] text-white hover:bg-[#92400E] cursor-pointer'
                                  : 'border border-[#E2DFD6] bg-[#FAF9F6] text-[#94A3B8] cursor-not-allowed'
                              }`}
                            >
                              <Coins className="h-3.5 w-3.5" />
                              <span>{item.coinCost}</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Unlockable HKDSE Bilingual Titles & Section A Readiness */}
      <section id="studio-titles-section" className="mt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#141E28]">
              <BadgeCheck className="h-4 w-4 text-[#0F766E]" />
              <span>
                {language === 'en'
                  ? 'HKDSE Practice Titles (Shown on Share Cards)'
                  : 'HKDSE 專屬稱號（顯示於主頁及戰績卡）'}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-[#526277]">
              {language === 'en'
                ? `Equipped: ${HKDSE_TITLE_MAP[equippedTitle]?.label.en ?? ''}`
                : `目前裝備：${HKDSE_TITLE_MAP[equippedTitle]?.label.zh ?? ''}`}
            </p>
          </div>
          <span className="font-mono-math text-xs font-semibold text-[#526277]">
            {unlockedTitles.length} / {HKDSE_TITLES.length}
          </span>
        </div>

        {/* Section A Foundation Readiness Bar (Strictly Evidence-Based) */}
        {(() => {
          const readiness = getSectionAReadiness({
            masteredNodesCount: metrics.masteredNodesCount,
            totalIndependentCorrect: metrics.totalIndependentCorrect,
            totalNodes: SYLLABUS_NODES.length,
          });
          return (
            <div
              id="section-a-readiness-card"
              className="paper-card mb-4 rounded-2xl p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                    {language === 'en'
                      ? 'Foundation Section A Readiness'
                      : '卷二甲部基礎就緒度'}
                  </div>
                  <div className="mt-0.5 text-sm font-extrabold text-[#141E28]">
                    {readiness.label[language]}
                  </div>
                  <div className="mt-0.5 text-xs text-[#526277]">
                    {readiness.detail[language]}
                  </div>
                </div>
                <span className="font-mono-math text-sm font-extrabold text-[#0F766E]">
                  {readiness.progressPercent}%
                </span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#EFEDE6]">
                <div
                  className="h-full rounded-full bg-[#0F766E] transition-all"
                  style={{ width: `${readiness.progressPercent}%` }}
                />
              </div>
            </div>
          );
        })()}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HKDSE_TITLES.map((titleDef) => {
            const isUnlocked =
              Boolean(titleDef.isDefault) || unlockedTitles.includes(titleDef.id);
            const isEquipped = equippedTitle === titleDef.id;
            return (
              <div
                key={titleDef.id}
                id={`studio-title-${titleDef.id}`}
                className={`paper-card flex flex-col justify-between rounded-2xl p-4 ${
                  isEquipped
                    ? 'border-[#0F766E] bg-[#ECFDF5]/45'
                    : isUnlocked
                      ? 'bg-white'
                      : 'opacity-80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isEquipped
                          ? 'bg-[#0F766E] text-white'
                          : isUnlocked
                            ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'bg-[#EFEDE6] text-[#526277]'
                      }`}
                    >
                      {isEquipped
                        ? language === 'en'
                          ? 'Equipped'
                          : '裝備中'
                        : isUnlocked
                          ? language === 'en'
                            ? 'Unlocked'
                            : '已解鎖'
                          : language === 'en'
                            ? 'Locked'
                            : '未解鎖'}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-extrabold text-[#141E28]">
                    {titleDef.label[language]}
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#526277]">
                    {titleDef.requirement[language]}
                  </p>
                </div>

                {isUnlocked && (
                  <button
                    id={`equip-title-${titleDef.id}`}
                    type="button"
                    disabled={isEquipped}
                    onClick={() => equipTitle(titleDef.id)}
                    className={`mt-3 min-h-[40px] w-full rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      isEquipped
                        ? 'bg-[#ECFDF5] text-[#0F766E] cursor-default'
                        : 'bg-[#141E28] text-white hover:bg-[#0F766E] cursor-pointer'
                    }`}
                  >
                    {isEquipped
                      ? language === 'en'
                        ? 'Active Title'
                        : '使用中'
                      : language === 'en'
                        ? 'Equip Title'
                        : '裝備稱號'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Evidence-Based Achievements Section */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#141E28]">
            <Award className="h-4 w-4 text-[#0F766E]" />
            <span>
              {language === 'en' ? 'Recorded Learning Milestones' : '學習實證里程碑'}
            </span>
          </h2>
          <span className="font-mono-math text-xs font-semibold text-[#526277]">
            {Object.keys(unlockedAchievements ?? {}).length} / {ACHIEVEMENTS.length}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlockedAt = unlockedAchievements?.[ach.id];
            const isUnlocked = Boolean(unlockedAt);
            return (
              <div
                key={ach.id}
                id={`achievement-card-${ach.id}`}
                className={`paper-card rounded-2xl p-4 ${
                  isUnlocked ? 'border-[#A7F3D0] bg-[#ECFDF5]/35' : 'opacity-85'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      isUnlocked
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#EFEDE6] text-[#526277]'
                    }`}
                  >
                    {isUnlocked ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>{language === 'en' ? 'Recorded' : '已達成'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        <span>{language === 'en' ? 'Locked' : '未解鎖'}</span>
                      </>
                    )}
                  </span>
                  {unlockedAt && (
                    <span className="font-mono-math text-[10px] text-[#526277]">
                      {unlockedAt.slice(0, 10)}
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-sm font-bold text-[#141E28]">
                  {ach.title[language]}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#3E4C5E]">
                  {isUnlocked ? ach.description[language] : ach.requirement[language]}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
