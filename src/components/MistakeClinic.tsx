import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Coins,
  Crosshair,
  Filter,
  SearchCheck,
  ShieldCheck,
  Stethoscope,
  Target,
} from 'lucide-react';
import { MISTAKE_MAP, MISTAKE_TAXONOMY } from '../data/mistakeTaxonomy';
import { SYLLABUS_NODE_MAP, SYLLABUS_NODES } from '../data/syllabus';
import { BOUNTY_RULES } from '../data/gamification';
import { t } from '../data/i18n';
import { useLearningStore } from '../store/useLearningStore';
import type { MistakeCode, SkillNodeId } from '../types';
import { MathExpression, MathText } from './MathText';

export const MistakeClinic: React.FC = () => {
  const language = useLearningStore((s) => s.language);
  const mistakeLogs = useLearningStore((s) => s.mistakeLogs);
  const trapBounties = useLearningStore((s) => s.trapBounties ?? {});
  const startMission = useLearningStore((s) => s.startMission);
  const navigateToSpotTrap = useLearningStore((s) => s.navigateToSpotTrap);

  const [selectedNodeFilter, setSelectedNodeFilter] = useState<'all' | SkillNodeId>('all');
  const dict = t(language);

  const rankedMistakes = useMemo(() => {
    const counts = new Map<MistakeCode, number>();
    for (const log of mistakeLogs) {
      counts.set(log.code, (counts.get(log.code) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([code, count]) => ({
        def: MISTAKE_MAP[code],
        count,
      }));
  }, [mistakeLogs]);

  const filteredTaxonomy = useMemo(() => {
    if (selectedNodeFilter === 'all') return MISTAKE_TAXONOMY;
    return MISTAKE_TAXONOMY.filter((item) => item.nodeId === selectedNodeFilter);
  }, [selectedNodeFilter]);

  const handleLaunchDrill = (nodeId: SkillNodeId, code: MistakeCode) => {
    startMission({
      nodeId,
      mode: 'review',
      remediationCode: code,
      targetCount: 3,
      questionStyle: 'mc',
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pb-safe-nav pt-6 sm:px-6 sm:pb-14 sm:pt-8">
      {/* Header */}
      <section className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#FFF1F2] px-2.5 py-1 text-xs font-bold text-[#BE123C]">
            <Stethoscope className="h-3.5 w-3.5" />
            <span>{dict.navMistakeClinic}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#141E28] sm:text-3xl">
            {dict.mistakeClinicTitle}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#3E4C5E]">
            {dict.mistakeClinicSubtitle}
          </p>
        </div>

        <button
          id="clinic-open-spot-trap-btn"
          type="button"
          onClick={navigateToSpotTrap}
          className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl bg-[#141E28] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#BE123C] transition-colors cursor-pointer"
        >
          <SearchCheck className="h-4 w-4" />
          <span>
            {language === 'en' ? 'Play "Spot the Trap" (5 Rounds)' : '玩「捉錯處」防錯挑戰（5 題）'}
          </span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* Wanted Trap Bounty Hunt (Top 3 Recurring Mistakes turned into 3-Hit Bounties!) */}
      {rankedMistakes.length > 0 && (
        <section id="wanted-bounties-section" className="mb-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#141E28]">
                <Crosshair className="h-4 w-4 text-[#BE123C]" />
                <span>
                  {language === 'en'
                    ? 'Wanted Trap Bounties (Neutralize Your Top Mistakes)'
                    : '錯題懸賞令（通緝你的高頻失分陷阱）'}
                </span>
              </h2>
              <p className="mt-0.5 text-xs text-[#526277]">
                {language === 'en'
                  ? `Solve ${BOUNTY_RULES.TARGET_HITS} targeted questions independently (or catch the trap in Spot the Trap) to claim +${BOUNTY_RULES.REWARD_COINS} Coins.`
                  : `於針對性重溫獨立答對 ${BOUNTY_RULES.TARGET_HITS} 題（或在「捉錯處」識破該陷阱），即獲 +${BOUNTY_RULES.REWARD_COINS} 金幣懸賞！`}
              </p>
            </div>
          </div>

          <div className="grid gap-3.5 md:grid-cols-3">
            {rankedMistakes.slice(0, 3).map(({ def, count }) => {
              const bounty = trapBounties[def.code];
              const hits = bounty?.hits ?? 0;
              const target = bounty?.target ?? BOUNTY_RULES.TARGET_HITS;
              const isNeutralized = Boolean(bounty?.clearedAt);
              const pct = Math.min(100, Math.round((hits / target) * 100));

              return (
                <article
                  key={`bounty-${def.code}`}
                  id={`wanted-bounty-${def.code}`}
                  className={`paper-card flex flex-col justify-between rounded-2xl border-2 p-4 ${
                    isNeutralized
                      ? 'border-[#0F766E] bg-[#ECFDF5]/45'
                      : 'border-[#FECDD3] bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                          isNeutralized
                            ? 'bg-[#0F766E] text-white'
                            : 'bg-[#FFF1F2] text-[#BE123C]'
                        }`}
                      >
                        {isNeutralized ? (
                          <>
                            <ShieldCheck className="h-3 w-3" />
                            <span>{language === 'en' ? 'Neutralized' : '已清除'}</span>
                          </>
                        ) : (
                          <>
                            <Crosshair className="h-3 w-3" />
                            <span>{language === 'en' ? 'Wanted' : '通緝中'}</span>
                          </>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#FFFBEB] px-2 py-0.5 font-mono-math text-[11px] font-extrabold text-[#B45309] border border-[#FDE68A]">
                        <Coins className="h-3 w-3" />+{BOUNTY_RULES.REWARD_COINS}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="font-mono-math text-xs font-extrabold text-[#BE123C]">
                        {def.code}
                      </span>
                      <span className="text-[11px] text-[#526277]">
                        ({count} {dict.occurrencesUnit})
                      </span>
                    </div>
                    <h3 className="mt-0.5 text-sm font-bold text-[#141E28]">
                      {language === 'en' ? def.enLabel : def.zhLabel}
                    </h3>

                    {/* 3-Hit Bounty Meter */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-[#3E4C5E]">
                          {language === 'en' ? 'Bounty Progress' : '清除進度'}
                        </span>
                        <span className="font-mono-math text-[#0F766E]">
                          {hits}/{target}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EFEDE6]">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isNeutralized ? 'bg-[#0F766E]' : 'bg-[#BE123C]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    id={`hunt-bounty-${def.code}`}
                    type="button"
                    onClick={() => handleLaunchDrill(def.nodeId, def.code)}
                    className={`mt-3.5 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      isNeutralized
                        ? 'border border-[#A7F3D0] bg-white text-[#0F766E] hover:bg-[#ECFDF5]'
                        : 'bg-[#BE123C] text-white hover:bg-[#9F1239]'
                    }`}
                  >
                    {isNeutralized ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{language === 'en' ? 'Keep Sharp (3 Qs)' : '保持手感（3 題）'}</span>
                      </>
                    ) : (
                      <>
                        <Crosshair className="h-3.5 w-3.5" />
                        <span>
                          {language === 'en' ? 'Hunt Trap (3-Q Drill)' : '出擊清剿（3 題特訓）'}
                        </span>
                      </>
                    )}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Personalized Top Recurring Mistake Patterns */}
      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#16202A]">
            <Target className="h-4 w-4 text-[#BE123C]" />
            <span>{dict.topMistakesHeading}</span>
          </h2>
          {mistakeLogs.length > 0 && (
            <span className="font-mono-math text-xs font-semibold text-[#64748B]">
              {mistakeLogs.length} {dict.occurrencesUnit}
            </span>
          )}
        </div>

        {rankedMistakes.length === 0 ? (
          <div className="paper-card rounded-2xl p-6 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-[#94A3B8]" />
            <h3 className="mt-2.5 text-sm font-bold text-[#16202A]">
              {dict.mistakeClinicEmptyTitle}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#64748B]">
              {dict.mistakeClinicEmptyDesc}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {rankedMistakes.slice(0, 6).map(({ def, count }) => {
              const node = SYLLABUS_NODE_MAP[def.nodeId];
              return (
                <article
                  key={def.code}
                  id={`clinic-top-${def.code}`}
                  className="paper-card flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="rounded-md bg-[#FFF1F2] px-2 py-0.5 font-mono-math text-xs font-extrabold text-[#BE123C]">
                          {def.code}
                        </span>
                        <span className="ml-2 text-[11px] font-semibold text-[#64748B]">
                          {node.shortTitle[language]}
                        </span>
                        <h3 className="mt-1.5 text-sm font-bold text-[#16202A]">
                          {language === 'en' ? def.enLabel : def.zhLabel}
                        </h3>
                      </div>
                      <span className="shrink-0 rounded-xl bg-[#16202A] px-2.5 py-1 font-mono-math text-xs font-bold text-white">
                        {count} {dict.occurrencesUnit}
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                      <MathText
                        text={language === 'en' ? def.enDescription : def.zhDescription}
                      />
                    </p>

                    <div className="mt-3 rounded-xl bg-[#F7F6F2] p-3 text-xs">
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                        {language === 'en' ? 'Remediation Strategy' : '補救關鍵'}
                      </div>
                      <p className="leading-relaxed text-[#16202A]">
                        <MathText text={def.remediationTip[language]} />
                      </p>
                      <div className="mt-2 border-t border-[#E4E1D9] pt-2 text-[#0F766E]">
                        <MathExpression latex={def.examplePitfallLatex} />
                      </div>
                    </div>
                  </div>

                  <button
                    id={`clinic-drill-${def.code}`}
                    type="button"
                    onClick={() => handleLaunchDrill(def.nodeId, def.code)}
                    className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
                  >
                    <span>{dict.drillThisNode}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Mistake Log Timeline */}
      {mistakeLogs.length > 0 && (
        <section className="mb-9">
          <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-[#16202A]">
            <Clock className="h-4 w-4 text-[#475569]" />
            <span>{dict.recentLogsHeading}</span>
          </h2>
          <div className="paper-card divide-y divide-[#F0EFE9] rounded-2xl">
            {mistakeLogs.slice(0, 8).map((entry) => {
              const def = MISTAKE_MAP[entry.code];
              return (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#FFF1F2] px-1.5 py-0.5 font-mono-math text-[11px] font-bold text-[#BE123C]">
                        {entry.code}
                      </span>
                      <span className="text-xs font-bold text-[#16202A]">
                        {language === 'en' ? def.enLabel : def.zhLabel}
                      </span>
                      <span className="font-mono-math text-[11px] text-[#64748B]">
                        T{entry.tier}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#475569]">
                      <MathText
                        text={
                          language === 'en' ? entry.questionPromptEn : entry.questionPromptZh
                        }
                      />
                    </p>
                  </div>
                  <div className="shrink-0 rounded-xl bg-[#F7F6F2] px-3 py-2 text-xs">
                    <div className="text-[10px] font-semibold text-[#64748B]">
                      {language === 'en' ? 'Expected' : '標準答案'}
                    </div>
                    <MathExpression latex={entry.canonicalLatex} className="text-[#0F766E]" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Complete 30-Code Bilingual Taxonomy Browser */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#16202A]">
            <BookOpen className="h-4 w-4 text-[#0F766E]" />
            <span>{dict.allTaxonomyHeading}</span>
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <Filter className="h-3.5 w-3.5" />
            <span>
              {filteredTaxonomy.length} / {MISTAKE_TAXONOMY.length}
            </span>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedNodeFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              selectedNodeFilter === 'all'
                ? 'bg-[#16202A] text-white'
                : 'border border-[#E4E1D9] bg-white text-[#475569] hover:border-[#94A3B8]'
            }`}
          >
            {dict.filterAllNodes}
          </button>
          {SYLLABUS_NODES.map((node) => (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedNodeFilter(node.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedNodeFilter === node.id
                  ? 'bg-[#0F766E] text-white'
                  : 'border border-[#E4E1D9] bg-white text-[#475569] hover:border-[#94A3B8]'
              }`}
            >
              {node.shortTitle[language]}
            </button>
          ))}
        </div>

        {/* 30-Code Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTaxonomy.map((item) => {
            const hitCount = mistakeLogs.filter((l) => l.code === item.code).length;
            return (
              <div
                key={item.code}
                className="paper-card rounded-2xl p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#F0EFE9] px-2 py-0.5 font-mono-math text-[11px] font-bold text-[#16202A]">
                      {item.code}
                    </span>
                    {hitCount > 0 && (
                      <span className="rounded-full bg-[#FFF1F2] px-2 py-0.5 font-mono-math text-[10px] font-bold text-[#BE123C]">
                        {hitCount} {dict.occurrencesUnit}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-xs font-extrabold text-[#16202A]">
                    {language === 'en' ? item.enLabel : item.zhLabel}
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#475569]">
                    <MathText
                      text={language === 'en' ? item.enDescription : item.zhDescription}
                    />
                  </p>
                </div>
                <div className="mt-3 rounded-lg bg-[#F7F6F2] px-2.5 py-1.5 text-xs text-[#0F766E] overflow-x-auto">
                  <MathExpression latex={item.examplePitfallLatex} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
