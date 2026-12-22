import React, { useState } from 'react';
import { BookOpen, Cpu, Lock, CheckCircle2, Sparkles, Briefcase, HeartHandshake } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SKILL_MAP, SKILLS } from '../data/skills';
import { SkillBranch } from '../types/game';
import { canUnlockOrUpgradeSkill } from '../engine/progressionEngine';
import { formatCredits } from '../utils/format';

const BRANCH_META: {
  id: SkillBranch;
  label: string;
  description: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'technology',
    label: 'Technology',
    description: 'Engineering systems, cloud platforms, AI, and security.',
    accent: '#4F8EF7',
    icon: Cpu,
  },
  {
    id: 'professional',
    label: 'Professional',
    description: 'Leadership, collaboration, analysis, and execution.',
    accent: '#34D399',
    icon: Briefcase,
  },
  {
    id: 'life',
    label: 'Life Skills',
    description: 'Financial clarity, adaptability, creativity, and judgment.',
    accent: '#A78BFA',
    icon: HeartHandshake,
  },
];

export const SkillTreePage: React.FC = () => {
  const { game, learnSkill, setSection } = useGame();
  const [activeBranch, setActiveBranch] = useState<SkillBranch>('technology');

  if (!game) return null;

  const branchSkills = SKILLS.filter((s) => s.branch === activeBranch);
  const totalLevels = Object.values(game.skills).reduce((sum, s) => sum + s.level, 0);

  return (
    <div className="space-y-6">
      {/* Header + Sub-nav to Learning Center */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label-caps text-brand-violet">Capabilities & Progression</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
            Skill Tree
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Unlock prerequisites, invest credits and energy, and qualify for stronger careers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSection('skills')}
            className="btn-primary px-3.5 py-2 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" /> Skill Tree
          </button>
          <button
            onClick={() => setSection('learning')}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <BookOpen className="h-3.5 w-3.5" /> Learning & Projects
          </button>
        </div>
      </div>

      {/* Resource Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="panel p-4">
          <p className="label-caps text-[10px]">Total Skill Levels</p>
          <p className="num mt-1 text-xl font-semibold text-white">
            {totalLevels}
            <span className="text-xs font-normal text-slate-500"> / {SKILLS.length * 3}</span>
          </p>
        </div>
        <div className="panel p-4">
          <p className="label-caps text-[10px]">Available Credits</p>
          <p className="num mt-1 text-xl font-semibold text-amber-300">
            {formatCredits(game.funds)}
          </p>
        </div>
        <div className="panel p-4">
          <p className="label-caps text-[10px]">Available Energy</p>
          <p className="num mt-1 text-xl font-semibold text-teal-300">
            {game.attributes.energy}
          </p>
        </div>
      </div>

      {/* Branch Selector Tabs */}
      <div className="grid gap-3 md:grid-cols-3">
        {BRANCH_META.map((b) => {
          const Icon = b.icon;
          const active = activeBranch === b.id;
          const count = SKILLS.filter((s) => s.branch === b.id).reduce(
            (sum, s) => sum + (game.skills[s.id]?.level ?? 0),
            0
          );
          return (
            <button
              key={b.id}
              onClick={() => setActiveBranch(b.id)}
              className={`panel flex items-start gap-3 p-4 text-left transition-all ${
                active
                  ? 'border-brand-blue bg-brand-blue/[0.08]'
                  : 'hover:border-line-strong hover:bg-surface-elevated'
              }`}
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-subtle bg-surface"
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">{b.label}</p>
                  <span className="num text-xs text-slate-400">{count} lv</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">{b.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Tiered Skill Nodes */}
      <div className="space-y-6">
        {([1, 2, 3] as const).map((tier) => {
          const nodes = branchSkills.filter((s) => s.tier === tier);
          if (nodes.length === 0) return null;
          return (
            <div key={tier} className="space-y-3">
              <p className="label-caps">
                Tier {tier} · {tier === 1 ? 'Foundations' : tier === 2 ? 'Applied Mastery' : 'Frontier Specialization'}
              </p>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {nodes.map((skill) => {
                  const prog = game.skills[skill.id] ?? { level: 0, xp: 0 };
                  const check = canUnlockOrUpgradeSkill(game, skill);
                  const prereqsMet = skill.prerequisites.every(
                    (pid) => (game.skills[pid]?.level ?? 0) >= 1
                  );
                  const isMax = prog.level >= skill.maxLevel;

                  return (
                    <div
                      key={skill.id}
                      className={`panel flex flex-col justify-between p-5 transition-colors ${
                        prog.level > 0
                          ? 'border-brand-blue/35 bg-surface-elevated'
                          : !prereqsMet
                            ? 'opacity-70'
                            : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-white">{skill.name}</h3>
                          <span className="num badge text-[10px]">
                            Lv.{prog.level}/{skill.maxLevel}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                          {skill.description}
                        </p>

                        {/* XP Progress Bar */}
                        {!isMax && prog.xp > 0 && (
                          <div className="mt-3">
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>Learning XP</span>
                              <span className="num">{prog.xp}/100</span>
                            </div>
                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                              <div
                                className="h-full rounded-full bg-brand-violet"
                                style={{ width: `${Math.min(100, prog.xp)}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {skill.prerequisites.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {skill.prerequisites.map((pid) => {
                              const met = (game.skills[pid]?.level ?? 0) >= 1;
                              return (
                                <span
                                  key={pid}
                                  className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                                    met
                                      ? 'bg-emerald-500/10 text-emerald-300'
                                      : 'bg-white/[0.05] text-slate-400'
                                  }`}
                                >
                                  {met ? (
                                    <CheckCircle2 className="h-2.5 w-2.5" />
                                  ) : (
                                    <Lock className="h-2.5 w-2.5" />
                                  )}
                                  {SKILL_MAP[pid]?.name ?? pid}
                                </span>
                              );
                            })}
                          </div>
                        )}

                        <p className="mt-3 text-[11px] text-blue-300/90">{skill.unlocksText}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-line-subtle pt-3">
                        <div className="num text-[11px] text-slate-400">
                          {isMax ? (
                            <span className="text-emerald-300">Mastered</span>
                          ) : (
                            <>
                              <span className="text-amber-300">{formatCredits(check.cost)}</span> ·{' '}
                              <span className="text-teal-300">-{skill.energyCost} ENG</span>
                            </>
                          )}
                        </div>
                        <button
                          onClick={() => learnSkill(skill)}
                          disabled={!check.ok}
                          title={check.reason}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          {isMax ? 'Maxed' : prog.level === 0 ? 'Learn' : 'Upgrade'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
