import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Compass,
  Flame,
  FunctionSquare,
  Gift,
  GitBranch,
  Hand,
  Palette,
  Percent,
  Play,
  RotateCcw,
  Ruler,
  Scale,
  SearchCheck,
  Shield,
  ShieldCheck,
  Sigma,
  Sparkles,
  Stethoscope,
  Superscript,
  Swords,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { SYLLABUS_NODE_MAP, SYLLABUS_NODES } from '../data/syllabus';
import { t } from '../data/i18n';
import {
  ACHIEVEMENT_MAP,
  computeEvidenceMetrics,
  getPracticeLevelInfo,
  getSkillEvidenceLabel,
  recommendNextMission,
} from '../data/progression';
import {
  DAILY_QUESTS,
  ensureTodayProgress,
  getDailyChallengePlan,
  getHkDateKey,
} from '../data/dailyRewards';
import { BOSS_RULES, HKDSE_TITLE_MAP, TOPIC_BOSS_MAP } from '../data/gamification';
import { useLearningStore } from '../store/useLearningStore';
import type { AchievementId, MobileQuestionStyle, SkillNodeId, Tier } from '../types';
import { playSubtleChime } from '../utils/sound';
import { MathText } from './MathText';
import { StudioArtwork } from './StudioArtwork';

const NODE_ICONS: Record<SkillNodeId, React.ComponentType<{ className?: string }>> = {
  indices_subject: Superscript,
  factorization_percent: Percent,
  quadratic_equations: Sigma,
  functions_graphs: FunctionSquare,
  polynomials: GitBranch,
  variations: Scale,
  coordinate_geometry: TrendingUp,
  inequalities: Ruler,
};

const TIERS: Tier[] = [1, 2, 3, 4, 5];

