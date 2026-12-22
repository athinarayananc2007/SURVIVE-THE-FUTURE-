import React from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Cpu,
  GraduationCap,
  HeartHandshake,
  History,
  Layers,
  Lock,
  RefreshCw,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ACHIEVEMENTS } from '../data/achievements';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Layers,
  BookOpen,
  RefreshCw,
  Wallet,
  Cpu,
  Briefcase,
  GraduationCap,
  HeartHandshake,
};

export const AchievementsPage: React.FC = () => {
  const { game, setSection } = useGame();
  if (!game) return null;

  const unlockedMap = new Map(game.unlockedAchievements.map((u) => [u.id, u]));
  const pct = Math.round((unlockedMap.size / ACHIEVEMENTS.length) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label-caps text-amber-300">Milestones</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
            Achievements
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Earned automatically from verified gameplay actions, skill growth, and resilience.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSection('history')}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <History className="h-3.5 w-3.5" /> Timeline
          </button>
          <button
            onClick={() => setSection('achievements')}
            className="btn-primary px-3.5 py-2 text-xs"
          >
            <Award className="h-3.5 w-3.5" /> Achievements
          </button>
        </div>
      </div>

      {/* Progress Banner */}
      <div className="panel p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-200">
            {unlockedMap.size} of {ACHIEVEMENTS.length} Unlocked
          </span>
          <span className="num font-semibold text-amber-300">{pct}%</span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-amber-400 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = unlockedMap.get(ach.id);
          const Icon = ICON_MAP[ach.icon] ?? Award;
          return (
            <div
              key={ach.id}
              className={`panel flex flex-col justify-between p-5 ${
                unlocked
                  ? 'border-amber-400/40 bg-amber-400/[0.04]'
                  : 'opacity-70'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                      unlocked
                        ? 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                        : 'border-line-subtle bg-surface text-slate-500'
                    }`}
                  >
                    {unlocked ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  </div>
                  <span className="badge text-[10px]">{ach.category}</span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-white">{ach.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{ach.description}</p>
              </div>

              <div className="mt-4 border-t border-line-subtle pt-3 text-[11px]">
                {unlocked ? (
                  <span className="num text-amber-300">
                    Unlocked in {unlocked.year} · Age {unlocked.age}
                  </span>
                ) : (
                  <span className="text-slate-500">Locked</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
