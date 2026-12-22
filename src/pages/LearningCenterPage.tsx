import React from 'react';
import { BookOpen, CheckCircle2, Layers, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LEARNING_ACTIVITIES, PROJECTS } from '../data/skills';
import { canStartProject } from '../engine/progressionEngine';
import { STAGE_MAP } from '../data/lifeStages';
import { formatCredits } from '../utils/format';

export const LearningCenterPage: React.FC = () => {
  const { game, setSection, runLearning, runProject } = useGame();
  if (!game) return null;

  const availableLearning = LEARNING_ACTIVITIES.filter((a) => a.stages.includes(game.stageId));
  const stageName = STAGE_MAP[game.stageId].name;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label-caps text-brand-blue">Growth & Practice</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
            Learning Center & Projects
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Train stage-appropriate skills during {stageName} and ship real projects to earn rewards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSection('skills')}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" /> Skill Tree
          </button>
          <button
            onClick={() => setSection('learning')}
            className="btn-primary px-3.5 py-2 text-xs"
          >
            <BookOpen className="h-3.5 w-3.5" /> Learning & Projects
          </button>
        </div>
      </div>

      {/* Learning Activities */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="label-caps">Learning Activities ({availableLearning.length} available)</p>
          <p className="num text-xs text-slate-400">
            Funds {formatCredits(game.funds)} · Energy {game.attributes.energy}
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {availableLearning.map((act) => {
            const canAfford = game.funds >= act.cost && game.attributes.energy >= act.energyCost;
            const times = game.completedLearningIds[act.id] ?? 0;
            return (
              <div key={act.id} className="panel flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge text-[10px]">{act.category}</span>
                    {times > 0 && (
                      <span className="num text-[10px] text-emerald-300">Done {times}×</span>
                    )}
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-white">{act.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{act.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {Object.entries(act.attributeChanges).map(([k, v]) => (
                      <span
                        key={k}
                        className="num rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-300"
                      >
                        {k.replace(/([A-Z])/g, ' $1')} +{v}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line-subtle pt-3">
                  <span className="num text-[11px] text-slate-400">
                    <span className="text-amber-300">{formatCredits(act.cost)}</span> ·{' '}
                    <span className="text-teal-300">-{act.energyCost} ENG</span>
                  </span>
                  <button
                    onClick={() => runLearning(act)}
                    disabled={!canAfford}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Study
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Projects */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="label-caps flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-brand-violet" /> Applied Projects (
            {game.completedProjectIds.length}/{PROJECTS.length} shipped)
          </p>
          <span className="num text-xs text-violet-300">
            Innovation Score: {game.innovationScore}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((proj) => {
            const done = game.completedProjectIds.includes(proj.id);
            const check = canStartProject(game, proj);
            return (
              <div
                key={proj.id}
                className={`panel flex flex-col justify-between p-5 ${
                  done ? 'border-emerald-500/30 bg-emerald-500/[0.04]' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">{proj.title}</h3>
                    {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {proj.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="num rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                      Reward {formatCredits(proj.rewardFunds)}
                    </span>
                    <span className="num rounded bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-300">
                      +{proj.innovationPoints} Innovation
                    </span>
                  </div>
                  {!done && !check.ok && (
                    <p className="mt-2.5 text-[11px] text-slate-500">{check.reason}</p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line-subtle pt-3">
                  <span className="num text-[11px] text-slate-400">
                    Cost {formatCredits(proj.cost)} · -{proj.energyCost} ENG
                  </span>
                  <button
                    onClick={() => runProject(proj)}
                    disabled={!check.ok}
                    className={done ? 'btn-ghost px-3 py-1.5 text-xs text-emerald-300' : 'btn-primary px-3 py-1.5 text-xs'}
                  >
                    {done ? 'Completed' : 'Launch'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