export const SkillTree: React.FC = () => {
  const language = useLearningStore((s) => s.language);
  const xp = useLearningStore((s) => s.xp);
  const studioCoins = useLearningStore((s) => s.studioCoins ?? 0);
  const dailyStreak = useLearningStore((s) => s.dailyStreak);
  const dailyProgress = useLearningStore((s) => s.dailyProgress);
  const defeatedBossNodes = useLearningStore((s) => s.defeatedBossNodes ?? []);
  const equippedTitle = useLearningStore((s) => s.equippedTitle ?? 'foundation_explorer');
  const spotTrapsCaught = useLearningStore((s) => s.spotTrapsCaught ?? 0);
  const soundEnabled = useLearningStore((s) => s.preferences?.soundEnabled ?? false);
  const questionStyle = useLearningStore((s) => s.preferences?.questionStyle ?? 'mixed');
  const nodes = useLearningStore((s) => s.nodes);
  const mistakeLogs = useLearningStore((s) => s.mistakeLogs);
  const activeMission = useLearningStore((s) => s.activeMission);
  const completedMissions = useLearningStore((s) => s.completedMissions);
  const sessionDates = useLearningStore((s) => s.sessionDates);
  const unlockedAchievements = useLearningStore((s) => s.unlockedAchievements);
  const equippedStudio = useLearningStore((s) => s.equippedStudio);
  const defaultLength = useLearningStore((s) => s.preferences?.defaultMissionLength ?? 5);

  const openDiagnostic = useLearningStore((s) => s.openDiagnostic);
  const startMission = useLearningStore((s) => s.startMission);
  const startBossBattle = useLearningStore((s) => s.startBossBattle);
  const startDailyChallenge = useLearningStore((s) => s.startDailyChallenge);
  const claimDailyQuest = useLearningStore((s) => s.claimDailyQuest);
  const updatePreferences = useLearningStore((s) => s.updatePreferences);
  const resumeActiveMission = useLearningStore((s) => s.resumeActiveMission);
  const abandonActiveMission = useLearningStore((s) => s.abandonActiveMission);
  const navigateToMistakeClinic = useLearningStore((s) => s.navigateToMistakeClinic);
  const navigateToStudio = useLearningStore((s) => s.navigateToStudio);
  const navigateToSpotTrap = useLearningStore((s) => s.navigateToSpotTrap);

  const [missionLength, setMissionLength] = useState<3 | 5 | 8>(defaultLength);
  const [starterTier, setStarterTier] = useState<1 | 2 | 3>(2);
  const [showGuardrailDetails, setShowGuardrailDetails] = useState(false);

  const dict = t(language);
  const metrics = useMemo(
    () =>
      computeEvidenceMetrics({
        nodes,
        completedMissions: completedMissions ?? [],
        sessionDates: sessionDates ?? [],
      }),
    [nodes, completedMissions, sessionDates]
  );

  const todayKey = getHkDateKey();
  const todayDaily = useMemo(
    () => ensureTodayProgress(dailyProgress, todayKey),
    [dailyProgress, todayKey]
  );
  const dailyPlan = useMemo(() => getDailyChallengePlan(todayKey), [todayKey]);

  const levelInfo = getPracticeLevelInfo(xp);
  const recommendation = useMemo(
    () => recommendNextMission(nodes, mistakeLogs),
    [nodes, mistakeLogs]
  );
  const recNode = SYLLABUS_NODE_MAP[recommendation.nodeId];

  const isBrandNewStudent =
    metrics.completedMissionsCount === 0 &&
    Object.values(nodes).every((n) => n.totalAttempts === 0 && !n.diagnosticCompleted);

  const hasUnfinishedMission = Boolean(activeMission && !activeMission.completedAt);

  // Most recent unlocked achievement (if any)
  const latestAchievement = useMemo(() => {
    const entries = Object.entries(unlockedAchievements ?? {}) as Array<[AchievementId, string]>;
    if (entries.length === 0) return null;
    entries.sort((a, b) => b[1].localeCompare(a[1]));
    return ACHIEVEMENT_MAP[entries[0][0]] ?? null;
  }, [unlockedAchievements]);

  const handleStartRecommended = () => {
    startMission({
      nodeId: recommendation.nodeId,
      tier: isBrandNewStudent ? starterTier : recommendation.tier,
      targetCount: missionLength,
      mode: recommendation.mode,
      remediationCode: recommendation.remediationCode,
      questionStyle,
    });
  };

  const handleSetQuestionStyle = (style: MobileQuestionStyle) => {
    updatePreferences({ questionStyle: style });
  };

  const weeklyStamps = dailyStreak?.weeklyStamps ?? 0;
  const currentDailyStreak = dailyStreak?.currentStreak ?? 0;
  const streakShields = dailyStreak?.streakShields ?? 0;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-safe-nav pt-5 sm:px-6 sm:pb-14 sm:pt-7">
      {/* 1. Primary Action Card: Mathematical Mission Control Hero */}
      <section
        id="mission-control-hero"
        className="paper-card mb-5 rounded-2xl p-5 sm:p-6"
        aria-label="Primary learning mission"
      >
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left: Clear Primary CTA + Honest Recommendation */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#0F766E]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{dict.foundationBadge}</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-1 font-mono-math text-xs font-bold text-[#C2410C]">
                <Flame className="h-3.5 w-3.5 fill-current text-[#EA580C]" />
                <span>
                  {currentDailyStreak} {language === 'en' ? 'day streak' : '日連勝'}
                </span>
              </span>
              <button
                type="button"
                onClick={navigateToStudio}
                className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2.5 py-1 font-mono-math text-xs font-bold text-[#B45309] hover:bg-[#FEF3C7] cursor-pointer"
              >
                <Coins className="h-3.5 w-3.5" />
                <span>{studioCoins}</span>
              </button>
              <button
                id="hero-equipped-title-pill"
                type="button"
                onClick={navigateToStudio}
                className="inline-flex items-center gap-1 rounded-full border border-[#E2DFD6] bg-white px-2.5 py-1 text-xs font-bold text-[#141E28] hover:border-[#0F766E] hover:text-[#0F766E] cursor-pointer"
              >
                <BadgeCheck className="h-3.5 w-3.5 text-[#0F766E]" />
                <span>{HKDSE_TITLE_MAP[equippedTitle]?.label[language]}</span>
              </button>
            </div>

            {hasUnfinishedMission && activeMission ? (
              <>
                <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#141E28] sm:text-3xl">
                  {language === 'en' ? 'Continue Your Short Mission' : '繼續未完成的小任務'}
                </h1>
                <p className="mt-1.5 text-sm text-[#3E4C5E]">
                  <strong>
                    {activeMission.mode === 'daily_challenge'
                      ? language === 'en'
                        ? 'Daily DSE Blitz'
                        : '每日 DSE 挑戰'
                      : SYLLABUS_NODE_MAP[activeMission.nodeId].title[language]}
                  </strong>{' '}
                  · {dict.tierLabel}{' '}
                  {activeMission.items[activeMission.currentIndex]?.question.tier ??
                    activeMission.startingTier}{' '}
                  ·{' '}
                  <span className="font-mono-math font-bold text-[#0F766E]">
                    {activeMission.currentIndex + 1} / {activeMission.targetCount}
                  </span>
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button
                    id="primary-continue-mission-btn"
                    type="button"
                    onClick={resumeActiveMission}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#115E59] transition-colors cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>
                      {language === 'en'
                        ? `Continue Mission (${activeMission.currentIndex + 1}/${activeMission.targetCount})`
                        : `繼續任務（第 ${activeMission.currentIndex + 1}/${activeMission.targetCount} 題）`}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    id="discard-active-mission-btn"
                    type="button"
                    onClick={abandonActiveMission}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#3E4C5E] hover:border-[#141E28] hover:text-[#141E28] cursor-pointer"
                  >
                    <span>{language === 'en' ? 'Choose Another Topic' : '轉做其他課題'}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#141E28] sm:text-3xl">
                  {language === 'en'
                    ? 'Ready for a Short Paper 2 Mission?'
                    : '準備好開始今日的卷二小任務？'}
                </h1>

                {/* Compact Honest Recommendation */}
                <div className="mt-3 rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] p-3.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#141E28] px-2 py-0.5 font-mono-math text-[11px] font-bold text-white">
                      {dict.tierLabel} {isBrandNewStudent ? starterTier : recommendation.tier}
                    </span>
                    <span className="text-sm font-bold text-[#141E28]">
                      {recNode.title[language]}
                    </span>
                    <span className="font-mono-math text-[11px] font-semibold text-[#526277]">
                      · {missionLength} {language === 'en' ? 'questions' : '題'}
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#3E4C5E]">
                    {recommendation.reason[language]}
                  </p>
                </div>

                {/* Mobile-Friendly Controls: Mission Size + Zero-Typing Input Mode + Optional Starter Tier */}
                <div className="mt-3.5 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#526277]">
                      <Hand className="h-3.5 w-3.5 text-[#0F766E]" />
                      <span>{language === 'en' ? 'Mobile Style:' : '作答方式：'}</span>
                    </span>
                    {(
                      [
                        { id: 'mixed', en: 'MC + Drag & Drop', zh: 'MC + 拖放拼題' },
                        { id: 'mc', en: 'Paper 2 MC', zh: '純卷二 MC' },
                        { id: 'drag_drop', en: 'Drag & Drop Only', zh: '純拖放拼題' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        id={`style-${opt.id}`}
                        type="button"
                        onClick={() => handleSetQuestionStyle(opt.id)}
                        className={`min-h-[38px] rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                          questionStyle === opt.id
                            ? 'border-[#0F766E] bg-[#ECFDF5] text-[#0F766E]'
                            : 'border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#94A3B8]'
                        }`}
                      >
                        {opt[language]}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-[#526277]">
                        {language === 'en' ? 'Goal:' : '題數：'}
                      </span>
                      {([3, 5, 8] as const).map((cnt) => (
                        <button
                          key={cnt}
                          id={`mission-len-${cnt}`}
                          type="button"
                          onClick={() => setMissionLength(cnt)}
                          className={`min-h-[36px] min-w-[36px] rounded-lg border px-2.5 py-1 font-mono-math text-xs font-bold transition-colors cursor-pointer ${
                            missionLength === cnt
                              ? 'border-[#141E28] bg-[#141E28] text-white'
                              : 'border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#94A3B8]'
                          }`}
                        >
                          {cnt}
                        </button>
                      ))}
                    </div>

                    {isBrandNewStudent && (
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[#526277]">
                          {language === 'en' ? 'Start:' : '難度：'}
                        </span>
                        {([1, 2, 3] as const).map((tierChoice) => (
                          <button
                            key={tierChoice}
                            id={`starter-tier-${tierChoice}`}
                            type="button"
                            onClick={() => setStarterTier(tierChoice)}
                            className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                              starterTier === tierChoice
                                ? 'border-[#0F766E] bg-[#ECFDF5] text-[#0F766E]'
                                : 'border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#94A3B8]'
                            }`}
                          >
                            {tierChoice === 1
                              ? language === 'en'
                                ? 'T1 Warm-up'
                                : 'T1 熱身'
                              : tierChoice === 2
                                ? language === 'en'
                                  ? 'T2 Standard'
                                  : 'T2 標準'
                                : language === 'en'
                                  ? 'T3 Stretch'
                                  : 'T3 挑戰'}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Single Prominent Primary CTA */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    id="primary-start-mission-btn"
                    type="button"
                    onClick={handleStartRecommended}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#115E59] transition-colors cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>
                      {language === 'en'
                        ? `Start a Short Mission (${missionLength} Qs)`
                        : `開始小任務（${missionLength} 題）`}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  {mistakeLogs.length > 0 && (
                    <button
                      type="button"
                      onClick={navigateToMistakeClinic}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-2.5 text-xs font-bold text-[#BE123C] hover:bg-[#FFE4E6] cursor-pointer"
                    >
                      <Stethoscope className="h-4 w-4" />
                      <span>
                        {language === 'en'
                          ? `Review Mistakes (${mistakeLogs.length})`
                          : `錯題診所（${mistakeLogs.length}）`}
                      </span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Right: Compact Progress Area + Studio Mini-Preview */}
          <div className="space-y-3 lg:col-span-5">
            <button
              id="hero-open-studio-btn"
              type="button"
              onClick={navigateToStudio}
              className="group block w-full overflow-hidden rounded-2xl border border-[#E2DFD6] bg-[#FAF9F6] p-2.5 text-left transition-colors hover:border-[#0F766E] cursor-pointer"
            >
              <StudioArtwork equipped={equippedStudio} compact />
              <div className="mt-2 flex items-center justify-between px-1 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#141E28] group-hover:text-[#0F766E]">
                  <Palette className="h-3.5 w-3.5 text-[#0F766E]" />
                  <span>
                    {language === 'en'
                      ? `Open My Studio & Shop (${studioCoins} Coins)`
                      : `進入我的研習室商店（${studioCoins} 金幣）`}
                  </span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#526277] group-hover:text-[#0F766E]" />
              </div>
            </button>

            {/* Clearly Separated: Practice XP vs Mathematical Skill Evidence */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] p-3">
                <div className="text-[11px] font-semibold text-[#526277]">
                  {language === 'en' ? 'Practice Activity' : '練習經驗值'}
                </div>
                <div className="mt-0.5 flex items-center gap-1 font-mono-math text-sm font-extrabold text-[#0F766E]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    Lv.{levelInfo.level} · {xp} XP
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] p-3">
                <div className="text-[11px] font-semibold text-[#526277]">
                  {language === 'en' ? 'Skill Evidence' : '數學實證'}
                </div>
                <div className="mt-0.5 flex items-center gap-1 font-mono-math text-sm font-extrabold text-[#141E28]">
                  <Award className="h-3.5 w-3.5 text-[#0F766E]" />
                  <span>
                    {metrics.masteredNodesCount}/{SYLLABUS_NODES.length}{' '}
                    <span className="font-sans text-[11px] font-semibold text-[#526277]">
                      · {metrics.totalIndependentCorrect}{' '}
                      {language === 'en' ? 'indep.' : '獨立'}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {latestAchievement && (
              <div className="flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60 px-3 py-2 text-xs text-[#065F46]">
                <Award className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                <span className="truncate font-semibold">
                  {language === 'en' ? 'Recent milestone: ' : '最新里程碑：'}
                  {latestAchievement.title[language]}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Daily Habit & Reward Deck: Daily DSE Blitz + 7-Day Stamp Track + 3 Claimable Quests */}
      <section
        id="daily-habit-deck"
        aria-label="Daily challenge and quests"
        className="mb-6 grid gap-4 lg:grid-cols-12"
      >
        {/* Left: Today's Daily DSE Blitz + 7-Day Stamp Card */}
        <div
          id="daily-blitz-card"
          className="paper-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-6"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] px-2.5 py-1 text-xs font-extrabold text-[#B45309]">
                <Zap className="h-3.5 w-3.5 fill-current" />
                <span>
                  {language === 'en'
                    ? `Daily DSE Blitz · ${todayKey}`
                    : `每日 DSE 挑戰・${todayKey}`}
                </span>
              </div>
              <span
                id="streak-shield-pill"
                className="inline-flex items-center gap-1 rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8]"
                title={
                  language === 'en'
                    ? 'Automatically protects your streak if you miss 1 busy school day'
                    : '忙碌漏溫一天時自動保住連續學習紀錄'
                }
              >
                <Shield className="h-3 w-3" />
                <span>
                  {streakShields}{' '}
                  {language === 'en' ? 'Shield' : '保護盾'}
                </span>
              </span>
            </div>

            <h2 className="mt-2.5 text-base font-extrabold text-[#141E28]">
              {language === 'en'
                ? '3-Question Mixed Warm-Up (2× Studio Coins)'
                : '3 題跨課題熱身（雙倍研習金幣）'}
            </h2>
            <p className="mt-1 text-xs text-[#3E4C5E]">
              {language === 'en' ? 'Today’s mix: ' : '今日精選課題：'}
              <span className="font-semibold text-[#141E28]">
                {dailyPlan.nodeIds
                  .map((id) => SYLLABUS_NODE_MAP[id].shortTitle[language])
                  .join(' · ')}
              </span>
            </p>

            {/* 7-Day Check-In Stamp Trail */}
            <div className="mt-3.5 rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] p-3">
              <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[#3E4C5E]">
                <span>
                  {language === 'en' ? '7-Day Check-In Stamps' : '7 日打卡印章獎勵'}
                </span>
                <span className="font-mono-math text-[#B45309]">
                  {weeklyStamps}/7
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                  const stamped = day <= weeklyStamps;
                  const isChest = day === 3 || day === 7;
                  return (
                    <div
                      key={day}
                      className={`flex flex-col items-center justify-center rounded-lg border py-1.5 text-center ${
                        stamped
                          ? 'border-[#0F766E] bg-[#ECFDF5] text-[#0F766E]'
                          : isChest
                            ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
                            : 'border-[#E2DFD6] bg-white text-[#526277]'
                      }`}
                    >
                      <span className="font-mono-math text-[10px] font-bold">
                        D{day}
                      </span>
                      <span className="mt-0.5 text-[10px] font-extrabold">
                        {stamped ? (
                          <Check className="mx-auto h-3.5 w-3.5" />
                        ) : day === 7 ? (
                          '+80'
                        ) : day === 3 ? (
                          '+40'
                        ) : (
                          '•'
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            id="start-daily-blitz-btn"
            type="button"
            onClick={() => startDailyChallenge(todayKey)}
            className={`mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition-colors cursor-pointer ${
              todayDaily.dailyChallengeCompleted
                ? 'border border-[#A7F3D0] bg-[#ECFDF5] text-[#0F766E] hover:bg-[#D1FAE5]'
                : 'bg-[#B45309] text-white hover:bg-[#92400E]'
            }`}
          >
            {todayDaily.dailyChallengeCompleted ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {language === 'en'
                    ? "Today's Blitz Cleared — Play Bonus Set"
                    : '已完成今日挑戰——再玩額外回合'}
                </span>
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 fill-current" />
                <span>
                  {language === 'en'
                    ? "Play Today's Daily Blitz (+30 Coins)"
                    : '挑戰今日每日一戰（+30 金幣）'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

        {/* Right: 3 Claimable Daily Quests */}
        <div
          id="daily-quests-card"
          className="paper-card rounded-2xl p-5 lg:col-span-6"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#141E28]">
              <Gift className="h-4 w-4 text-[#B45309]" />
              <span>
                {language === 'en' ? "Today's Daily Quests" : '今日懸賞任務'}
              </span>
            </h2>
            <span className="font-mono-math text-[11px] font-semibold text-[#526277]">
              {todayDaily.claimedQuestIds.length}/{DAILY_QUESTS.length}{' '}
              {language === 'en' ? 'claimed' : '已領取'}
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            {DAILY_QUESTS.map((quest) => {
              const current = quest.getCurrent(todayDaily);
              const isDone = current >= quest.target;
              const isClaimed = todayDaily.claimedQuestIds.includes(quest.id);
              const pct = Math.min(100, Math.round((current / quest.target) * 100));

              return (
                <div
                  key={quest.id}
                  id={`daily-quest-${quest.id}`}
                  className={`rounded-xl border p-3 transition-colors ${
                    isClaimed
                      ? 'border-[#A7F3D0] bg-[#ECFDF5]/40'
                      : isDone
                        ? 'border-[#FDE68A] bg-[#FFFBEB]'
                        : 'border-[#E2DFD6] bg-[#FAF9F6]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#141E28]">
                        {quest.title[language]}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#526277]">
                        {quest.description[language]}
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isClaimed ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#ECFDF5] px-2.5 py-1.5 text-[11px] font-bold text-[#0F766E]">
                          <Check className="h-3.5 w-3.5" />
                          <span>{language === 'en' ? 'Claimed' : '已領取'}</span>
                        </span>
                      ) : isDone ? (
                        <button
                          id={`claim-quest-btn-${quest.id}`}
                          type="button"
                          onClick={() => {
                            const res = claimDailyQuest(quest.id);
                            if (res.claimed) playSubtleChime('quest_claim', soundEnabled);
                          }}
                          className="min-h-[40px] rounded-xl bg-[#B45309] px-3 py-1.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#92400E] cursor-pointer"
                        >
                          {language === 'en'
                            ? `Claim +${quest.rewardCoins}`
                            : `領取 +${quest.rewardCoins}`}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#FDE68A] bg-white px-2 py-1 font-mono-math text-[11px] font-bold text-[#B45309]">
                          <Coins className="h-3 w-3" />+{quest.rewardCoins}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E2DFD6]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isClaimed || isDone ? 'bg-[#0F766E]' : 'bg-[#B45309]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-math text-[10px] font-bold text-[#526277]">
                      {current}/{quest.target}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2B. Spot the Trap (捉錯處) 1-Tap Mobile Mini-Game Launch Card */}
      <section
        id="spot-trap-launch-card"
        className="paper-card mb-6 flex flex-col justify-between gap-4 rounded-2xl border-[#FECDD3] bg-gradient-to-r from-white to-[#FFF1F2]/55 p-4 sm:flex-row sm:items-center sm:p-5"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#BE123C] text-white shadow-xs">
            <SearchCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FFF1F2] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#BE123C]">
                {language === 'en' ? '1-Tap Mobile Mini-Game' : '單按手機小遊戲'}
              </span>
              {spotTrapsCaught > 0 && (
                <span className="font-mono-math text-[11px] font-bold text-[#0F766E]">
                  {spotTrapsCaught} {language === 'en' ? 'traps caught' : '個陷阱已識破'}
                </span>
              )}
            </div>
            <h2 className="mt-1 text-base font-extrabold text-[#141E28]">
              {language === 'en'
                ? 'Spot the Trap — Catch Classic HKDSE Paper 2 Mistakes'
                : '「捉錯處」挑戰——一按揪出 HKDSE 卷二經典失分陷阱'}
            </h2>
            <p className="mt-0.5 text-xs text-[#3E4C5E]">
              {language === 'en'
                ? 'Tap the faulty line in a 3-step student solution (5 rounds · +50 Coins potential · advances Wanted Bounties).'
                : '從 3 至 4 步學生解題中點按出錯的一行（5 回合・可賺金幣並推進錯題懸賞）。'}
            </p>
          </div>
        </div>

        <button
          id="open-spot-trap-btn"
          type="button"
          onClick={navigateToSpotTrap}
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#BE123C] px-5 py-2.5 text-sm font-extrabold text-white shadow-xs hover:bg-[#9F1239] transition-colors cursor-pointer"
        >
          <SearchCheck className="h-4 w-4" />
          <span>{language === 'en' ? 'Play Spot the Trap' : '玩「捉錯處」'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* 3. Topic Selection Heading + Collapsible Syllabus Guardrail */}
      <section className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-[#141E28]">
            {language === 'en' ? 'Choose a Foundation Topic' : '自選 HKDSE 基礎課題'}
          </h2>
          <p className="text-xs text-[#526277]">
            {language === 'en'
              ? 'Jump straight into a short mission on any topic, or challenge the Tier-5 Topic Boss once you reach Tier 5.'
              : '可直接進入任何課題的小任務；升至第 5 層即可挑戰課題守關 Boss！'}
          </p>
        </div>

        <button
          id="toggle-guardrail-details"
          type="button"
          onClick={() => setShowGuardrailDetails((v) => !v)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E2DFD6] bg-white px-3 py-2 text-xs font-semibold text-[#3E4C5E] hover:border-[#0F766E] hover:text-[#0F766E] cursor-pointer"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
          <span>{dict.syllabusGuardrailTitle}</span>
          {showGuardrailDetails ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </section>

      {showGuardrailDetails && (
        <section className="mb-5 rounded-2xl border border-[#E2DFD6] bg-white p-4">
          <p className="text-xs text-[#3E4C5E]">{dict.syllabusGuardrailBody}</p>
          <div className="mt-3 grid gap-2 border-t border-[#EFEDE6] pt-3 sm:grid-cols-2">
            {SYLLABUS_NODES.map((node) => (
              <div key={node.id} className="rounded-xl bg-[#F6F5F0] p-2.5 text-xs">
                <div className="font-bold text-[#141E28]">
                  {node.order}. {node.title[language]}
                </div>
                <div className="mt-1 text-[#526277]">
                  <span className="font-semibold text-[#BE123C]">
                    {language === 'en' ? 'Excluded (NF): ' : '已排除（非基礎）：'}
                  </span>
                  {node.excludedNonFoundation.map((item) => item[language]).join('; ')}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Interactive 8-Node Topic Grid */}
      <section aria-label="Skill Tree Nodes">
        <div className="grid gap-4 md:grid-cols-2">
          {SYLLABUS_NODES.map((node) => {
            const progress = nodes[node.id];
            const Icon = NODE_ICONS[node.id];
            const evidence = getSkillEvidenceLabel(progress);
            const nodeMistakeHits = mistakeLogs.filter((m) => m.nodeId === node.id).length;
            const boss = TOPIC_BOSS_MAP[node.id];
            const isBossUnlocked = progress.currentTier >= 5 || progress.mastered;
            const isBossCleared = defeatedBossNodes.includes(node.id);

            return (
              <article
                key={node.id}
                id={`skill-node-card-${node.id}`}
                className="paper-card paper-card-hover flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  {/* Card Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                        style={{ backgroundColor: progress.mastered ? '#0F766E' : node.accentColor }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#526277]">
                          <span>
                            {language === 'en' ? `Node 0${node.order}` : `課題 0${node.order}`}
                          </span>
                          <span>·</span>
                          <span className="font-mono-math">{node.codePrefix}</span>
                        </div>
                        <h3 className="text-base font-bold leading-snug text-[#141E28]">
                          {node.title[language]}
                        </h3>
                      </div>
                    </div>

                    {progress.mastered ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#0F766E]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{dict.statusMastered}</span>
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#EFF6FF] px-2.5 py-1 font-mono-math text-xs font-bold text-[#1D4ED8]">
                        T{progress.currentTier}/5
                      </span>
                    )}
                  </div>

                  {/* Subtitle */}
                  <p className="mt-2.5 text-xs leading-relaxed text-[#3E4C5E]">
                    <MathText text={node.subtitle[language]} />
                  </p>

                  {/* Compact Tier Bar + Transparent Skill Evidence */}
                  <div className="mt-3.5 rounded-xl bg-[#FAF9F6] p-3">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-[#141E28]">
                        {evidence.status[language]}
                      </span>
                      <span className="text-[#526277]">{evidence.detail[language]}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-5 gap-1.5" aria-label="Tier progress">
                      {TIERS.map((tierNum) => {
                        const isReached = tierNum <= progress.currentTier && (progress.totalAttempts > 0 || progress.diagnosticCompleted);
                        const isCurrent = tierNum === progress.currentTier && (progress.totalAttempts > 0 || progress.diagnosticCompleted);
                        return (
                          <div
                            key={tierNum}
                            className={`h-1.5 rounded-full ${
                              progress.mastered
                                ? 'bg-[#0F766E]'
                                : isCurrent
                                  ? 'bg-[#B45309]'
                                  : isReached
                                    ? 'bg-[#0F766E]/75'
                                    : 'bg-[#E2DFD6]'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#526277]">
                        <Swords className="h-3 w-3 text-[#7C3AED]" />
                        <span>
                          {language === 'en' ? `T5 Boss: ${boss.name.en}` : `第 5 層守關：${boss.name.zh}`}
                        </span>
                      </span>
                      {isBossCleared && (
                        <span className="rounded-full bg-[#F5F3FF] px-2 py-0.5 text-[10px] font-bold text-[#7C3AED]">
                          {language === 'en' ? 'Cleared ✓' : '已破關 ✓'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions Footer (44px+ touch targets) */}
                <div className="mt-4 space-y-2">
                  {isBossUnlocked && (
                    <button
                      id={`start-boss-${node.id}`}
                      type="button"
                      onClick={() => startBossBattle(node.id, questionStyle)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#6D28D9] transition-colors cursor-pointer"
                    >
                      <Swords className="h-4 w-4" />
                      <span>
                        {isBossCleared
                          ? language === 'en'
                            ? `Rematch Boss: ${boss.name.en}`
                            : `再次挑戰：${boss.name.zh}`
                          : language === 'en'
                            ? `Fight Tier-5 Boss (+${BOSS_RULES.VICTORY_COINS} Coins)`
                            : `挑戰第 5 層守關 Boss（+${BOSS_RULES.VICTORY_COINS} 金幣）`}
                      </span>
                    </button>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      id={`continue-practice-${node.id}`}
                      type="button"
                      onClick={() =>
                        startMission({
                          nodeId: node.id,
                          targetCount: missionLength,
                          mode: 'practice',
                          questionStyle,
                        })
                      }
                      className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#141E28] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
                    >
                      <span>
                        {language === 'en'
                          ? `Start ${missionLength}-Q Mission`
                          : `開始 ${missionLength} 題任務`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      id={`start-diagnostic-${node.id}`}
                      type="button"
                      onClick={() => openDiagnostic(node.id)}
                      title={progress.diagnosticCompleted ? dict.retakeDiagnostic : dict.startDiagnostic}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-xs font-semibold text-[#3E4C5E] hover:border-[#141E28] hover:text-[#141E28] transition-colors cursor-pointer"
                    >
                      {progress.diagnosticCompleted ? (
                        <RotateCcw className="h-3.5 w-3.5" />
                      ) : (
                        <Compass className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {progress.diagnosticCompleted
                          ? dict.retakeDiagnostic
                          : language === 'en'
                            ? 'Diagnostic'
                            : '定位診斷'}
                      </span>
                    </button>
                  </div>
                </div>

                {nodeMistakeHits > 0 && (
                  <button
                    type="button"
                    onClick={navigateToMistakeClinic}
                    className="mt-2.5 flex min-h-[38px] items-center justify-between rounded-lg bg-[#FFF1F2] px-3 py-1.5 text-[11px] font-semibold text-[#BE123C] hover:bg-[#FFE4E6] transition-colors cursor-pointer"
                  >
                    <span>
                      {language === 'en'
                        ? `${nodeMistakeHits} logged error pattern(s) — Open Wanted Bounties`
                        : `錯題診所已記錄 ${nodeMistakeHits} 次錯誤——查看錯題懸賞`}
                    </span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
