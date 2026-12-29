import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  CheckCircle2,
  Coins,
  Flame,
  RotateCcw,
  Sparkles,
  Stethoscope,
  Swords,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { SYLLABUS_NODE_MAP } from '../data/syllabus';
import { MISTAKE_MAP } from '../data/mistakeTaxonomy';
import { BOSS_RULES, TOPIC_BOSS_MAP } from '../data/gamification';
import { t } from '../data/i18n';
import {
  useLearningStore,
  type PracticeOutcomeTransition,
} from '../store/useLearningStore';
import { gradeDragDropPlacement, gradeMcSelection } from '../engine/grader';
import type { GradeResult, SkillNodeId } from '../types';
import { playSubtleChime } from '../utils/sound';
import { triggerHaptic } from '../utils/haptics';
import { DragDropBuilder } from './DragDropBuilder';
import { MathExpression, MathText } from './MathText';
import { MissionSummary } from './MissionSummary';
import { Paper2ToolkitBar } from './Paper2ToolkitBar';
import { QuestionDiagram } from './QuestionDiagram';
import { SocraticHintPanel } from './SocraticHintPanel';

interface PracticeArenaProps {
  nodeId: SkillNodeId;
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({ nodeId }) => {
  const language = useLearningStore((s) => s.language);
  const activeMission = useLearningStore((s) => s.activeMission);
  const nodes = useLearningStore((s) => s.nodes);
  const soundEnabled = useLearningStore((s) => s.preferences?.soundEnabled ?? false);
  const reducedMotion = useLearningStore((s) => s.preferences?.reducedMotion ?? false);
  const remediationCode = useLearningStore((s) => s.remediationMistakeCode);
  const navigateToSkillTree = useLearningStore((s) => s.navigateToSkillTree);
  const startMission = useLearningStore((s) => s.startMission);
  const markMissionHintUsed = useLearningStore((s) => s.markMissionHintUsed);
  const submitMissionAnswer = useLearningStore((s) => s.submitMissionAnswer);
  const markMissionItemReviewed = useLearningStore((s) => s.markMissionItemReviewed);
  const advanceMissionItem = useLearningStore((s) => s.advanceMissionItem);

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [placedTileIds, setPlacedTileIds] = useState<Record<string, string | null>>({});
  const [eliminatedOptions, setEliminatedOptions] = useState<Record<string, boolean>>({});
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [autoHintLevel, setAutoHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [transition, setTransition] = useState<PracticeOutcomeTransition | null>(null);
  const [recoveredIndependently, setRecoveredIndependently] = useState(false);
  const [submittedSelectionSnapshot, setSubmittedSelectionSnapshot] = useState<string | null>(null);

  // Prevents accidental double-submit or Enter-key submit+skip on the same interaction
  const lastSubmitMsRef = useRef<number>(0);

  const matchesActiveMission = Boolean(
    activeMission &&
      (activeMission.mode === 'daily_challenge' || activeMission.nodeId === nodeId)
  );

  // Ensure an active mission exists for this node (handles direct deep mount safely)
  useEffect(() => {
    if (!matchesActiveMission) {
      startMission({
        nodeId,
        mode: remediationCode ? 'review' : 'practice',
        remediationCode,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId]);

  const currentItem = matchesActiveMission
    ? activeMission?.items[activeMission.currentIndex]
    : undefined;

  const isMissionCompleted = Boolean(matchesActiveMission && activeMission?.completedAt);
  const isResolved =
    currentItem?.status === 'correct' || currentItem?.status === 'reviewed';
  const isDragDropQuestion = currentItem?.question.format === 'drag_drop';

  // Reset local interaction state cleanly when moving to a new mission item
  useEffect(() => {
    if (!currentItem) return;
    setSelectedOption(currentItem.selectedOptionId);
    setPlacedTileIds(currentItem.placedTileIds ?? {});
    setEliminatedOptions({});
    setTransition(null);
    setRecoveredIndependently(currentItem.recoveredAfterSupport);

    if (currentItem.question.format === 'drag_drop') {
      const savedSnap =
        currentItem.status !== 'pending' && currentItem.placedTileIds
          ? JSON.stringify(currentItem.placedTileIds)
          : null;
      setSubmittedSelectionSnapshot(savedSnap);
      if (currentItem.status === 'correct' && currentItem.placedTileIds) {
        setGradeResult(gradeDragDropPlacement(currentItem.question, currentItem.placedTileIds));
        setAutoHintLevel(0);
      } else if (currentItem.status === 'reviewed') {
        setGradeResult(null);
        setAutoHintLevel(3);
      } else {
        setGradeResult(null);
        setAutoHintLevel(currentItem.wrongAttempts > 0 ? 1 : 0);
      }
    } else {
      setSubmittedSelectionSnapshot(
        currentItem.status !== 'pending' ? currentItem.selectedOptionId : null
      );
      if (currentItem.status === 'correct' && currentItem.selectedOptionId) {
        setGradeResult(gradeMcSelection(currentItem.question, currentItem.selectedOptionId));
        setAutoHintLevel(0);
      } else if (currentItem.status === 'reviewed') {
        setGradeResult(null);
        setAutoHintLevel(3);
      } else {
        setGradeResult(null);
        setAutoHintLevel(currentItem.wrongAttempts > 0 ? 1 : 0);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentItem?.itemId]);

  const selectOptionCleanly = (optId: string) => {
    if (isResolved) return;
    setSelectedOption(optId);
    if (eliminatedOptions[optId]) {
      setEliminatedOptions((prev) => ({ ...prev, [optId]: false }));
    }
    if (gradeResult?.status === 'incorrect' && submittedSelectionSnapshot !== optId) {
      setGradeResult(null);
    }
  };

  const handleDragDropChange = (nextPlaced: Record<string, string | null>) => {
    if (isResolved) return;
    setPlacedTileIds(nextPlaced);
    const snap = JSON.stringify(nextPlaced);
    if (gradeResult?.status === 'incorrect' && submittedSelectionSnapshot !== snap) {
      setGradeResult(null);
    }
  };

  const isAllSlotsFilled = Boolean(
    currentItem?.question.dragDrop?.slots.every((s) => Boolean(placedTileIds[s.id]))
  );

  const currentSnapshot = isDragDropQuestion
    ? JSON.stringify(placedTileIds)
    : selectedOption;

  const submitSelection = () => {
    if (!currentItem || isResolved) return;
    const q = currentItem.question;

    if (q.format === 'drag_drop') {
      if (!isAllSlotsFilled) return;
      const snap = JSON.stringify(placedTileIds);
      if (submittedSelectionSnapshot === snap && gradeResult?.status === 'incorrect') {
        return;
      }
      lastSubmitMsRef.current = Date.now();
      setSubmittedSelectionSnapshot(snap);

      const res = gradeDragDropPlacement(q, placedTileIds);
      setGradeResult(res);
      if (res.status === 'invalid_syntax') return;

      const tileMap = new Map((q.dragDrop?.tiles ?? []).map((tile) => [tile.id, tile]));
      const studentAnsText = (q.dragDrop?.slots ?? [])
        .map((s) => {
          const tile = placedTileIds[s.id] ? tileMap.get(placedTileIds[s.id]!) : null;
          return tile ? (tile.label ? tile.label[language] : tile.latex) : '?';
        })
        .join(' | ');

      const outcome = submitMissionAnswer({
        itemId: currentItem.itemId,
        placedTileIds: { ...placedTileIds },
        correct: res.status === 'correct',
        mistakeCode: res.detectedMistakeCode,
        studentAnswer: studentAnsText,
      });

      setTransition(outcome.transition);
      setRecoveredIndependently(outcome.recoveredIndependently);

      if (res.status === 'correct') {
        playSubtleChime(outcome.comboCount >= 3 ? 'combo' : 'correct', soundEnabled);
        triggerHaptic(outcome.bossDamageDealt || outcome.comboCount >= 3 ? 'hit' : 'tap', reducedMotion);
      } else {
        setAutoHintLevel(1);
      }
      return;
    }

    // Standard Paper 2 MC submission
    if (!selectedOption) return;
    if (submittedSelectionSnapshot === selectedOption && gradeResult?.status === 'incorrect') {
      return;
    }

    lastSubmitMsRef.current = Date.now();
    setSubmittedSelectionSnapshot(selectedOption);

    const res = gradeMcSelection(q, selectedOption);
    setGradeResult(res);
    if (res.status === 'invalid_syntax') return;

    const pickedOpt = q.options?.find((o) => o.id === selectedOption);
    const studentAnsText = pickedOpt
      ? pickedOpt.label
        ? pickedOpt.label[language]
        : pickedOpt.latex
      : '';

    const outcome = submitMissionAnswer({
      itemId: currentItem.itemId,
      selectedOptionId: selectedOption,
      correct: res.status === 'correct',
      mistakeCode: res.detectedMistakeCode,
      studentAnswer: studentAnsText,
    });

    setTransition(outcome.transition);
    setRecoveredIndependently(outcome.recoveredIndependently);

    if (res.status === 'correct') {
      playSubtleChime(outcome.comboCount >= 3 ? 'combo' : 'correct', soundEnabled);
      triggerHaptic(outcome.bossDamageDealt || outcome.comboCount >= 3 ? 'hit' : 'tap', reducedMotion);
    } else {
      // Never dump full answer on first miss — calmly open Level-1 Socratic nudge
      setAutoHintLevel(1);
    }
  };

  const handleAdvance = () => {
    if (!activeMission) return;
    const isFinalItem = activeMission.currentIndex + 1 >= activeMission.targetCount;
    advanceMissionItem();
    if (isFinalItem) {
      playSubtleChime('mission_complete', soundEnabled);
      triggerHaptic('victory', reducedMotion);
    }
  };

  // Safe keyboard shortcuts: MUST remain above all early returns (Rules of Hooks)
  useEffect(() => {
    if (!matchesActiveMission || !activeMission || isMissionCompleted || !currentItem) {
      return;
    }
    const q = currentItem.question;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        document.querySelector('[role="dialog"]') !== null
      ) {
        return;
      }

      const key = e.key.toUpperCase();
      if (!isResolved && q.format === 'mc' && ['A', 'B', 'C', 'D'].includes(key)) {
        if (q.options?.some((o) => o.id === key)) {
          selectOptionCleanly(key);
        }
        return;
      }

      if (e.key === 'Enter') {
        // Never intercept Enter when focus is explicitly on a button (let native click fire once!)
        if (e.target instanceof HTMLButtonElement) return;
        // Prevent single rapid Enter press from submitting AND immediately skipping feedback
        if (Date.now() - lastSubmitMsRef.current < 400) return;

        if (isResolved) {
          e.preventDefault();
          handleAdvance();
        } else {
          const canSubmitNow =
            q.format === 'drag_drop'
              ? isAllSlotsFilled &&
                !(
                  submittedSelectionSnapshot === JSON.stringify(placedTileIds) &&
                  gradeResult?.status === 'incorrect'
                )
              : Boolean(selectedOption) &&
                !(submittedSelectionSnapshot === selectedOption && gradeResult?.status === 'incorrect');
          if (canSubmitNow) {
            e.preventDefault();
            submitSelection();
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    nodeId,
    matchesActiveMission,
    isMissionCompleted,
    currentItem?.itemId,
    isResolved,
    selectedOption,
    placedTileIds,
    isAllSlotsFilled,
    eliminatedOptions,
    gradeResult,
    submittedSelectionSnapshot,
    activeMission?.currentIndex,
    activeMission?.targetCount,
  ]);

  // Completed mission -> show calm, honest Mission Summary
  if (matchesActiveMission && activeMission && activeMission.completedAt) {
    return <MissionSummary mission={activeMission} />;
  }

  if (!matchesActiveMission || !activeMission || !currentItem) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-[#526277]">
        {language === 'en' ? 'Preparing your short mission...' : '正在準備小任務⋯⋯'}
      </div>
    );
  }

  const question = currentItem.question;
  const questionNodeId = question.nodeId;
  const progress = nodes[questionNodeId];
  const node = SYLLABUS_NODE_MAP[questionNodeId];
  const dict = t(language);
  const isCompletedCorrect = currentItem.status === 'correct';
  const eliminatedCount = Object.values(eliminatedOptions).filter(Boolean).length;
  const detectedDef = gradeResult?.detectedMistakeCode
    ? MISTAKE_MAP[gradeResult.detectedMistakeCode]
    : null;
  const comboCount = activeMission.comboCount ?? 0;

  const toggleEliminateOption = (optId: string) => {
    if (isResolved) return;
    setEliminatedOptions((prev) => {
      const nextElim = !prev[optId];
      if (nextElim && selectedOption === optId) {
        setSelectedOption(null);
      }
      return { ...prev, [optId]: nextElim };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSelection();
  };

  const pickedOption = question.options?.find((o) => o.id === selectedOption);
  const studentAnsForTutor =
    question.format === 'drag_drop'
      ? Object.values(placedTileIds).filter(Boolean).join(', ')
      : pickedOption
        ? pickedOption.label
          ? pickedOption.label[language]
          : pickedOption.latex
        : '';

  const isSubmitDisabled =
    isResolved ||
    (isDragDropQuestion ? !isAllSlotsFilled : !selectedOption) ||
    (submittedSelectionSnapshot === currentSnapshot && gradeResult?.status === 'incorrect');

  const isFinalQuestion = activeMission.currentIndex + 1 >= activeMission.targetCount;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-safe-nav pt-4 sm:px-6 sm:pb-14 sm:pt-6">
      {/* Compact Mission Header (Preserves vertical focus on the math question) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <button
          id="practice-back-btn"
          type="button"
          onClick={navigateToSkillTree}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-[#3E4C5E] hover:bg-[#EFEDE6] hover:text-[#141E28] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>
            {language === 'en' ? 'Save & Exit Mission' : '暫存並返回主頁'}
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Live In-Mission Combo Indicator */}
          {comboCount >= 2 && (
            <span
              key={comboCount}
              id="mission-combo-badge"
              className="animate-combo-pulse inline-flex items-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-1.5 font-mono-math text-xs font-extrabold text-[#C2410C]"
            >
              <Flame className="h-3.5 w-3.5 fill-current text-[#EA580C]" />
              <span>
                {comboCount}× {language === 'en' ? 'COMBO' : '連擊'}
              </span>
            </span>
          )}

          {/* Visible Mission Progress Indicator (e.g. "2 / 5") */}
          <div
            id="mission-progress-bar"
            className="flex items-center gap-2.5 rounded-xl border border-[#E2DFD6] bg-white px-3 py-1.5"
          >
            <span className="font-mono-math text-xs font-extrabold text-[#141E28]">
              {activeMission.mode === 'boss_battle' ? (
                <span className="inline-flex items-center gap-1 text-[#7C3AED]">
                  <Swords className="h-3.5 w-3.5" />
                  {language === 'en' ? 'Boss' : '守關'}
                </span>
              ) : activeMission.mode === 'daily_challenge' ? (
                <span className="inline-flex items-center gap-1 text-[#B45309]">
                  <Zap className="h-3.5 w-3.5 fill-current" />
                  {language === 'en' ? 'Daily' : '每日'}
                </span>
              ) : (
                <span>{language === 'en' ? 'Mission' : '任務'}</span>
              )}{' '}
              {activeMission.currentIndex + 1} / {activeMission.targetCount}
            </span>
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: activeMission.targetCount }).map((_, idx) => {
                const it = activeMission.items[idx];
                const isCurrent = idx === activeMission.currentIndex;
                let color = 'bg-[#E2DFD6]';
                if (it?.firstAttemptCorrect) color = 'bg-[#0F766E]';
                else if (it?.status === 'correct') color = 'bg-[#1D4ED8]';
                else if (it?.status === 'reviewed') color = 'bg-[#94A3B8]';
                else if (isCurrent) color = 'bg-[#B45309]';
                return <span key={idx} className={`h-2 w-4 rounded-full sm:w-5 ${color}`} />;
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tier-5 Topic Boss Encounter HP Bar */}
      {activeMission.mode === 'boss_battle' && (() => {
        const boss = TOPIC_BOSS_MAP[activeMission.nodeId];
        const hp = activeMission.bossHp ?? BOSS_RULES.MAX_HP;
        const maxHp = activeMission.bossMaxHp ?? BOSS_RULES.MAX_HP;
        const hpPct = Math.max(0, Math.min(100, Math.round((hp / Math.max(1, maxHp)) * 100)));
        const isDefeated = hp <= 0;
        return (
          <div
            id="boss-battle-banner"
            className={`mb-3 rounded-2xl border p-4 transition-colors ${
              isDefeated
                ? 'border-[#A7F3D0] bg-[#ECFDF5]'
                : 'border-[#DDD6FE] bg-[#141E28] text-white'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: isDefeated ? '#0F766E' : boss.accentHex }}
                >
                  <Swords className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono-math text-[10px] font-extrabold ${
                        isDefeated
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-white/15 text-[#DDD6FE]'
                      }`}
                    >
                      {boss.badgeCode}
                    </span>
                    <span
                      className={`text-sm font-extrabold ${
                        isDefeated ? 'text-[#065F46]' : 'text-white'
                      }`}
                    >
                      {boss.name[language]}
                    </span>
                  </div>
                  <div
                    className={`text-[11px] ${
                      isDefeated ? 'text-[#0F766E]' : 'text-[#CBD5E1]'
                    }`}
                  >
                    {isDefeated
                      ? language === 'en'
                        ? 'Boss Defeated! Finish the remaining round or view victory summary.'
                        : '守關者已擊敗！完成餘下回合或檢視勝利總結。'
                      : `${boss.epithet[language]} · ${
                          language === 'en'
                            ? '4 clean Tier-5 hits defeat the Boss (-25 HP each)'
                            : '4 題第 5 層獨立答對即可擊敗（每擊 -25 HP）'
                        }`}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span
                  id="boss-hp-value"
                  className={`font-mono-math text-sm font-extrabold ${
                    isDefeated ? 'text-[#0F766E]' : 'text-[#FDE68A]'
                  }`}
                >
                  {hp} / {maxHp} HP
                </span>
              </div>
            </div>

            <div
              className={`mt-3 h-2.5 overflow-hidden rounded-full ${
                isDefeated ? 'bg-[#A7F3D0]' : 'bg-white/15'
              }`}
              role="progressbar"
              aria-valuenow={hp}
              aria-valuemin={0}
              aria-valuemax={maxHp}
              aria-label="Boss health"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isDefeated ? 'bg-[#0F766E]' : hpPct <= 25 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'
                }`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>
        );
      })()}

      {/* Remediation Clinic Banner (if launched from Mistake Clinic) */}
      {remediationCode && MISTAKE_MAP[remediationCode] && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2 text-xs text-[#9F1239]">
          <Stethoscope className="h-4 w-4 shrink-0" />
          <span>
            <strong>{dict.remediationBanner}:</strong>{' '}
            <span className="font-mono-math font-bold">{remediationCode}</span> ·{' '}
            {language === 'en'
              ? MISTAKE_MAP[remediationCode].enLabel
              : MISTAKE_MAP[remediationCode].zhLabel}
          </span>
        </div>
      )}

      {/* Main Question Card — Dominant Visual Element */}
      <form
        onSubmit={handleSubmit}
        className="paper-card animate-fade-slide rounded-2xl p-5 sm:p-6"
      >
        {/* Slim Context Row: Topic · Tier · Recovery Tag */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEDE6] pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              id="practice-current-tier"
              className="rounded-lg bg-[#141E28] px-2.5 py-0.5 font-mono-math text-[11px] font-bold text-white"
            >
              {dict.tierLabel} {question.tier}/5
            </span>
            <span className="text-xs font-bold text-[#141E28]">
              {node.shortTitle[language]}
            </span>
            <span className="rounded-md bg-[#EFEDE6] px-2 py-0.5 text-[11px] font-semibold text-[#3E4C5E]">
              {question.topicTag[language]}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {currentItem.isRecoveryCheck && (
              <span
                id="recovery-check-pill"
                className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8]"
              >
                {language === 'en' ? 'Fresh Related Question' : '相關新題練習'}
              </span>
            )}
            <span
              id="practice-format-badge"
              className={`rounded-md px-2 py-0.5 font-mono-math text-[11px] font-bold ${
                isDragDropQuestion
                  ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'text-[#526277]'
              }`}
            >
              {isDragDropQuestion
                ? language === 'en'
                  ? 'Tap / Drag Builder'
                  : '點按／拖放拼題'
                : dict.questionFormatMC}
            </span>
          </div>
        </div>

        {/* Question Prompt */}
        <div
          id="practice-question-prompt"
          className="math-scroll-safe mt-4 text-base font-medium leading-relaxed text-[#141E28] sm:text-lg"
        >
          <MathText text={question.prompt[language]} />
        </div>

        {/* Optional Dynamic SVG Graph / Number Line Diagram */}
        {question.diagram && <QuestionDiagram diagram={question.diagram} />}

        {/* Optional HKDSE Paper 2 Roman-Numeral Statements (I, II, III) */}
        {question.statements && question.statements.length > 0 && (
          <div
            id="practice-roman-statements"
            className="mt-4 space-y-2 rounded-xl border border-[#E2DFD6] bg-[#FAF9F6] p-4"
          >
            {question.statements.map((st) => (
              <div
                key={st.roman}
                className="flex items-start gap-2.5 text-sm text-[#141E28] sm:text-base"
              >
                <span className="w-6 shrink-0 font-serif font-bold text-[#0F766E]">
                  {st.roman}.
                </span>
                <span className="leading-relaxed">
                  <MathText text={st.text[language]} />
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Mobile-First Drag & Drop / Tap-to-Slot Tile Builder */}
        {isDragDropQuestion && question.dragDrop && (
          <DragDropBuilder
            spec={question.dragDrop}
            language={language}
            placedTileIds={placedTileIds}
            onChange={handleDragDropChange}
            disabled={isResolved}
            gradeResult={gradeResult}
            soundEnabled={soundEnabled}
          />
        )}

        {/* Paper 2 A–D MC Options (44×44px+ touch targets, non-color-only state cues) */}
        {!isDragDropQuestion && question.options && (
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Answer choices">
            {question.options.map((opt) => {
              const isSelected = selectedOption === opt.id;
              const isEliminated = !isResolved && Boolean(eliminatedOptions[opt.id]);
              const isMarkedCorrect = isCompletedCorrect && opt.isCorrect;
              const isMarkedWrong = gradeResult?.status === 'incorrect' && isSelected;

              let cardClass = 'border-[#E2DFD6] bg-white hover:border-[#94A3B8]';
              if (isMarkedCorrect) {
                cardClass = 'border-[#0F766E] bg-[#ECFDF5] ring-2 ring-[#0F766E]/40';
              } else if (isMarkedWrong) {
                cardClass = 'border-[#BE123C] bg-[#FFF1F2] ring-2 ring-[#BE123C]/30';
              } else if (isSelected) {
                cardClass = 'border-[#141E28] bg-[#F6F5F0] ring-2 ring-[#141E28]/25';
              } else if (isEliminated) {
                cardClass = 'border-dashed border-[#CBD5E1] bg-[#F6F5F0]/80 opacity-60';
              }

              return (
                <div
                  key={opt.id}
                  onContextMenu={(e) => {
                    if (!isResolved) {
                      e.preventDefault();
                      toggleEliminateOption(opt.id);
                    }
                  }}
                  className={`flex min-h-[54px] items-stretch overflow-hidden rounded-xl border transition-all ${cardClass}`}
                >
                  <button
                    id={`practice-mc-opt-${opt.id}`}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isResolved}
                    onClick={() => selectOptionCleanly(opt.id)}
                    className={`flex min-h-[52px] flex-1 items-center justify-between gap-2 px-3.5 py-3 text-left ${
                      isResolved ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-math text-xs font-bold ${
                          isMarkedCorrect
                            ? 'bg-[#0F766E] text-white'
                            : isMarkedWrong
                              ? 'bg-[#BE123C] text-white'
                              : isSelected
                                ? 'bg-[#141E28] text-white'
                                : isEliminated
                                  ? 'bg-[#E2E8F0] text-[#526277]'
                                  : 'bg-[#EFEDE6] text-[#141E28]'
                        }`}
                      >
                        {isMarkedCorrect ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : isMarkedWrong ? (
                          <X className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          opt.id
                        )}
                      </span>
                      <span
                        className={`math-scroll-safe text-sm sm:text-base ${
                          isEliminated
                            ? 'text-[#526277] line-through decoration-[#526277] decoration-2'
                            : 'text-[#141E28]'
                        }`}
                      >
                        {opt.label ? (
                          <MathText text={opt.label[language]} />
                        ) : (
                          <MathExpression latex={opt.latex} />
                        )}
                      </span>
                    </div>

                    {/* Non-color-only state badge */}
                    {isMarkedCorrect && (
                      <span className="shrink-0 rounded-md bg-[#0F766E] px-2 py-0.5 text-[10px] font-bold text-white">
                        {language === 'en' ? 'Correct' : '正確'}
                      </span>
                    )}
                    {isMarkedWrong && (
                      <span className="shrink-0 rounded-md bg-[#BE123C] px-2 py-0.5 text-[10px] font-bold text-white">
                        {language === 'en' ? 'Not quite' : '未正確'}
                      </span>
                    )}
                    {!isResolved && isSelected && !isMarkedWrong && (
                      <span className="shrink-0 rounded-md bg-[#141E28]/10 px-2 py-0.5 text-[10px] font-bold text-[#141E28]">
                        {language === 'en' ? 'Selected' : '已選'}
                      </span>
                    )}
                  </button>

                  {/* 44×44+ Elimination Toggle Button */}
                  {!isResolved && (
                    <button
                      id={`practice-eliminate-${opt.id}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleEliminateOption(opt.id);
                      }}
                      title={
                        isEliminated
                          ? language === 'en'
                            ? `Restore option ${opt.id}`
                            : `還原選項 ${opt.id}`
                          : language === 'en'
                            ? `Cross out option ${opt.id}`
                            : `排除選項 ${opt.id}`
                      }
                      aria-label={
                        isEliminated
                          ? `Restore option ${opt.id}`
                          : `Cross out option ${opt.id}`
                      }
                      aria-pressed={isEliminated}
                      className={`flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-l transition-colors cursor-pointer ${
                        isEliminated
                          ? 'border-[#CBD5E1] bg-[#E2E8F0]/70 text-[#3E4C5E] hover:bg-[#CBD5E1] hover:text-[#141E28]'
                          : 'border-[#EFEDE6] text-[#526277] hover:bg-[#FFF1F2] hover:text-[#BE123C]'
                      }`}
                    >
                      {isEliminated ? (
                        <RotateCcw className="h-4 w-4" />
                      ) : (
                        <X className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Primary Action Row (Clear Single Submission or Deliberate Next Step) */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          {!isResolved ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="practice-submit-btn"
                type="submit"
                disabled={isSubmitDisabled}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#141E28] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F766E] disabled:opacity-40 transition-colors cursor-pointer"
              >
                <span>
                  {currentItem.wrongAttempts > 0
                    ? language === 'en'
                      ? 'Check Revised Answer'
                      : '核對修正答案'
                    : dict.submitAnswer}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {currentItem.usedFullReveal && (
                <button
                  id="practice-mark-reviewed-btn"
                  type="button"
                  onClick={() => markMissionItemReviewed(currentItem.itemId)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-bold text-[#3E4C5E] hover:border-[#141E28] hover:text-[#141E28] cursor-pointer"
                >
                  <span>
                    {language === 'en' ? 'Mark Reviewed & Continue' : '標記已檢視並繼續'}
                  </span>
                </button>
              )}
            </div>
          ) : (
            <button
              id="practice-next-btn"
              type="button"
              onClick={handleAdvance}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
            >
              <span>
                {isFinalQuestion
                  ? language === 'en'
                    ? 'View Mission Summary'
                    : '查看任務總結'
                  : dict.nextQuestion}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          {isResolved && (
            <span className="text-xs text-[#526277]">
              {language === 'en'
                ? 'Take your time reading the step below before continuing.'
                : '可先細閱下方解題步驟，再按繼續。'}
            </span>
          )}
        </div>

        {/* Reserved Feedback Region (Reduces layout jump; polite screen-reader updates) */}
        <div
          className="mt-4 min-h-[76px]"
          aria-live="polite"
          aria-atomic="true"
        >
          {gradeResult && (
            <div className="animate-fade-slide space-y-2.5">
              {gradeResult.status === 'correct' && (
                <div
                  id="correct-banner"
                  className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-xs text-[#065F46]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
                      <div>
                        <div className="text-sm font-extrabold">
                          {currentItem.firstAttemptCorrect
                            ? language === 'en'
                              ? 'Correct — Solved Independently'
                              : '正確——獨立一次答對'
                            : language === 'en'
                              ? 'Correct — Completed With Support'
                              : '正確——輔助／重試後完成'}
                        </div>
                        <p className="mt-1 leading-relaxed text-[#141E28]">
                          <MathText text={question.workedSteps[question.workedSteps.length - 1]?.[language] ?? gradeResult.feedback[language]} />
                        </p>
                        {recoveredIndependently && (
                          <p
                            id="recovery-celebration-note"
                            className="mt-1.5 font-bold text-[#0F766E]"
                          >
                            {language === 'en'
                              ? 'You solved this fresh related question independently.'
                              : '你在輔助練習後，成功獨立解出這道相關新題。'}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      {currentItem.xpAwarded > 0 && (
                        <span
                          id="question-xp-badge"
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 font-mono-math text-xs font-bold text-[#0F766E] border border-[#A7F3D0]"
                        >
                          <Sparkles className="h-3 w-3" />+{currentItem.xpAwarded} XP
                        </span>
                      )}
                      {(currentItem.coinsAwarded ?? 0) > 0 && (
                        <span
                          id="question-coins-badge"
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFFBEB] px-2.5 py-1 font-mono-math text-xs font-bold text-[#B45309] border border-[#FDE68A]"
                        >
                          <Coins className="h-3 w-3" />+{currentItem.coinsAwarded}{' '}
                          {language === 'en' ? 'Coins' : '金幣'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {gradeResult.status === 'incorrect' && (
                <div
                  id="incorrect-banner"
                  className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-4 text-xs text-[#9F1239]"
                >
                  <div className="flex items-start gap-2.5">
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#BE123C]" />
                    <div className="space-y-1">
                      <div className="text-sm font-extrabold">
                        {language === 'en'
                          ? 'Not quite — review the hint below and try again'
                          : '尚差一點——先看下方提示再重試'}
                      </div>
                      <p className="leading-relaxed text-[#141E28]">
                        <MathText text={gradeResult.feedback[language]} />
                      </p>
                      {detectedDef && (
                        <div className="pt-1 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#FECDD3] bg-white px-2.5 py-0.5 font-mono-math text-[11px] font-bold text-[#BE123C]">
                          <span>{dict.detectedMistakeLabel}:</span>
                          <span>{detectedDef.code}</span>
                          <span className="font-sans">
                            · {language === 'en' ? detectedDef.enLabel : detectedDef.zhLabel}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Adaptive Milestone Events */}
              {transition?.newlyMastered && (
                <div className="flex items-center gap-2.5 rounded-xl bg-[#0F766E] px-4 py-3 text-xs font-bold text-white">
                  <Award className="h-5 w-5 shrink-0" />
                  <span>{dict.masteredBanner}</span>
                </div>
              )}
              {transition?.promotedTo && (
                <div className="flex items-center gap-2.5 rounded-xl bg-[#141E28] px-4 py-3 text-xs font-bold text-white">
                  <ArrowUpRight className="h-4 w-4 text-[#34D399]" />
                  <span>
                    {dict.promotedBanner} {transition.promotedTo}
                    {language === 'zh' ? ' 層！' : '.'}
                  </span>
                </div>
              )}
              {transition?.demotedTo && (
                <div className="flex items-center gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#92400E]">
                  <ArrowDownRight className="h-4 w-4 shrink-0" />
                  <span>
                    {dict.demotedBanner} {transition.demotedTo}
                    {language === 'zh' ? ' 層。' : '.'}
                  </span>
                </div>
              )}
            </div>
          )}

          {currentItem.status === 'reviewed' && (
            <div className="animate-fade-slide rounded-xl border border-[#CBD5E1] bg-[#FAF9F6] p-3.5 text-xs text-[#3E4C5E]">
              <strong className="text-[#141E28]">
                {language === 'en'
                  ? 'Worked steps reviewed.'
                  : '已檢視完整步驟。'}
              </strong>{' '}
              {language === 'en'
                ? 'Continue to try a fresh related question independently.'
                : '點擊「下一題」即可嘗試一道相關新題，檢驗掌握程度。'}
            </div>
          )}
        </div>

        {/* Secondary Support Tools: Collapsible Paper 2 Toolkit (Terms, Formulas, Casio fx-50FH II) */}
        <Paper2ToolkitBar
          question={question}
          mode="practice"
          eliminatedCount={eliminatedCount}
          onResetEliminated={() => setEliminatedOptions({})}
        />

        {/* Progressive 3-Level Socratic Tutor Panel */}
        <SocraticHintPanel
          question={question}
          detectedMistakeCode={gradeResult?.detectedMistakeCode ?? currentItem.detectedMistakeCode}
          studentAnswer={studentAnsForTutor}
          autoOpenLevel={autoHintLevel}
          onHintUsed={() => markMissionHintUsed(currentItem.itemId, false)}
          onFullRevealOpened={() => markMissionHintUsed(currentItem.itemId, true)}
        />
      </form>

      {/* Subtle Tier-5 Mastery Progress Footer (only when in Tier 5) */}
      {progress.currentTier === 5 && (
        <div className="mt-3 flex items-center justify-between rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60 px-4 py-2.5 text-xs text-[#065F46]">
          <span className="font-bold">{dict.tier5GateLabel}</span>
          <span className="font-mono-math font-bold">
            {progress.tier5Correct}/{progress.tier5Attempts} ({dict.masteryRuleShort})
          </span>
        </div>
      )}
    </div>
  );
};
