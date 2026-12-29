import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Copy,
  Flame,
  Gift,
  Home,
  Palette,
  RefreshCw,
  Share2,
  Sparkles,
  Swords,
  Target,
  Zap,
} from 'lucide-react';
import type { MissionSession } from '../types';
import { SYLLABUS_NODE_MAP } from '../data/syllabus';
import { MISTAKE_MAP } from '../data/mistakeTaxonomy';
import { ACHIEVEMENT_MAP, XP_RULES } from '../data/progression';
import { DAILY_QUESTS, DEFAULT_DAILY_STREAK, ensureTodayProgress } from '../data/dailyRewards';
import { BOSS_RULES, formatMissionShareCard, TOPIC_BOSS_MAP } from '../data/gamification';
import { STUDIO_ITEM_MAP } from '../data/studioCatalog';
import { useLearningStore } from '../store/useLearningStore';
import { playSubtleChime } from '../utils/sound';
import { MathExpression, MathText } from './MathText';

interface MissionSummaryProps {
  mission: MissionSession;
}

export const MissionSummary: React.FC<MissionSummaryProps> = ({ mission }) => {
  const language = useLearningStore((s) => s.language);
  const nodeProgress = useLearningStore((s) => s.nodes[mission.nodeId]);
  const dailyStreak = useLearningStore((s) => s.dailyStreak);
  const dailyProgress = useLearningStore((s) => s.dailyProgress);
  const equippedTitle = useLearningStore((s) => s.equippedTitle ?? 'foundation_explorer');
  const soundEnabled = useLearningStore((s) => s.preferences?.soundEnabled ?? false);
  const startMission = useLearningStore((s) => s.startMission);
  const startBossBattle = useLearningStore((s) => s.startBossBattle);
  const startDailyChallenge = useLearningStore((s) => s.startDailyChallenge);
  const claimDailyQuest = useLearningStore((s) => s.claimDailyQuest);
  const abandonActiveMission = useLearningStore((s) => s.abandonActiveMission);
  const navigateToStudio = useLearningStore((s) => s.navigateToStudio);

  const [showReview, setShowReview] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const node = SYLLABUS_NODE_MAP[mission.nodeId];
  const boss = TOPIC_BOSS_MAP[mission.nodeId];
  const isBoss = mission.mode === 'boss_battle';
  const total = mission.items.length;
  const independentCount = mission.items.filter((it) => it.firstAttemptCorrect).length;
  const supportedCount = mission.items.filter(
    (it) => it.status === 'correct' && !it.firstAttemptCorrect
  ).length;
  const reviewedCount = mission.items.filter((it) => it.status === 'reviewed').length;
  const recoveredCount = mission.items.filter((it) => it.recoveredAfterSupport).length;
  const itemXp = mission.items.reduce((sum, it) => sum + it.xpAwarded, 0);
  const bonusXp = mission.completionBonusAwarded
    ? mission.bossDefeated
      ? BOSS_RULES.VICTORY_XP
      : XP_RULES.MISSION_COMPLETE
    : 0;
  const totalMissionXp = itemXp + bonusXp;
  const totalMissionCoins = mission.coinsEarned ?? 0;
  const maxCombo = mission.maxCombo ?? 0;

  const todayDaily = ensureTodayProgress(dailyProgress);
  const readyToClaimQuests = DAILY_QUESTS.filter(
    (q) => !todayDaily.claimedQuestIds.includes(q.id) && q.getCurrent(todayDaily) >= q.target
  );

  const shareCardText = formatMissionShareCard({
    mission,
    dailyStreak: dailyStreak ?? DEFAULT_DAILY_STREAK,
    equippedTitle,
    language,
  });

  const handleCopyShareCard = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareCardText);
      }
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2400);
    } catch {
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2400);
    }
  };

  // Determine ONE specific, factual next step from actual recorded mission evidence
  const firstMissedCode = mission.items.find((it) => it.detectedMistakeCode)?.detectedMistakeCode ?? null;
  const nextStepText = (() => {
    if (isBoss && !mission.bossDefeated) {
      return {
        en: `Next step: ${boss.name.en} survived with ${mission.bossHp ?? 0} HP — review the steps below and rematch for ≥4/5 clean hits!`,
        zh: `下一步建議：${boss.name.zh}尚餘 ${mission.bossHp ?? 0} HP——檢視下方步驟後再次挑戰，取得 4/5 獨立答對即可破關！`,
      };
    }
    if (firstMissedCode && MISTAKE_MAP[firstMissedCode]) {
      const def = MISTAKE_MAP[firstMissedCode];
      return {
        en: `Next step: watch for ${def.code} (${def.enLabel}) on your next mission.`,
        zh: `下一步建議：下次練習時重點檢查 ${def.code}（${def.zhLabel}）。`,
      };
    }
    if (nodeProgress.currentTier === 5 && !nodeProgress.mastered) {
      const rem = Math.max(0, 5 - nodeProgress.tier5Attempts);
      return {
        en:
          rem > 0
            ? `Next step: answer ${rem} more Tier 5 question(s) at ≥80% accuracy to document mastery.`
            : `Next step: raise Tier 5 accuracy to ≥80% (${nodeProgress.tier5Correct}/${nodeProgress.tier5Attempts} recorded so far).`,
        zh:
          rem > 0
            ? `下一步建議：再完成 ${rem} 題第 5 層題目並保持 ≥80% 準確率以達成精通。`
            : `下一步建議：將第 5 層準確率提升至 ≥80%（目前 ${nodeProgress.tier5Correct}/${nodeProgress.tier5Attempts}）。`,
      };
    }
    return {
      en: `Next step: try a Tier ${nodeProgress.currentTier} mission in ${node.shortTitle.en} or explore another Foundation pillar.`,
      zh: `下一步建議：繼續「${node.shortTitle.zh}」第 ${nodeProgress.currentTier} 層小任務，或探索其他基礎課題。`,
    };
  })();

  const handleAnotherMission = () => {
    if (mission.mode === 'boss_battle') {
      startBossBattle(mission.nodeId, mission.questionStyle);
      return;
    }
    if (mission.mode === 'daily_challenge') {
      startDailyChallenge();
      return;
    }
    startMission({
      nodeId: mission.nodeId,
      mode: mission.mode,
      remediationCode: mission.remediationCode,
      targetCount: mission.targetCount as 3 | 5 | 8,
      questionStyle: mission.questionStyle,
    });
  };

  return (
    <div
      id="mission-summary-screen"
      className="mx-auto max-w-2xl px-4 pb-safe-nav pt-6 sm:px-6 sm:pb-14 sm:pt-8"
    >
      <div className="paper-card animate-fade-slide rounded-2xl p-6 sm:p-7">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2DFD6] pb-5">
          <div>
            <div
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                isBoss
                  ? mission.bossDefeated
                    ? 'bg-[#F5F3FF] text-[#7C3AED]'
                    : 'bg-[#FFF1F2] text-[#BE123C]'
                  : mission.mode === 'daily_challenge'
                    ? 'bg-[#FFFBEB] text-[#B45309]'
                    : 'bg-[#ECFDF5] text-[#0F766E]'
              }`}
            >
              {isBoss ? (
                <Swords className="h-3.5 w-3.5" />
              ) : mission.mode === 'daily_challenge' ? (
                <Zap className="h-3.5 w-3.5 fill-current" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              <span>
                {isBoss
                  ? mission.bossDefeated
                    ? language === 'en'
                      ? 'Tier-5 Boss Defeated!'
                      : '成功擊敗第 5 層守關者！'
                    : language === 'en'
                      ? 'Boss Encounter Complete'
                      : '守關戰完結'
                  : mission.mode === 'daily_challenge'
                    ? language === 'en'
                      ? 'Daily DSE Blitz Complete'
                      : '每日 DSE 挑戰完成'
                    : language === 'en'
                      ? 'Short Mission Complete'
                      : '小任務完成'}
              </span>
            </div>
            <h1 className="mt-2 text-xl font-extrabold tracking-tight text-[#141E28] sm:text-2xl">
              {isBoss
                ? `${boss.name[language]} · ${node.shortTitle[language]}`
                : mission.mode === 'daily_challenge'
                  ? language === 'en'
                    ? `Daily Mixed Blitz (${mission.dailyDateKey ?? ''})`
                    : `每日混合挑戰（${mission.dailyDateKey ?? ''}）`
                  : node.title[language]}
            </h1>
            <p className="mt-1 text-xs text-[#526277]">
              {isBoss
                ? mission.bossDefeated
                  ? language === 'en'
                    ? `Boss HP dropped to 0% · Topic Mastered!`
                    : `守關者血量歸零・課題正式達成精通！`
                  : language === 'en'
                    ? `Boss HP remaining: ${mission.bossHp ?? 0}% (Need 4/5 clean Tier-5 hits to clear)`
                    : `守關者尚餘血量：${mission.bossHp ?? 0}%（需 4/5 題獨立答對破關）`
                : mission.mode === 'daily_challenge'
                  ? language === 'en'
                    ? `3 rotating Foundation topics · MC + Drag & Drop`
                    : `3 個跨課題基礎訓練・MC + 拖放拼題`
                  : mission.mode === 'review'
                    ? language === 'en'
                      ? `Mistake Review Mission · ${total} questions completed`
                      : `錯題重溫任務・已完成 ${total} 題`
                    : language === 'en'
                      ? `Mobile Practice Mission · ${total} questions completed`
                      : `流動互動任務・已完成 ${total} 題`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/70 px-3 py-2 text-right">
              <div className="text-[10px] font-semibold text-[#0F766E]">
                {language === 'en' ? 'Practice XP' : '練習經驗值'}
              </div>
              <div
                id="mission-summary-xp"
                className="mt-0.5 flex items-center justify-end gap-1 font-mono-math text-sm font-extrabold text-[#141E28]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" />
                <span>+{totalMissionXp} XP</span>
              </div>
            </div>

            {totalMissionCoins > 0 && (
              <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-right">
                <div className="text-[10px] font-semibold text-[#B45309]">
                  {language === 'en' ? 'Studio Coins' : '研習金幣'}
                </div>
                <div
                  id="mission-summary-coins"
                  className="mt-0.5 flex items-center justify-end gap-1 font-mono-math text-sm font-extrabold text-[#92400E]"
                >
                  <Coins className="h-3.5 w-3.5 text-[#B45309]" />
                  <span>+{totalMissionCoins}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Daily Streak & Combo Momentum Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FED7AA] bg-[#FFF7ED]/70 px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#9A3412]">
            <Flame className="h-4 w-4 fill-current text-[#EA580C]" />
            <span>
              {language === 'en'
                ? `Daily Streak: ${dailyStreak?.currentStreak ?? 1} day(s) · Stamp ${dailyStreak?.weeklyStamps ?? 1}/7`
                : `連續學習：第 ${dailyStreak?.currentStreak ?? 1} 日・本週印章 ${dailyStreak?.weeklyStamps ?? 1}/7`}
            </span>
          </div>
          {maxCombo >= 2 && (
            <span className="rounded-full bg-white px-2.5 py-0.5 font-mono-math text-[11px] font-extrabold text-[#C2410C] border border-[#FDBA74]">
              {language === 'en' ? `Best Combo ${maxCombo}×` : `最高連擊 ${maxCombo}×`}
            </span>
          )}
        </div>

        {/* Wordle-Style Spoiler-Free Share Card (1-Tap Copy for WhatsApp / Discord) */}
        <div
          id="mission-share-card-box"
          className="mt-4 rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] p-3.5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#141E28]">
              <Share2 className="h-3.5 w-3.5 text-[#0F766E]" />
              <span>
                {language === 'en'
                  ? 'Shareable Result Card (Spoiler-Free)'
                  : '無劇透戰績卡（適合 WhatsApp / Discord 分享）'}
              </span>
            </span>
            <button
              id="copy-share-card-btn"
              type="button"
              onClick={handleCopyShareCard}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                copiedShare
                  ? 'bg-[#0F766E] text-white'
                  : 'border border-[#CBD5E1] bg-white text-[#141E28] hover:border-[#0F766E] hover:text-[#0F766E]'
              }`}
            >
              {copiedShare ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>
                {copiedShare
                  ? language === 'en'
                    ? 'Copied!'
                    : '已複製！'
                  : language === 'en'
                    ? 'Copy Result Card'
                    : '複製戰績卡'}
              </span>
            </button>
          </div>
          <pre
            id="mission-share-card-preview"
            className="mt-2.5 overflow-x-auto whitespace-pre-wrap rounded-lg border border-[#E2DFD6] bg-white p-3 font-mono-math text-[11px] leading-relaxed text-[#141E28]"
          >
            {shareCardText}
          </pre>
        </div>

        {/* Recorded Evidence Grid (Clearly Separating Independent vs Supported) */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] p-3 text-center">
            <div
              id="summary-independent-count"
              className="font-mono-math text-xl font-extrabold text-[#0F766E]"
            >
              {independentCount}/{total}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-[#3E4C5E]">
              {language === 'en' ? 'Solved Independently' : '獨立一次答對'}
            </div>
          </div>
          <div className="rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] p-3 text-center">
            <div
              id="summary-supported-count"
              className="font-mono-math text-xl font-extrabold text-[#1D4ED8]"
            >
              {supportedCount}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-[#3E4C5E]">
              {language === 'en' ? 'Solved With Support' : '輔助／重試後答對'}
            </div>
          </div>
          <div className="rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] p-3 text-center">
            <div className="font-mono-math text-xl font-extrabold text-[#141E28]">
              T{nodeProgress.currentTier}
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-[#3E4C5E]">
              {language === 'en' ? 'Current Tier' : '目前層級'}
            </div>
          </div>
        </div>

        {/* Factual Evidence Takeaways */}
        <div className="mt-4 space-y-2 text-sm text-[#141E28]">
          <p className="rounded-xl bg-[#F6F5F0] px-4 py-3 leading-relaxed">
            {language === 'en'
              ? `You solved ${independentCount} of ${total} question(s) independently on your first attempt`
              : `你在是次任務中獨立一次答對 ${independentCount} / ${total} 題`}
            {supportedCount > 0
              ? language === 'en'
                ? `, and completed ${supportedCount} more with hints or a retry.`
                : `，並在提示或重試協助下完成另外 ${supportedCount} 題。`
              : reviewedCount > 0
                ? language === 'en'
                  ? `, and reviewed worked steps for ${reviewedCount} item(s).`
                  : `，並檢視了 ${reviewedCount} 題的詳細步驟。`
                : language === 'en'
                  ? '.'
                  : '。'}
          </p>

          {recoveredCount > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-xs font-semibold text-[#065F46]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
              <span>
                {language === 'en'
                  ? `Recovery recorded: you solved ${recoveredCount} fresh related question(s) independently after practising with support.`
                  : `獨立修正實證：你在輔助練習後，成功獨立答對 ${recoveredCount} 題相關新題。`}
              </span>
            </div>
          )}

          {/* Specific Next Step */}
          <div className="flex items-start gap-2 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF]/65 px-4 py-3 text-xs text-[#1E3A8A]">
            <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
            <span>{nextStepText[language]}</span>
          </div>
        </div>

        {/* Instant Claimable Daily Quest Chests */}
        {readyToClaimQuests.length > 0 && (
          <div
            id="summary-claim-quests-card"
            className="mt-4 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs"
          >
            <div className="flex items-center gap-1.5 font-extrabold text-[#92400E]">
              <Gift className="h-4 w-4 text-[#B45309]" />
              <span>
                {language === 'en'
                  ? 'Daily Quest Reward Ready to Claim!'
                  : '有每日任務懸賞可以領取！'}
              </span>
            </div>
            <div className="mt-2.5 space-y-2">
              {readyToClaimQuests.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 border border-[#FDE68A]"
                >
                  <div>
                    <div className="font-bold text-[#141E28]">{q.title[language]}</div>
                    <div className="font-mono-math text-[11px] font-semibold text-[#B45309]">
                      +{q.rewardCoins} {language === 'en' ? 'Coins' : '金幣'} · +{q.rewardXp} XP
                    </div>
                  </div>
                  <button
                    id={`summary-claim-quest-${q.id}`}
                    type="button"
                    onClick={() => {
                      const res = claimDailyQuest(q.id);
                      if (res.claimed) playSubtleChime('quest_claim', soundEnabled);
                    }}
                    className="min-h-[40px] rounded-xl bg-[#B45309] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#92400E] cursor-pointer"
                  >
                    {language === 'en' ? 'Claim Chest' : '立即領獎'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Newly Unlocked Studio Items or Achievements (Only if genuinely earned) */}
        {(mission.newlyUnlockedStudioItems.length > 0 ||
          mission.newlyUnlockedAchievements.length > 0) && (
          <div
            id="mission-unlocks-card"
            className="mt-4 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs"
          >
            <div className="flex items-center gap-1.5 font-extrabold text-[#92400E]">
              <Award className="h-4 w-4 text-[#B45309]" />
              <span>
                {language === 'en' ? 'New Studio Milestone Unlocked' : '解鎖新研習室里程碑'}
              </span>
            </div>
            <ul className="mt-2 space-y-1.5 text-[#141E28]">
              {mission.newlyUnlockedAchievements.map((achId) => {
                const def = ACHIEVEMENT_MAP[achId];
                if (!def) return null;
                return (
                  <li key={achId} className="flex items-center gap-2">
                    <span className="rounded bg-white px-1.5 py-0.5 font-bold text-[#0F766E] border border-[#A7F3D0]">
                      {language === 'en' ? 'Milestone' : '成就'}
                    </span>
                    <span className="font-semibold">{def.title[language]}</span>
                  </li>
                );
              })}
              {mission.newlyUnlockedStudioItems.map((itemId) => {
                const item = STUDIO_ITEM_MAP[itemId];
                if (!item) return null;
                return (
                  <li key={itemId} className="flex items-center gap-2">
                    <span className="rounded bg-white px-1.5 py-0.5 font-bold text-[#B45309] border border-[#FDE68A]">
                      {language === 'en' ? 'Studio Item' : '研習室佈置'}
                    </span>
                    <span className="font-semibold">{item.name[language]}</span>
                  </li>
                );
              })}
            </ul>
            {mission.newlyUnlockedStudioItems.length > 0 && (
              <button
                type="button"
                onClick={navigateToStudio}
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#141E28] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
              >
                <Palette className="h-3.5 w-3.5" />
                <span>{language === 'en' ? 'Equip in My Studio' : '前往我的研習室裝備'}</span>
              </button>
            )}
          </div>
        )}

        {/* Expandable Question Review Accordion */}
        <div className="mt-5 border-t border-[#E2DFD6] pt-4">
          <button
            id="mission-review-toggle"
            type="button"
            onClick={() => setShowReview((v) => !v)}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] px-4 py-2.5 text-xs font-bold text-[#141E28] hover:border-[#94A3B8] cursor-pointer"
          >
            <span>
              {language === 'en'
                ? `Review All ${total} Questions & Steps`
                : `重溫全部 ${total} 題及解題步驟`}
            </span>
            {showReview ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showReview && (
            <div id="mission-review-list" className="mt-3 space-y-2.5">
              {mission.items.map((item, idx) => {
                const correctOpt = item.question.options?.find((o) => o.isCorrect);
                return (
                  <div
                    key={item.itemId}
                    className="rounded-xl border border-[#E2DFD6] bg-white p-3.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-math font-bold text-[#526277]">
                        Q{idx + 1} · T{item.question.tier}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          item.firstAttemptCorrect
                            ? 'bg-[#ECFDF5] text-[#0F766E]'
                            : item.status === 'correct'
                              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                              : 'bg-[#F0EFE9] text-[#475569]'
                        }`}
                      >
                        {item.firstAttemptCorrect
                          ? language === 'en'
                            ? 'Independent (+10 XP)'
                            : '獨立答對 (+10 XP)'
                          : item.status === 'correct'
                            ? language === 'en'
                              ? `With support (+${item.xpAwarded} XP)`
                              : `輔助完成 (+${item.xpAwarded} XP)`
                            : language === 'en'
                              ? 'Reviewed steps'
                              : '已檢視步驟'}
                      </span>
                    </div>
                    <div className="mt-1.5 text-sm text-[#141E28]">
                      <MathText text={item.question.prompt[language]} />
                    </div>
                    <div className="mt-2 rounded-lg bg-[#F6F5F0] px-3 py-2 text-[#0F766E]">
                      <span className="mr-1.5 font-bold text-[#3E4C5E]">
                        {language === 'en' ? 'Answer:' : '正確答案：'}
                      </span>
                      {correctOpt?.label ? (
                        <MathText text={correctOpt.label[language]} />
                      ) : (
                        <MathExpression latex={item.question.canonicalLatex} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Calm Stopping Point & Clear Next Actions */}
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          <button
            id="mission-another-btn"
            type="button"
            onClick={handleAnotherMission}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-bold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>{language === 'en' ? 'Start Another Mission' : '再做一個小任務'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            id="mission-finish-btn"
            type="button"
            onClick={abandonActiveMission}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-bold text-[#141E28] hover:border-[#141E28] hover:bg-[#F6F5F0] transition-colors cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>{language === 'en' ? 'Finish for Now' : '暫時休息'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
