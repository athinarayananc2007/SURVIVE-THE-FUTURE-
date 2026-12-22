import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  Sparkles,
  X,
} from 'lucide-react';
import { NPCDef } from '../../data/worldLayout';
import { useGame } from '../../context/GameContext';
import { ATTRIBUTE_MAP } from '../../data/lifeStages';
import { AttributeKey, NavSection } from '../../types/game';
import { formatCredits } from '../../utils/format';

interface NPCDialogueModalProps {
  npc: NPCDef;
  onClose: () => void;
  onOpenManagement: (tab: NavSection) => void;
}

export const NPCDialogueModal: React.FC<NPCDialogueModalProps> = ({
  npc,
  onClose,
  onOpenManagement,
}) => {
  const {
    game,
    chooseDecision,
    dismissOutcome,
    advisorTips,
    triggerAIEvent,
    aiLoading,
  } = useGame();

  if (!game) return null;

  const activeEvent = game.currentEvent;

  const handleChoice = (choiceId: string) => {
    chooseDecision(choiceId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 backdrop-blur-sm sm:items-center">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.2 }}
        className="panel-elevated w-full max-w-2xl overflow-hidden border-line-strong"
      >
        {/* NPC Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line-subtle bg-white/[0.02] px-6 py-4">
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold text-white"
              style={{
                borderColor: `${npc.accentColor}70`,
                backgroundColor: `${npc.accentColor}20`,
              }}
            >
              {npc.name
                .split(' ')
                .map((p) => p[0])
                .slice(0, 2)
                .join('')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-semibold text-white">{npc.name}</h2>
                <span
                  className="rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{
                    color: npc.accentColor,
                    backgroundColor: `${npc.accentColor}1F`,
                  }}
                >
                  {npc.role}
                </span>
              </div>
              <p className="text-xs text-slate-400">{npc.locationLabel}</p>
            </div>
          </div>

          <button onClick={onClose} className="btn-ghost p-1.5" aria-label="Close dialogue">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[72vh] space-y-5 overflow-y-auto p-6">
          {/* Greeting */}
          <div className="rounded-xl border border-line-subtle bg-surface p-4">
            <p className="text-sm leading-relaxed text-slate-200">“{npc.greeting}”</p>
            <p className="mt-1.5 text-[11px] text-slate-500">{npc.personality}</p>
          </div>

          {/* Decision Outcome Feedback */}
          {game.lastOutcome && (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/[0.06] p-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-emerald-300">
                    Outcome — {game.lastOutcome.choiceLabel}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-200">
                    {game.lastOutcome.outcomeText}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {Object.entries(game.lastOutcome.attributeChanges).map(([k, v]) => {
                      if (!v) return null;
                      const meta = ATTRIBUTE_MAP[k as AttributeKey];
                      return (
                        <span
                          key={k}
                          className={`num rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            v > 0 ? 'bg-emerald-500/15 text-emerald-200' : 'bg-rose-500/15 text-rose-200'
                          }`}
                        >
                          {meta ? meta.shortLabel : k} {v > 0 ? `+${v}` : v}
                        </span>
                      );
                    })}
                    {game.lastOutcome.fundsDelta !== 0 && (
                      <span className="num rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                        {formatCredits(game.lastOutcome.fundsDelta, true)}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={dismissOutcome}
                  className="text-[11px] text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Connected Decision Event */}
          {activeEvent && !game.completed && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="label-caps text-blue-300">
                  Active Life Decision · {activeEvent.category}
                </p>
                <button
                  onClick={() => void triggerAIEvent()}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-300 hover:text-violet-200"
                >
                  <Sparkles className="h-3 w-3" />
                  {aiLoading ? 'Generating...' : 'New AI Scenario'}
                </button>
              </div>

              <div className="rounded-xl border border-brand-blue/30 bg-brand-blue/[0.04] p-4">
                <h3 className="font-display text-base font-semibold text-white">
                  {activeEvent.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {activeEvent.description}
                </p>
              </div>

              <div className="space-y-2">
                {activeEvent.choices.map((choice, idx) => (
                  <button
                    key={choice.id}
                    onClick={() => handleChoice(choice.id)}
                    className="group flex w-full items-start justify-between gap-3 rounded-xl border border-line-subtle bg-surface p-3.5 text-left transition-colors hover:border-brand-blue/50 hover:bg-surface-hover"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">
                        {String.fromCharCode(65 + idx)}. {choice.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">{choice.summary}</p>
                    </div>
                    <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 group-hover:text-brand-blue" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mentor Tip Preview */}
          {(npc.role === 'Mentor' || npc.role === 'Teacher') && advisorTips.length > 0 && (
            <div className="rounded-xl border border-line-subtle bg-surface p-3.5">
              <p className="label-caps mb-1.5 flex items-center gap-1.5 text-teal-300">
                <Lightbulb className="h-3 w-3" /> Contextual Advice
              </p>
              <p className="text-xs text-slate-300">
                <strong className="text-white">{advisorTips[0].title}:</strong>{' '}
                {advisorTips[0].message}
              </p>
            </div>
          )}

          {/* Role-Specific Action Shortcuts */}
          <div className="flex flex-wrap items-center gap-2 border-t border-line-subtle pt-4">
            {(npc.role === 'Recruiter' || npc.role === 'Manager' || npc.role === 'Colleague') && (
              <button
                onClick={() => onOpenManagement('career')}
                className="btn-secondary px-3.5 py-2 text-xs"
              >
                <Briefcase className="h-3.5 w-3.5 text-blue-300" />
                Open Career Opportunities
              </button>
            )}
            {(npc.role === 'Teacher' || npc.role === 'Student' || npc.role === 'Mentor') && (
              <button
                onClick={() => onOpenManagement('skills')}
                className="btn-secondary px-3.5 py-2 text-xs"
              >
                <GraduationCap className="h-3.5 w-3.5 text-violet-300" />
                Open Skill Tree
              </button>
            )}
            <button onClick={onClose} className="btn-ghost ml-auto text-xs">
              Back to City
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
