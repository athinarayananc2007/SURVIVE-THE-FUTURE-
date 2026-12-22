import React from 'react';
import { Award, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { calculateEnding } from '../engine/endingEngine';
import { ATTRIBUTE_META } from '../data/lifeStages';
import { ENDING_LIST } from '../data/endings';
import { ACHIEVEMENT_MAP } from '../data/achievements';
import { AttributeBar } from '../components/common/AttributeBar';
import { CharacterAvatar } from '../components/character/CharacterAvatar';
import { formatCredits } from '../utils/format';

export const FinalReportPage: React.FC = () => {
  const { game, setSection } = useGame();
  if (!game) return null;

  const result = game.endingResult ?? calculateEnding(game);
  const netWorth = game.funds + game.savings - game.debt;
  const maxEndingScore = Math.max(1, ...Object.values(result.scores));
  const majorDecisions = game.history.filter((h) => h.category === 'decision').slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="panel-elevated flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <CharacterAvatar
            avatarId={game.character.avatarId}
            stageId="later_life"
            size={76}
          />
          <div>
            <p className="label-caps" style={{ color: result.ending.accent }}>
              Final Life Report · {result.ending.title}
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
              {game.character.name}
            </h1>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-400">
              {result.reflection}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <div className="flex items-baseline gap-2">
            <Trophy className="h-5 w-5" style={{ color: result.ending.accent }} />
            <span className="num text-3xl font-bold text-white">{result.lifeScore}</span>
            <span className="num text-xs text-slate-400">/ 100</span>
          </div>
          <button
            onClick={() => setSection('new_life')}
            className="btn-primary px-4 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Live Another Life
          </button>
        </div>
      </section>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="panel p-4">
          <p className="label-caps text-[10px]">Years Lived</p>
          <p className="num mt-1 text-xl font-semibold text-white">{Math.floor(game.age)}</p>
          <p className="num text-[11px] text-slate-400">2026 – {game.world.year}</p>
        </div>
        <div className="panel p-4">
          <p className="label-caps text-[10px]">Final Net Worth</p>
          <p className="num mt-1 text-xl font-semibold text-emerald-300">
            {formatCredits(Math.max(0, netWorth))}
          </p>
          <p className="num text-[11px] text-slate-400">Vault {formatCredits(game.savings)}</p>
        </div>
        <div className="panel p-4">
          <p className="label-caps text-[10px]">Decisions & Projects</p>
          <p className="num mt-1 text-xl font-semibold text-blue-300">
            {game.completedEventIds.length}
            <span className="text-xs font-normal text-slate-500">
              {' '}
              / {game.completedProjectIds.length} proj
            </span>
          </p>
          <p className="num text-[11px] text-slate-400">
            Innovation {game.innovationScore}
          </p>
        </div>
        <div className="panel p-4">
          <p className="label-caps text-[10px]">Achievements</p>
          <p className="num mt-1 text-xl font-semibold text-amber-300">
            {game.unlockedAchievements.length} / 9
          </p>
          <p className="text-[11px] text-slate-400">Milestones earned</p>
        </div>
      </div>

      {/* Highlights + Ending Affinity Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="panel space-y-4 p-6">
          <p className="label-caps flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-brand-blue" /> Journey Highlights
          </p>
          <ul className="space-y-2.5 text-sm text-slate-200">
            {result.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5">
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: result.ending.accent }}
                />
                {h}
              </li>
            ))}
          </ul>

          <div className="border-t border-line-subtle pt-4">
            <p className="label-caps mb-3">Final Attribute Profile</p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {ATTRIBUTE_META.map((m) => (
                <AttributeBar
                  key={m.key}
                  label={m.label}
                  value={game.attributes[m.key]}
                  color={m.color}
                  compact
                />
              ))}
            </div>
          </div>
        </section>

        <section className="panel space-y-4 p-6">
          <p className="label-caps">All 5 Ending Affinities</p>
          <div className="space-y-3.5">
            {ENDING_LIST.map((end) => {
              const score = result.scores[end.id];
              const isWinner = end.id === result.ending.id;
              const pct = Math.round((score / maxEndingScore) * 100);
              return (
                <div key={end.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className={isWinner ? 'font-semibold text-white' : 'text-slate-300'}>
                      {end.title} {isWinner && '· Earned'}
                    </span>
                    <span className="num text-slate-300">{score} pts</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: end.accent }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-line-subtle pt-4">
            <p className="label-caps mb-2.5 flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-amber-300" /> Achievements Earned
            </p>
            {game.unlockedAchievements.length === 0 ? (
              <p className="text-xs text-slate-500">No achievements unlocked in this run.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {game.unlockedAchievements.map((u) => (
                  <span
                    key={u.id}
                    className="badge border-amber-400/30 bg-amber-400/10 text-amber-200"
                  >
                    {ACHIEVEMENT_MAP[u.id]?.title ?? u.id}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Key Turning Points */}
      {majorDecisions.length > 0 && (
        <section className="panel p-6">
          <p className="label-caps mb-4">Key Turning Points</p>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {majorDecisions.map((d) => (
              <div
                key={d.id}
                className="rounded-xl border border-line-subtle bg-surface p-4"
              >
                <p className="num text-[10px] text-slate-400">
                  {d.year} · Age {d.age}
                </p>
                <h3 className="mt-1 text-xs font-semibold text-white">{d.title}</h3>
                <p className="mt-1 text-xs text-blue-300">{d.description}</p>
                {d.outcome && (
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                    {d.outcome}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
