import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Languages,
  RotateCcw,
  Scissors,
  Sparkles,
  Zap,
} from 'lucide-react';
import { PAPER2_TOOLKIT, type BilingualGlossaryTerm } from '../data/paper2Toolkit';
import { useLearningStore } from '../store/useLearningStore';
import type { QuestionSpec } from '../types';
import { MathExpression, MathText } from './MathText';

interface Paper2ToolkitBarProps {
  question: QuestionSpec;
  /** 'diagnostic' exposes only Dual-Language Term Peek (equitable language support without giving away formulas) */
  mode?: 'practice' | 'diagnostic';
  eliminatedCount?: number;
  onResetEliminated?: () => void;
}

type DrawerTab = 'formulas' | 'shortcuts' | 'casio';

export const Paper2ToolkitBar: React.FC<Paper2ToolkitBarProps> = ({
  question,
  mode = 'practice',
  eliminatedCount = 0,
  onResetEliminated,
}) => {
  const language = useLearningStore((s) => s.language);
  const scaffolds = useLearningStore((s) => s.scaffolds);
  const toggleScaffold = useLearningStore((s) => s.toggleScaffold);

  const [drawerTab, setDrawerTab] = useState<DrawerTab>('formulas');
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);

  const toolkit = PAPER2_TOOLKIT[question.nodeId];
  const showDualTermPeek = scaffolds?.showDualTermPeek ?? false;
  const showFormulaDrawer = mode === 'practice' && (scaffolds?.showFormulaDrawer ?? false);

  const handleDrawerPillClick = (targetTab: DrawerTab) => {
    if (!showFormulaDrawer) {
      setDrawerTab(targetTab);
      toggleScaffold('showFormulaDrawer');
    } else if (drawerTab === targetTab) {
      toggleScaffold('showFormulaDrawer');
    } else {
      setDrawerTab(targetTab);
    }
  };

  // Detect which bilingual glossary terms appear in the active question prompt/statements
  const { matchedTerms, otherTerms } = useMemo(() => {
    const haystack = [
      question.prompt.en,
      question.prompt.zh,
      question.topicTag.en,
      question.topicTag.zh,
      ...(question.statements?.flatMap((s) => [s.text.en, s.text.zh]) ?? []),
    ]
      .join(' ')
      .toLowerCase();

    const matched: BilingualGlossaryTerm[] = [];
    const others: BilingualGlossaryTerm[] = [];
    for (const term of toolkit.glossary) {
      const hit = term.matchTerms.some((kw) => haystack.includes(kw.toLowerCase()));
      if (hit) matched.push(term);
      else others.push(term);
    }
    return { matchedTerms: matched, otherTerms: others };
  }, [question, toolkit]);

  const activeTerm = useMemo(
    () =>
      toolkit.glossary.find((t) => t.id === selectedTermId) ??
      matchedTerms[0] ??
      toolkit.glossary[0] ??
      null,
    [toolkit, selectedTermId, matchedTerms]
  );

  return (
    <div className="mt-4 space-y-2.5" aria-label="HKDSE Paper 2 learner diversity tools">
      {/* Compact Paper 2 Exam Tools Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4E1D9] bg-[#FBFBF9] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Dual-Language Term Peek Toggle (EMI / CMI / NCS scaffold) */}
          <button
            id="toolkit-toggle-glossary"
            type="button"
            onClick={() => toggleScaffold('showDualTermPeek')}
            aria-pressed={showDualTermPeek}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
              showDualTermPeek
                ? 'border-[#0F766E] bg-[#ECFDF5] text-[#0F766E]'
                : 'border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#94A3B8] hover:text-[#141E28]'
            }`}
          >
            <Languages className="h-3.5 w-3.5 shrink-0" />
            <span>{language === 'en' ? 'EN↔繁中 Terms' : '中英術語對照'}</span>
            {matchedTerms.length > 0 && (
              <span className="rounded-full bg-[#0F766E]/12 px-1.5 py-0.2 font-mono-math text-[10px] font-bold text-[#0F766E]">
                {matchedTerms.length}
              </span>
            )}
          </button>

          {/* Formula Sheet & Paper 2 Shortcuts Toggle (Practice Arena only) */}
          {mode === 'practice' && (
            <>
              <button
                id="toolkit-toggle-formulas"
                type="button"
                onClick={() =>
                  handleDrawerPillClick(drawerTab === 'shortcuts' ? 'shortcuts' : 'formulas')
                }
                aria-pressed={showFormulaDrawer && drawerTab !== 'casio'}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                  showFormulaDrawer && drawerTab !== 'casio'
                    ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#94A3B8] hover:text-[#141E28]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>{language === 'en' ? 'Formulas & Tricks' : '公式與卷二技巧'}</span>
              </button>

              {/* Direct Casio fx-50FH II Calculator Tips Toggle */}
              <button
                id="toolkit-toggle-casio"
                type="button"
                onClick={() => handleDrawerPillClick('casio')}
                aria-pressed={showFormulaDrawer && drawerTab === 'casio'}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                  showFormulaDrawer && drawerTab === 'casio'
                    ? 'border-[#141E28] bg-[#141E28] text-white'
                    : 'border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#141E28] hover:text-[#141E28]'
                }`}
              >
                <Calculator className="h-3.5 w-3.5 shrink-0" />
                <span>fx-50FH II</span>
              </button>
            </>
          )}
        </div>

        {/* Elimination / Strike-Out Hint & Reset Pill (Practice Arena only) */}
        {mode === 'practice' && (
          <div className="flex items-center gap-1.5 text-[11px] text-[#64748B]">
            <Scissors className="h-3 w-3 shrink-0 text-[#64748B]" />
            {eliminatedCount > 0 ? (
              <>
                <span className="font-semibold text-[#16202A]">
                  {language === 'en'
                    ? `${eliminatedCount} crossed out`
                    : `已排除 ${eliminatedCount} 項`}
                </span>
                {onResetEliminated && (
                  <button
                    id="toolkit-reset-eliminated"
                    type="button"
                    onClick={onResetEliminated}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E4E1D9] bg-white px-2 py-0.5 text-[10px] font-bold text-[#475569] hover:border-[#16202A] hover:text-[#16202A] cursor-pointer"
                  >
                    <RotateCcw className="h-2.5 w-2.5" />
                    <span>{language === 'en' ? 'Restore' : '還原'}</span>
                  </button>
                )}
              </>
            ) : (
              <span>
                {language === 'en'
                  ? 'Tap × on any choice to cross out'
                  : '點按選項右側 × 可使用排除法'}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Collapsible Dual-Language Term Peek Panel */}
      {showDualTermPeek && (
        <div
          id="dual-term-peek-panel"
          className="animate-fade-slide rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/55 p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
              <Languages className="h-3.5 w-3.5" />
              <span>
                {language === 'en'
                  ? 'Dual-Language HKDSE Term Peek'
                  : 'HKDSE 中英數學術語即時對照'}
              </span>
            </div>
            {matchedTerms.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-white px-2 py-0.5 text-[10px] font-bold text-[#0F766E]">
                <Sparkles className="h-2.5 w-2.5" />
                <span>
                  {language === 'en' ? 'Detected in this question' : '本題出現關鍵詞'}
                </span>
              </span>
            )}
          </div>

          {/* Clickable Bilingual Term Chips */}
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {matchedTerms.map((term) => {
              const isSelected = activeTerm?.id === term.id;
              return (
                <button
                  key={term.id}
                  id={`glossary-chip-${term.id}`}
                  type="button"
                  onClick={() => setSelectedTermId(term.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#0F766E] bg-[#0F766E] text-white shadow-2xs'
                      : 'border-[#A7F3D0] bg-white text-[#065F46] hover:border-[#0F766E]'
                  }`}
                >
                  <span>{term.en}</span>
                  <span className={isSelected ? 'text-white/60' : 'text-[#94A3B8]'}>·</span>
                  <span>{term.zh}</span>
                </button>
              );
            })}
            {otherTerms.map((term) => {
              const isSelected = activeTerm?.id === term.id;
              return (
                <button
                  key={term.id}
                  id={`glossary-chip-${term.id}`}
                  type="button"
                  onClick={() => setSelectedTermId(term.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#16202A] bg-[#16202A] text-white'
                      : 'border-[#E4E1D9] bg-white/80 text-[#475569] hover:border-[#94A3B8]'
                  }`}
                >
                  <span>{term.en}</span>
                  <span className={isSelected ? 'text-white/60' : 'text-[#CBD5E1]'}>·</span>
                  <span>{term.zh}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Term Explanation Card */}
          {activeTerm && (
            <div className="mt-2.5 rounded-lg border border-[#D1FAE5] bg-white px-3 py-2 text-xs leading-relaxed text-[#16202A]">
              <div className="font-bold text-[#0F766E]">
                {activeTerm.en} <span className="mx-1 text-[#94A3B8]">/</span> {activeTerm.zh}
              </div>
              <p className="mt-0.5 text-[#475569]">
                <MathText text={activeTerm.hint[language]} />
              </p>
            </div>
          )}
        </div>
      )}

      {/* Collapsible Formula Sheet, Paper 2 Shortcuts & Casio fx-50FH II Drawer */}
      {showFormulaDrawer && (
        <div
          id="formula-shortcut-drawer"
          className="animate-fade-slide rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/55 p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap rounded-lg border border-[#BFDBFE] bg-white p-0.5 text-[11px] font-bold">
              <button
                id="drawer-tab-formulas"
                type="button"
                onClick={() => setDrawerTab('formulas')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                  drawerTab === 'formulas'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#475569] hover:text-[#16202A]'
                }`}
              >
                <BookOpen className="h-3 w-3" />
                <span>{language === 'en' ? 'Core Formulas' : '核心公式'}</span>
              </button>
              <button
                id="drawer-tab-shortcuts"
                type="button"
                onClick={() => setDrawerTab('shortcuts')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                  drawerTab === 'shortcuts'
                    ? 'bg-[#D97706] text-white'
                    : 'text-[#475569] hover:text-[#16202A]'
                }`}
              >
                <Zap className="h-3 w-3" />
                <span>{language === 'en' ? 'Paper 2 Shortcuts' : '卷二秒殺技巧'}</span>
              </button>
              <button
                id="drawer-tab-casio"
                type="button"
                onClick={() => setDrawerTab('casio')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                  drawerTab === 'casio'
                    ? 'bg-[#16202A] text-white'
                    : 'text-[#475569] hover:text-[#16202A]'
                }`}
              >
                <Calculator className="h-3 w-3" />
                <span>{language === 'en' ? 'Casio fx-50FH II' : 'Casio fx-50FH II'}</span>
              </button>
            </div>
            <span className="text-[10px] font-semibold text-[#64748B]">
              {language === 'en' ? 'HKDSE Paper 2 Reference' : 'HKDSE 卷二應試參考'}
            </span>
          </div>

          {drawerTab === 'formulas' && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {toolkit.formulas.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#DBEAFE] bg-white p-3 text-xs"
                >
                  <div className="font-bold text-[#16202A]">
                    <MathText text={item.title[language]} />
                  </div>
                  <div className="mt-1.5 overflow-x-auto rounded-lg bg-[#F8FAFC] px-2.5 py-1.5 text-[#1D4ED8]">
                    <MathExpression latex={item.latex} />
                  </div>
                  <p className="mt-1.5 leading-relaxed text-[#475569]">
                    <MathText text={item.watchOut[language]} />
                  </p>
                </div>
              ))}
            </div>
          )}

          {drawerTab === 'shortcuts' && (
            <div className="mt-3 space-y-2">
              {toolkit.shortcuts.map((sc) => (
                <div
                  key={sc.id}
                  className="rounded-xl border border-[#FDE68A] bg-white p-3 text-xs"
                >
                  <div className="flex items-center gap-1.5 font-bold text-[#B45309]">
                    <Zap className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                    <span>
                      <MathText text={sc.title[language]} />
                    </span>
                  </div>
                  <p className="mt-1 leading-relaxed text-[#16202A]">
                    <MathText text={sc.tip[language]} />
                  </p>
                  {sc.exampleLatex && (
                    <div className="mt-1.5 overflow-x-auto rounded-lg bg-[#FFFBEB] px-2.5 py-1 text-[#92400E]">
                      <MathExpression latex={sc.exampleLatex} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {drawerTab === 'casio' && (
            <div id="casio-tips-panel" className="mt-3 space-y-2.5">
              {toolkit.casioTips.map((ct) => (
                <div
                  key={ct.id}
                  className="rounded-xl border border-[#CBD5E1] bg-white p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold text-[#16202A]">
                      <Calculator className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span>
                        <MathText text={ct.title[language]} />
                      </span>
                    </div>
                    <span className="rounded bg-[#F0EFE9] px-1.5 py-0.5 font-mono-math text-[10px] font-bold text-[#475569]">
                      HKEAA Approved
                    </span>
                  </div>

                  {/* Physical Casio fx-50FH II Keycap Sequence */}
                  <div className="mt-2 flex flex-wrap items-center gap-1" aria-label="Casio fx-50FH II key sequence">
                    {ct.keys.map((k, idx) => {
                      const isShift = k === 'SHIFT';
                      const isAlpha = k === 'ALPHA';
                      const isAction = k === 'EXE' || k === 'FMLA' || k === 'Prog';
                      const keyStyle = isShift
                        ? 'bg-[#D97706] text-white border-[#B45309]'
                        : isAlpha
                          ? 'bg-[#BE123C] text-white border-[#9F1239]'
                          : isAction
                            ? 'bg-[#0F766E] text-white border-[#115E59]'
                            : 'bg-[#1E293B] text-[#F8FAFC] border-[#0F172A]';
                      return (
                        <kbd
                          key={`${ct.id}-k-${idx}`}
                          className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono-math text-[10px] font-bold shadow-2xs ${keyStyle}`}
                        >
                          {k}
                        </kbd>
                      );
                    })}
                  </div>

                  <p className="mt-2 leading-relaxed text-[#334155]">
                    <MathText text={ct.tip[language]} />
                  </p>
                  {ct.exampleLatex && (
                    <div className="mt-1.5 overflow-x-auto rounded-lg bg-[#F8FAFC] px-2.5 py-1 text-[#0F766E]">
                      <MathExpression latex={ct.exampleLatex} />
                    </div>
                  )}
                </div>
              ))}
              <p className="px-1 text-[10px] text-[#64748B]">
                {language === 'en'
                  ? 'Safe memory clear on fx-50FH II: SHIFT 9 → 1:Mcl (clears variables only; never press 3:All before an exam!).'
                  : 'Casio fx-50FH II 安全清除變數：按 SHIFT 9 → 1:Mcl（只清除記憶體變數，切勿按 3:All 以免刪除已入程式！）。'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
