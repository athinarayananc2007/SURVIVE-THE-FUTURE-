import React from 'react';
import {
  BatteryCharging,
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lock,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LIFE_STAGES, SPECIALIZATIONS, STAGE_MAP, STAGE_ORDER } from '../data/lifeStages';
import { EventCard, OutcomeBanner } from '../components/events/EventCard';
import { formatCredits } from '../utils/format';

export const LifeStagePage: React.FC = () => {
  const {
    game,
    setSection,
    chooseDecision,
    dismissOutcome,
    chooseSpecialization,
    rest,
    triggerAIEvent,
    aiLoading,
  } = useGame();

  if (!game) return null;

  const currentStage = STAGE_MAP[game.stageId];
  const currentIdx = STAGE_ORDER.indexOf(game.stageId);
  const canPickSpec = game.stageId === 'higher_ed' && !game.character.specialization;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label-caps text-brand-blue">Life Stage Journey</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
            {currentStage.name}{' '}
            <span className="text-lg font-normal text-slate-400">
              (Age {currentStage.ageRange[0]}–{currentStage.ageRange[1]})
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {currentStage.theme} — {currentStage.description}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={rest} className="btn-secondary px-3.5 py-2 text-xs">
            <BatteryCharging className="h-3.5 w-3.5 text-teal-300" /> Rest (+Energy)
          </button>
          <button onClick={() => setSection('career')} className="btn-secondary px-3.5 py-2 text-xs">
            <Briefcase className="h-3.5 w-3.5 text-brand-blue" /> Career
          </button>
        </div>
      </div>

      {/* 6-Stage Progression Rail */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {LIFE_STAGES.map((st, idx) => {
          const isPast = idx < currentIdx || game.completed;
          const isCurrent = idx === currentIdx && !game.completed;
          return (
            <div
              key={st.id}
              className={`rounded-xl border p-3 transition-colors ${
                isCurrent
                  ? 'border-brand-blue bg-brand-blue/10'
                  : isPast
                    ? 'border-emerald-500/30 bg-emerald-500/[0.04]'
                    : 'border-line-subtle bg-surface-card opacity-65'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="num text-[10px] font-medium text-slate-400">
                  {st.ageRange[0]}–{st.ageRange[1]}
                </span>
                {isPast ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                ) : !isCurrent ? (
                  <Lock className="h-3 w-3 text-slate-500" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-brand-blue" />
                )}
              </div>
              <p className="mt-1.5 text-xs font-semibold text-white">{st.shortName}</p>
              <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-400">{st.theme}</p>
            </div>
          );
        })}
      </div>

      {/* Higher Education Specialization Selector */}
      {canPickSpec && (
        <section className="panel border-brand-violet/40 bg-brand-violet/[0.04] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="label-caps flex items-center gap-1.5 text-violet-300">
                <GraduationCap className="h-3.5 w-3.5" /> Higher Education Choice
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold text-white">
                Select Your Specialization
              </h2>
            </div>
            <span className="num text-xs text-slate-300">
              Balance: {formatCredits(game.funds)}
            </span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SPECIALIZATIONS.map((spec) => (
              <div
                key={spec.id}
                className="flex flex-col justify-between rounded-xl border border-line-subtle bg-surface-card p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">{spec.name}</h3>
                    <span className="num text-[11px] font-medium text-amber-300">
                      {formatCredits(spec.tuition)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{spec.description}</p>
                </div>
                <button
                  onClick={() => chooseSpecialization(spec.id)}
                  className="btn-secondary mt-4 w-full py-1.5 text-xs"
                >
                  Declare Major
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Content Split */}
      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        <div className="space-y-4">
          {game.lastOutcome && (
            <OutcomeBanner outcome={game.lastOutcome} onContinue={dismissOutcome} />
          )}
          {game.currentEvent && !game.completed ? (
            <EventCard
              event={game.currentEvent}
              onChoose={chooseDecision}
              onGenerateAI={() => void triggerAIEvent()}
              aiLoading={aiLoading}
            />
          ) : (
            <div className="panel p-6 text-center">
              <p className="text-sm text-slate-300">All life stages completed.</p>
              <button onClick={() => setSection('report')} className="btn-primary mt-4">
                Open Final Report
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <section className="panel p-5">
            <p className="label-caps">Stage Milestones</p>
            <ul className="mt-3 space-y-2.5 text-xs text-slate-300">
              {currentStage.milestones.map((m) => (
                <li key={m} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue" />
                  {m}
                </li>
              ))}
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-line-subtle pt-4">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Cycle Income</p>
                <p className="num text-sm font-semibold text-emerald-300">
                  {formatCredits(game.career ? game.career.salary : currentStage.allowanceOrBaseIncome)}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-400">Living Cost</p>
                <p className="num text-sm font-semibold text-rose-300">
                  {formatCredits(currentStage.livingExpensePerCycle)}
                </p>
              </div>
            </div>
          </section>

          <section className="panel p-5">
            <p className="label-caps flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-brand-violet" /> Pending Future Ripples
            </p>
            {game.pendingConsequences.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                No delayed consequences queued right now. Major choices with a{' '}
                <span className="text-violet-300">Future ripple</span> badge echo here.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {game.pendingConsequences.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-brand-violet/25 bg-brand-violet/[0.05] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-white">{c.title}</p>
                      <span className="num text-[10px] text-violet-300">
                        in {c.turnsRemaining} turn{c.turnsRemaining === 1 ? '' : 's'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      From: {c.sourceEventTitle}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
