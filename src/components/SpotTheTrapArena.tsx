import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coins,
  Flame,
  Home,
  RefreshCw,
  SearchCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { MISTAKE_MAP } from '../data/mistakeTaxonomy';
import { SYLLABUS_NODE_MAP } from '../data/syllabus';
import { SPOT_TRAP_RULES } from '../data/gamification';
import { generateSpotTrapSet } from '../engine/spotTrapGenerator';
import { useLearningStore } from '../store/useLearningStore';
import type { SpotTrapQuestion } from '../types';
import { playSubtleChime } from '../utils/sound';
import { triggerHaptic } from '../utils/haptics';
import { MathExpression, MathText } from './MathText';

export const SpotTheTrapArena: React.FC = () => {
  const language = useLearningStore((s) => s.language);
  const soundEnabled = useLearningStore((s) => s.preferences?.soundEnabled ?? false);
  const reducedMotion = useLearningStore((s) => s.preferences?.reducedMotion ?? false);
  const navigateToSkillTree = useLearningStore((s) => s.navigateToSkillTree);
  const recordSpotTrapCatch = useLearningStore((s) => s.recordSpotTrapCatch);
  const completeSpotTrapSet = useLearningStore((s) => s.completeSpotTrapSet);

  const [setId, setSetId] = useState(() => `set-${Date.now()}`);
  const [questions, setQuestions] = useState<SpotTrapQuestion[]>(() =>
    generateSpotTrapSet(SPOT_TRAP_RULES.ROUNDS_PER_SET)
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [clearedLines, setClearedLines] = useState<Record<number, boolean>>({});
  const [wrongLineMessage, setWrongLineMessage] = useState<{ en: string; zh: string } | null>(null);
  const [caughtCurrent, setCaughtCurrent] = useState(false);
  const [lastReward, setLastReward] = useState<{ xp: number; coins: number; bounty: boolean } | null>(
    null
  );
  const [firstTryCatches, setFirstTryCatches] = useState(0);
  const [combo, setCombo] = useState(0);
  const [totalCoinsEarned, setTotalCoinsEarned] = useState(0);
  const [totalXpEarned, setTotalXpEarned] = useState(0);
  const [setCompleted, setSetCompleted] = useState(false);

  const currentQ = questions[currentIdx];
  const node = currentQ ? SYLLABUS_NODE_MAP[currentQ.nodeId] : null;
  const mistakeDef = currentQ ? MISTAKE_MAP[currentQ.mistakeCode] : null;

  const handleConfirmTap = () => {
    if (!currentQ || selectedLine === null || caughtCurrent) return;
    const step = currentQ.steps.find((s) => s.lineNumber === selectedLine);
    if (!step) return;

    if (step.isTrap) {
      const wasFirstTry = Object.keys(clearedLines).length === 0;
      const res = recordSpotTrapCatch({
        trapId: currentQ.id,
        mistakeCode: currentQ.mistakeCode,
        firstTry: wasFirstTry,
      });
      setCaughtCurrent(true);
      setWrongLineMessage(null);
      setLastReward({ xp: res.xpEarned, coins: res.coinsEarned, bounty: res.bountyCleared });
      setTotalXpEarned((v) => v + res.xpEarned);
      setTotalCoinsEarned((v) => v + res.coinsEarned);
      if (wasFirstTry) {
        setFirstTryCatches((v) => v + 1);
        setCombo((v) => v + 1);
      } else {
        setCombo(0);
      }
      playSubtleChime(wasFirstTry && combo + 1 >= 3 ? 'combo' : 'correct', soundEnabled);
      triggerHaptic('hit', reducedMotion);
    } else {
      setClearedLines((prev) => ({ ...prev, [step.lineNumber]: true }));
      setWrongLineMessage(
        step.validReason ?? {
          en: 'That step is mathematically valid—inspect another line!',
          zh: '這一步推導正確——請檢查另一行算式！',
        }
      );
      setSelectedLine(null);
      setCombo(0);
      triggerHaptic('tap', reducedMotion);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedLine(null);
      setClearedLines({});
      setWrongLineMessage(null);
      setCaughtCurrent(false);
      setLastReward(null);
    } else {
      const bonus = completeSpotTrapSet(setId, firstTryCatches);
      setTotalXpEarned((v) => v + bonus.xpEarned);
      setTotalCoinsEarned((v) => v + bonus.coinsEarned);
      setSetCompleted(true);
      playSubtleChime('mission_complete', soundEnabled);
      triggerHaptic('victory', reducedMotion);
    }
  };

  const handlePlayAgain = () => {
    setSetId(`set-${Date.now()}`);
    setQuestions(generateSpotTrapSet(SPOT_TRAP_RULES.ROUNDS_PER_SET));
    setCurrentIdx(0);
    setSelectedLine(null);
    setClearedLines({});
    setWrongLineMessage(null);
    setCaughtCurrent(false);
    setLastReward(null);
    setFirstTryCatches(0);
    setCombo(0);
    setTotalCoinsEarned(0);
    setTotalXpEarned(0);
    setSetCompleted(false);
  };

  if (setCompleted) {
    return (
      <div
        id="spot-trap-summary"
        className="mx-auto max-w-2xl px-4 pb-safe-nav pt-6 sm:px-6 sm:pb-14 sm:pt-8"
      >
        <div className="paper-card animate-fade-slide rounded-2xl p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2DFD6] pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#0F766E]">
                <SearchCheck className="h-3.5 w-3.5" />
                <span>
                  {language === 'en' ? 'Spot the Trap Complete' : '「捉錯處」挑戰完成'}
                </span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold text-[#141E28]">
                {language === 'en'
                  ? `${firstTryCatches} / ${questions.length} Traps Spotted First Try`
                  : `首次識破 ${firstTryCatches} / ${questions.length} 個陷阱`}
              </h1>
              <p className="mt-1 text-xs text-[#526277]">
                {language === 'en'
                  ? 'Every caught trap helps train your Paper 2 error radar—and counts toward Wanted Bounties.'
                  : '每次揪出陷阱都能訓練卷二防錯雷達，並同步推進錯題診所的通緝懸賞。'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/70 px-3 py-2 text-right">
                <div className="text-[10px] font-semibold text-[#0F766E]">XP</div>
                <div className="font-mono-math text-sm font-extrabold text-[#141E28]">
                  +{totalXpEarned}
                </div>
              </div>
              <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-right">
                <div className="text-[10px] font-semibold text-[#B45309]">
                  {language === 'en' ? 'Coins' : '金幣'}
                </div>
                <div className="font-mono-math text-sm font-extrabold text-[#92400E]">
                  +{totalCoinsEarned}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <button
              id="spot-trap-again-btn"
              type="button"
              onClick={handlePlayAgain}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-bold text-white hover:bg-[#115E59] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              <span>{language === 'en' ? 'Hunt 5 More Traps' : '再捉 5 個新陷阱'}</span>
            </button>
            <button
              id="spot-trap-home-btn"
              type="button"
              onClick={navigateToSkillTree}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-bold text-[#141E28] hover:bg-[#F6F5F0] cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <span>{language === 'en' ? 'Finish for Now' : '暫時休息'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQ || !node) return null;

  return (
    <div
      id="spot-trap-arena"
      className="mx-auto max-w-3xl px-4 pb-safe-nav pt-4 sm:px-6 sm:pb-14 sm:pt-6"
    >
      {/* Top Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <button
          id="spot-trap-back-btn"
          type="button"
          onClick={navigateToSkillTree}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-[#3E4C5E] hover:bg-[#EFEDE6] hover:text-[#141E28] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{language === 'en' ? 'Back to Mission Hub' : '返回學習主頁'}</span>
        </button>

        <div className="flex items-center gap-2">
          {combo >= 2 && (
            <span className="animate-combo-pulse inline-flex items-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-1.5 font-mono-math text-xs font-extrabold text-[#C2410C]">
              <Flame className="h-3.5 w-3.5 fill-current text-[#EA580C]" />
              <span>{combo}×</span>
            </span>
          )}
          <div className="flex items-center gap-2 rounded-xl border border-[#E2DFD6] bg-white px-3 py-1.5">
            <SearchCheck className="h-3.5 w-3.5 text-[#BE123C]" />
            <span className="font-mono-math text-xs font-extrabold text-[#141E28]">
              {language === 'en' ? 'Trap' : '捉錯'} {currentIdx + 1} / {questions.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="paper-card animate-fade-slide rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEDE6] pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[#BE123C] px-2.5 py-0.5 text-[11px] font-bold text-white">
              {language === 'en' ? 'Spot the Trap' : '捉錯處'}
            </span>
            <span className="text-xs font-bold text-[#141E28]">{node.shortTitle[language]}</span>
          </div>
          <span className="text-[11px] font-semibold text-[#526277]">
            {language === 'en' ? '1-Tap Error Detection' : '單按揪出錯誤步驟'}
          </span>
        </div>

        {/* Prompt */}
        <div className="math-scroll-safe mt-4 text-base font-medium leading-relaxed text-[#141E28]">
          <MathText text={currentQ.prompt[language]} />
        </div>

        {/* Tappable Worked Solution Lines */}
        <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="Worked solution steps">
          {currentQ.steps.map((step) => {
            const isSelected = selectedLine === step.lineNumber;
            const isVerifiedValid = Boolean(clearedLines[step.lineNumber]);
            const isCaughtTrap = caughtCurrent && step.isTrap;

            let styleClass = 'border-[#E2DFD6] bg-white hover:border-[#94A3B8]';
            if (isCaughtTrap) {
              styleClass = 'border-[#0F766E] bg-[#ECFDF5] ring-2 ring-[#0F766E]/35';
            } else if (isVerifiedValid) {
              styleClass = 'border-[#CBD5E1] bg-[#F6F5F0] opacity-70';
            } else if (isSelected) {
              styleClass = 'border-[#BE123C] bg-[#FFF1F2]/70 ring-2 ring-[#BE123C]/25';
            }

            return (
              <button
                key={step.lineNumber}
                id={`spot-trap-step-${step.lineNumber}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={caughtCurrent || isVerifiedValid}
                onClick={() => {
                  setSelectedLine(step.lineNumber);
                  setWrongLineMessage(null);
                  triggerHaptic('tap', reducedMotion);
                }}
                className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all ${styleClass} ${
                  caughtCurrent || isVerifiedValid ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-math text-xs font-extrabold ${
                      isCaughtTrap
                        ? 'bg-[#0F766E] text-white'
                        : isVerifiedValid
                          ? 'bg-[#CBD5E1] text-[#3E4C5E]'
                          : isSelected
                            ? 'bg-[#BE123C] text-white'
                            : 'bg-[#EFEDE6] text-[#141E28]'
                    }`}
                  >
                    {step.lineNumber}
                  </span>
                  <div className="min-w-0">
                    {step.note && (
                      <div className="text-[11px] font-semibold text-[#526277]">
                        {step.note[language]}
                      </div>
                    )}
                    <div className="math-scroll-safe text-sm sm:text-base text-[#141E28]">
                      <MathExpression latex={step.latex} />
                    </div>
                  </div>
                </div>

                {isCaughtTrap && (
                  <span className="shrink-0 rounded-md bg-[#0F766E] px-2 py-0.5 text-[10px] font-bold text-white">
                    {language === 'en' ? 'Trap Caught!' : '成功揪出！'}
                  </span>
                )}
                {isVerifiedValid && (
                  <span className="shrink-0 rounded-md bg-[#E2E8F0] px-2 py-0.5 text-[10px] font-bold text-[#3E4C5E]">
                    {language === 'en' ? 'Valid ✓' : '此步正確 ✓'}
                  </span>
                )}
                {!caughtCurrent && !isVerifiedValid && isSelected && (
                  <span className="shrink-0 rounded-md bg-[#BE123C] px-2 py-0.5 text-[10px] font-bold text-white">
                    {language === 'en' ? 'Flagged' : '已選取'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Action Button */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {!caughtCurrent ? (
            <button
              id="spot-trap-submit-btn"
              type="button"
              disabled={selectedLine === null}
              onClick={handleConfirmTap}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#BE123C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#9F1239] disabled:opacity-40 cursor-pointer"
            >
              <AlertTriangle className="h-4 w-4" />
              <span>
                {selectedLine !== null
                  ? language === 'en'
                    ? `Flag Step ${selectedLine} as the Trap`
                    : `指認步驟 ${selectedLine} 為陷阱`
                  : language === 'en'
                    ? 'Tap the Faulty Step Above'
                    : '請點按上方出錯的步驟'}
              </span>
            </button>
          ) : (
            <button
              id="spot-trap-next-btn"
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#115E59] cursor-pointer"
            >
              <span>
                {currentIdx + 1 >= questions.length
                  ? language === 'en'
                    ? 'View Trap Summary'
                    : '查看捉錯總結'
                  : language === 'en'
                    ? 'Next Trap'
                    : '下一題'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Feedback Region */}
        <div className="mt-4 min-h-[68px]" aria-live="polite">
          {wrongLineMessage && !caughtCurrent && (
            <div className="animate-fade-slide flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]">
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
              <MathText text={wrongLineMessage[language]} />
            </div>
          )}

          {caughtCurrent && (
            <div
              id="spot-trap-caught-banner"
              className="animate-fade-slide rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-xs text-[#065F46]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1 flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-extrabold">
                      {language === 'en'
                        ? `Trap Caught! Step ${currentQ.trapLineNumber} · ${currentQ.mistakeCode}`
                        : `成功識破陷阱！步驟 ${currentQ.trapLineNumber}・${currentQ.mistakeCode}`}
                    </div>
                    {mistakeDef && (
                      <div className="mt-0.5 font-semibold text-[#0F766E]">
                        {language === 'en' ? mistakeDef.enLabel : mistakeDef.zhLabel}
                      </div>
                    )}
                    <p className="mt-1.5 leading-relaxed text-[#141E28]">
                      <MathText text={currentQ.explanation[language]} />
                    </p>
                    <div className="math-scroll-safe mt-2 rounded-lg border border-[#A7F3D0] bg-white px-3 py-2 text-[#141E28]">
                      <span className="mr-2 text-[11px] font-bold text-[#0F766E]">
                        {language === 'en' ? 'Correct Step:' : '正確寫法：'}
                      </span>
                      <MathExpression latex={currentQ.correctedStepLatex} />
                    </div>
                  </div>
                </div>

                {lastReward && (
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {lastReward.xp > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-white px-2.5 py-1 font-mono-math text-xs font-bold text-[#0F766E]">
                        <Sparkles className="h-3 w-3" />+{lastReward.xp} XP
                      </span>
                    )}
                    {lastReward.coins > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 font-mono-math text-xs font-bold text-[#B45309]">
                        <Coins className="h-3 w-3" />+{lastReward.coins}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
