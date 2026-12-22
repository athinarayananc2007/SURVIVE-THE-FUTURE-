import React from 'react';
import {
  ArrowRight,
  Award,
  BatteryCharging,
  Briefcase,
  Globe2,
  Lightbulb,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ATTRIBUTE_META, BACKGROUNDS, STAGE_MAP } from '../data/lifeStages';
import { WORLD_ERAS } from '../data/worldConditions';
import { CAREER_MAP } from '../data/careers';
import { CharacterAvatar } from '../components/character/CharacterAvatar';
import { AttributeBar } from '../components/common/AttributeBar';
import { EventCard, OutcomeBanner } from '../components/events/EventCard';
import { formatCredits } from '../utils/format';

export const DashboardPage: React.FC = () => {
  const {
    game,
    setSection,
    chooseDecision,
    dismissOutcome,
    rest,
    advisorTips,
    triggerAIEvent,
    aiLoading,
  } = useGame();

  if (!game) return null;

  const stage = STAGE_MAP[game.stageId];
  const bg = BACKGROUNDS.find((b) => b.id === game.character.backgroundId);
  const era = WORLD_ERAS[game.world.era];
  const careerDef = game.career ? CAREER_MAP[game.career.careerId] : null;
  const stageProgressPct = Math.min(
    100,
    Math.round((game.stageEventsCompleted / stage.eventsRequired) * 100)
  );
  const recentDecisions = game.history.filter((h) => h.category === 'decision').slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top Row: Character Summary + World Status */}
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        {/* Character Summary */}
        <section className="panel flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <CharacterAvatar
              avatarId={game.character.avatarId}
              stageId={game.stageId}
              size={68}
            />
            <div>
              <p className="label-caps text-brand-blue">
                {stage.name} · Age {Math.floor(game.age)}
              </p>
              <h1 className="mt-0.5 font-display text-2xl font-semibold text-white">
                {game.character.name}
              </h1>
              <p className="mt-0.5 text-xs text-slate-400">
                {bg?.name}
                {careerDef && game.career
                  ? ` · ${careerDef.tiers.find((t) => t.level === game.career?.tierLevel)?.title ?? careerDef.title}`
                  : ` · ${stage.theme}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <button onClick={rest} className="btn-secondary px-3.5 py-2 text-xs">
              <BatteryCharging className="h-3.5 w-3.5 text-teal-300" />
              Rest
            </button>
            <button onClick={() => setSection('skills')} className="btn-secondary px-3.5 py-2 text-xs">
              <Sparkles className="h-3.5 w-3.5 text-brand-violet" />
              Skills
            </button>
            {game.completed && (
              <button onClick={() => setSection('report')} className="btn-primary px-3.5 py-2 text-xs">
                Final Report
              </button>
            )}
          </div>
        </section>

        {/* World Status */}
        <section className="panel flex flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="label-caps flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5" style={{ color: era.color }} />
                World Status · <span className="num text-slate-200">{game.world.year}</span>
              </p>
              <p className="mt-1 font-display text-base font-semibold text-white">{era.name}</p>
            </div>
            <button
              onClick={() => setSection('world')}
              className="text-xs font-medium text-brand-blue hover:text-blue-300"
            >
              Details →
            </button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line-subtle pt-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Tech</p>
              <p className="num text-sm font-semibold text-blue-300">
                {game.world.indices.technology}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Economy</p>
              <p className="num text-sm font-semibold text-emerald-300">
                {game.world.indices.economy}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Compete</p>
              <p className="num text-sm font-semibold text-amber-300">
                {game.world.indices.competition}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Main Split: Event & Decision Engine + Status Sidebar */}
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
            <div className="panel p-8 text-center">
              <h2 className="font-display text-xl font-semibold text-white">
                Life Journey Complete
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Review your final ending and full lifetime analytics in the Life Report.
              </p>
              <button onClick={() => setSection('report')} className="btn-primary mt-5">
                View Final Life Report <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Contextual Life Advisor */}
          {advisorTips.length > 0 && (
            <section className="panel p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="label-caps flex items-center gap-1.5 text-violet-300">
                  <Lightbulb className="h-3.5 w-3.5" /> Life Advisor
                </p>
                <span className="badge text-[10px]">
                  {advisorTips[0].source === 'ai' ? 'AI Assisted' : 'Contextual Engine'}
                </span>
              </div>
              <div className="mt-3 space-y-2.5">
                {advisorTips.map((tip) => (
                  <div
                    key={tip.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-line-subtle bg-surface px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-white">{tip.title}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{tip.message}</p>
                    </div>
                    {tip.actionHint && (
                      <button
                        onClick={() => {
                          if (tip.actionHint === 'Rest') rest();
                          else if (tip.actionHint === 'Skills') setSection('skills');
                          else if (tip.actionHint === 'Finance') setSection('finance');
                          else if (tip.actionHint === 'Career') setSection('career');
                          else if (tip.actionHint === 'Life Stage') setSection('life');
                        }}
                        className="shrink-0 text-[11px] font-medium text-brand-blue hover:text-blue-300"
                      >
                        {tip.actionHint} →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar: Player Status & Progress */}
        <div className="space-y-4">
          {/* Finances + Energy Snapshot */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setSection('finance')}
              className="panel p-4 text-left transition-colors hover:border-line-strong"
            >
              <div className="flex items-center justify-between text-slate-400">
                <span className="label-caps text-[10px]">Balance</span>
                <Wallet className="h-3.5 w-3.5 text-amber-400" />
              </div>
              <p className="num mt-2 text-lg font-semibold text-white">
                {formatCredits(game.funds)}
              </p>
              <p className="num mt-0.5 text-[11px] text-slate-400">
                Vault {formatCredits(game.savings)}
              </p>
            </button>

            <button
              onClick={() => setSection('achievements')}
              className="panel p-4 text-left transition-colors hover:border-line-strong"
            >
              <div className="flex items-center justify-between text-slate-400">
                <span className="label-caps text-[10px]">Achievements</span>
                <Award className="h-3.5 w-3.5 text-amber-400" />
              </div>
              <p className="num mt-2 text-lg font-semibold text-white">
                {game.unlockedAchievements.length}
                <span className="text-xs font-normal text-slate-500"> / 9</span>
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {game.completedProjectIds.length} projects done
              </p>
            </button>
          </div>

          {/* Stage Progress */}
          <section className="panel p-5">
            <div className="flex items-center justify-between">
              <p className="label-caps">Life Stage Progress</p>
              <span className="num text-xs text-slate-300">
                {game.stageEventsCompleted}/{stage.eventsRequired} events
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-brand-blue transition-all duration-500"
                style={{ width: `${stageProgressPct}%` }}
              />
            </div>
            <p className="mt-2.5 text-xs text-slate-400">{stage.description}</p>
            <div className="mt-3 flex items-center justify-between border-t border-line-subtle pt-3">
              <span className="text-[11px] text-slate-400">
                {game.pendingConsequences.length} future ripple
                {game.pendingConsequences.length === 1 ? '' : 's'} queued
              </span>
              <button
                onClick={() => setSection('life')}
                className="text-xs font-medium text-brand-blue hover:text-blue-300"
              >
                Open Stage →
              </button>
            </div>
          </section>

          {/* Player Attributes */}
          <section className="panel p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <p className="label-caps">Core Attributes</p>
              <button
                onClick={() => setSection('career')}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-white"
              >
                <Briefcase className="h-3 w-3" /> Career
              </button>
            </div>
            <div className="space-y-3">
              {ATTRIBUTE_META.map((meta) => (
                <AttributeBar
                  key={meta.key}
                  label={meta.label}
                  value={game.attributes[meta.key]}
                  color={meta.color}
                  description={meta.description}
                  compact
                />
              ))}
            </div>
          </section>

          {/* Recent Decisions */}
          {recentDecisions.length > 0 && (
            <section className="panel p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="label-caps">Recent Decisions</p>
                <button
                  onClick={() => setSection('history')}
                  className="text-[11px] font-medium text-brand-blue hover:text-blue-300"
                >
                  Timeline →
                </button>
              </div>
              <div className="space-y-2.5">
                {recentDecisions.map((entry) => (
                  <div key={entry.id} className="border-l-2 border-brand-blue/40 pl-3">
                    <p className="text-xs font-medium text-slate-200">{entry.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Age {entry.age} · {entry.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
