import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Sparkles, CheckCircle2 } from 'lucide-react';
import { AttributeKey, DecisionOutcome, LifeEventDef } from '../../types/game';
import { ATTRIBUTE_MAP } from '../../data/lifeStages';
import { formatCredits } from '../../utils/format';

interface EventCardProps {
  event: LifeEventDef;
  onChoose: (choiceId: string) => void;
  disabled?: boolean;
  onGenerateAI?: () => void;
  aiLoading?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onChoose,
  disabled = false,
  onGenerateAI,
  aiLoading = false,
}) => {
  return (
    <motion.div
      key={event.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="panel-elevated overflow-hidden"
    >
      <div className="border-b border-line-subtle bg-white/[0.015] px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge border-brand-blue/30 bg-brand-blue/10 text-blue-300">
              {event.category}
            </span>
            {event.isAIGenerated && (
              <span className="badge border-brand-violet/35 bg-brand-violet/10 text-violet-300">
                <Sparkles className="h-3 w-3" /> Dynamic Event
              </span>
            )}
          </div>
          {onGenerateAI && (
            <button
              onClick={onGenerateAI}
              disabled={aiLoading || disabled}
              className="btn-ghost px-2.5 py-1 text-xs text-violet-300 hover:text-violet-200"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {aiLoading ? 'Synthesizing...' : 'Generate AI Scenario'}
            </button>
          )}
        </div>
        <h2 className="mt-3 font-display text-xl font-semibold text-white sm:text-2xl">
          {event.title}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
          {event.description}
        </p>
      </div>

      <div className="grid gap-3 p-5 sm:p-6">
        <p className="label-caps">Choose Your Decision</p>
        {event.choices.map((choice, idx) => {
          const letter = String.fromCharCode(65 + idx);
          return (
            <button
              key={choice.id}
              onClick={() => onChoose(choice.id)}
              disabled={disabled}
              className="group flex w-full items-start justify-between gap-4 rounded-xl border border-line-subtle bg-surface-card p-4 text-left transition-all hover:border-brand-blue/50 hover:bg-surface-hover disabled:opacity-50"
            >
              <div className="flex items-start gap-3.5">
                <span className="num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line-strong bg-white/[0.04] text-xs font-semibold text-slate-300 group-hover:border-brand-blue/50 group-hover:text-white">
                  {letter}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{choice.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {choice.summary}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {Object.entries(choice.attributeChanges).map(([k, v]) => {
                      if (!v) return null;
                      const meta = ATTRIBUTE_MAP[k as AttributeKey];
                      return (
                        <span
                          key={k}
                          className={`num rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            v > 0
                              ? 'bg-emerald-500/10 text-emerald-300'
                              : 'bg-rose-500/10 text-rose-300'
                          }`}
                        >
                          {meta ? meta.shortLabel : k} {v > 0 ? `+${v}` : v}
                        </span>
                      );
                    })}
                    {choice.fundsDelta !== undefined && choice.fundsDelta !== 0 && (
                      <span
                        className={`num rounded px-1.5 py-0.5 text-[10px] font-medium ${
                          choice.fundsDelta > 0
                            ? 'bg-amber-500/10 text-amber-300'
                            : 'bg-rose-500/10 text-rose-300'
                        }`}
                      >
                        {formatCredits(choice.fundsDelta, true)}
                      </span>
                    )}
                    {choice.delayedConsequence && (
                      <span className="inline-flex items-center gap-1 rounded bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-300">
                        <Clock className="h-2.5 w-2.5" /> Future ripple
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-blue" />
            </button>
          );
        })}
      </div>
    </motion.div>
  );
};

export const OutcomeBanner: React.FC<{
  outcome: DecisionOutcome;
  onContinue: () => void;
}> = ({ outcome, onContinue }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel border-emerald-500/30 bg-emerald-500/[0.04] p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <p className="label-caps text-emerald-300">Decision Outcome · Age {outcome.age}</p>
            <h3 className="mt-1 text-sm font-semibold text-white">
              {outcome.eventTitle} — <span className="text-slate-300">{outcome.choiceLabel}</span>
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{outcome.outcomeText}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Object.entries(outcome.attributeChanges).map(([k, v]) => {
                if (!v) return null;
                const meta = ATTRIBUTE_MAP[k as AttributeKey];
                return (
                  <span
                    key={k}
                    className={`num rounded px-2 py-0.5 text-[11px] font-medium ${
                      v > 0
                        ? 'bg-emerald-500/15 text-emerald-200'
                        : 'bg-rose-500/15 text-rose-200'
                    }`}
                  >
                    {meta ? meta.label : k} {v > 0 ? `+${v}` : v}
                  </span>
                );
              })}
              {outcome.fundsDelta !== 0 && (
                <span className="num rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-200">
                  {formatCredits(outcome.fundsDelta, true)}
                </span>
              )}
              {outcome.unlockedOpportunity && (
                <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[11px] font-medium text-blue-200">
                  Unlocked: {outcome.unlockedOpportunity}
                </span>
              )}
              {outcome.scheduledConsequenceTitle && (
                <span className="rounded bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-200">
                  Future Ripple Queued: {outcome.scheduledConsequenceTitle}
                </span>
              )}
            </div>
          </div>
        </div>
        <button onClick={onContinue} className="btn-secondary shrink-0 px-3.5 py-2 text-xs">
          Next Event
        </button>
      </div>
    </motion.div>
  );
};
