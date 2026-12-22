import React from 'react';
import { ArrowUpRight, Briefcase, CheckCircle2, Lock, TrendingUp } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CAREER_MAP, CAREERS } from '../data/careers';
import { SKILL_MAP } from '../data/skills';
import { canJoinCareer } from '../engine/progressionEngine';
import { formatCredits } from '../utils/format';

export const CareerPage: React.FC = () => {
  const { game, enterCareer, promoteCareer } = useGame();
  if (!game) return null;

  const activeDef = game.career ? CAREER_MAP[game.career.careerId] : null;
  const activeTier =
    activeDef && game.career
      ? activeDef.tiers.find((t) => t.level === game.career?.tierLevel)
      : null;
  const nextTier =
    activeDef && game.career
      ? activeDef.tiers.find((t) => t.level === game.career!.tierLevel + 1)
      : null;

  const readiness = game.career
    ? Math.round(
        (game.attributes.knowledge +
          game.attributes.technicalSkills +
          game.attributes.communication +
          game.attributes.adaptability +
          game.attributes.confidence) /
          5 +
          game.career.yearsInRole * 2.5 +
          game.completedProjectIds.length * 3
      )
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <p className="label-caps text-emerald-300">Career & Opportunities</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
          Professional Pathways
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Careers unlock dynamically from your actual skill levels, attributes, and life stage.
        </p>
      </div>

      {/* Active Career Card */}
      {game.career && activeDef && activeTier ? (
        <section className="panel border-brand-blue/40 bg-brand-blue/[0.05] p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="label-caps text-blue-300">
                Active Career · {activeDef.field} · Tier {activeTier.level}/4
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-white">
                {activeTier.title}
              </h2>
              <p className="num mt-1 text-sm text-slate-300">
                Salary: <span className="font-semibold text-emerald-300">{formatCredits(game.career.salary)}</span> / cycle · Tenure:{' '}
                {game.career.yearsInRole.toFixed(1)} yrs
              </p>
            </div>

            {nextTier ? (
              <div className="flex flex-col items-start gap-2 sm:items-end">
                <p className="num text-xs text-slate-300">
                  Promotion Readiness:{' '}
                  <span
                    className={
                      readiness >= nextTier.minScore ? 'text-emerald-300' : 'text-amber-300'
                    }
                  >
                    {readiness} / {nextTier.minScore}
                  </span>
                </p>
                <button
                  onClick={promoteCareer}
                  className="btn-primary px-4 py-2 text-xs"
                >
                  <TrendingUp className="h-3.5 w-3.5" />
                  Apply for {nextTier.title}
                </button>
              </div>
            ) : (
              <span className="badge border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Pinnacle Tier Reached
              </span>
            )}
          </div>
        </section>
      ) : (
        <section className="panel p-5">
          <div className="flex items-center gap-3 text-slate-300">
            <Briefcase className="h-5 w-5 text-slate-400" />
            <p className="text-sm">
              {game.stageId === 'childhood' || game.stageId === 'teenage'
                ? 'Professional careers open once you enter Higher Education or Early Career. Build foundational skills now!'
                : 'You do not currently hold an active career role. Meet a career’s requirements below to apply.'}
            </p>
          </div>
        </section>
      )}

      {/* 8 Career Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {CAREERS.map((career) => {
          const check = canJoinCareer(game, career.id);
          const isCurrent = game.career?.careerId === career.id;
          const eraDemand = career.preferredWorldEras.includes(game.world.era);

          return (
            <div
              key={career.id}
              className={`panel flex flex-col justify-between p-5 ${
                isCurrent ? 'border-brand-blue/50 bg-surface-elevated' : ''
              }`}
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="label-caps text-[10px]" style={{ color: career.accent }}>
                      {career.field}
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-semibold text-white">
                      {career.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {eraDemand && (
                      <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                        +15% Era Demand
                      </span>
                    )}
                    <span className="num badge text-[10px]">
                      {formatCredits(career.baseSalary)} base
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {career.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {Object.entries(career.requiredSkills).map(([sid, lv]) => {
                    const met = (game.skills[sid]?.level ?? 0) >= lv;
                    return (
                      <span
                        key={sid}
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-medium ${
                          met
                            ? 'bg-emerald-500/10 text-emerald-300'
                            : 'bg-white/[0.04] text-slate-400'
                        }`}
                      >
                        {met ? (
                          <CheckCircle2 className="h-2.5 w-2.5" />
                        ) : (
                          <Lock className="h-2.5 w-2.5" />
                        )}
                        {SKILL_MAP[sid]?.name ?? sid} Lv.{lv}
                      </span>
                    );
                  })}
                  {Object.entries(career.requiredAttributes).map(([ak, val]) => {
                    const met =
                      game.attributes[ak as keyof typeof game.attributes] >= (val ?? 0);
                    return (
                      <span
                        key={ak}
                        className={`num rounded px-2 py-0.5 text-[10px] font-medium ${
                          met
                            ? 'bg-blue-500/10 text-blue-300'
                            : 'bg-white/[0.04] text-slate-400'
                        }`}
                      >
                        {ak.replace(/([A-Z])/g, ' $1')} {val}+
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-line-subtle pt-3">
                <span className="text-[11px] text-slate-500">
                  {isCurrent ? 'Current Role' : check.ok ? 'Qualified' : check.reason}
                </span>
                <button
                  onClick={() => enterCareer(career.id)}
                  disabled={!check.ok || isCurrent}
                  className={isCurrent ? 'btn-ghost px-3 py-1.5 text-xs text-blue-300' : 'btn-secondary px-3 py-1.5 text-xs'}
                >
                  {isCurrent ? 'Active' : game.career ? 'Switch' : 'Apply'}
                  {!isCurrent && <ArrowUpRight className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
