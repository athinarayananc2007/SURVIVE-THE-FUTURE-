import React from 'react';
import { Globe2, Sparkles, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ERA_LIST, WORLD_ERAS } from '../data/worldConditions';
import { AttributeBar } from '../components/common/AttributeBar';

export const WorldPage: React.FC = () => {
  const { game, aiProviderLabel, triggerAIEvent, aiLoading, setSection } = useGame();
  if (!game) return null;

  const era = WORLD_ERAS[game.world.era];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label-caps flex items-center gap-1.5" style={{ color: era.color }}>
            <Globe2 className="h-3.5 w-3.5" /> World Evolution · Year {game.world.year}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
            {era.name}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">{era.description}</p>
        </div>

        <button
          onClick={() => {
            void triggerAIEvent();
            setSection('overview');
          }}
          disabled={aiLoading || game.completed}
          className="btn-secondary px-4 py-2 text-xs"
        >
          <Sparkles className="h-3.5 w-3.5 text-brand-violet" />
          {aiLoading ? 'Generating...' : 'Trigger Dynamic World Event'}
        </button>
      </div>

      {/* World Indices & Active Conditions */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="panel space-y-4 p-6">
          <div className="flex items-center justify-between">
            <p className="label-caps">Global Indices</p>
            <span className="badge text-[10px]">{aiProviderLabel}</span>
          </div>
          <div className="space-y-3.5">
            <AttributeBar
              label="Technology Advancement"
              value={game.world.indices.technology}
              color="#4F8EF7"
            />
            <AttributeBar
              label="Economic Health"
              value={game.world.indices.economy}
              color="#34D399"
            />
            <AttributeBar
              label="Industry Stability"
              value={game.world.indices.industryStability}
              color="#38BDF8"
            />
            <AttributeBar
              label="Global Competition"
              value={game.world.indices.competition}
              color="#F59E0B"
            />
            <AttributeBar
              label="Automation Pressure"
              value={game.world.indices.automation}
              color="#A78BFA"
            />
          </div>
          <p className="border-t border-line-subtle pt-3 text-xs text-slate-400">
            <strong className="text-slate-200">Era Impact:</strong> {era.effectSummary}
          </p>
        </section>

        <section className="panel space-y-4 p-6">
          <p className="label-caps flex items-center gap-1.5 text-amber-300">
            <Zap className="h-3.5 w-3.5" /> Unlocked World Opportunities
          </p>
          <div className="flex flex-wrap gap-2">
            {game.world.activeOpportunities.map((opp) => (
              <span
                key={opp}
                className="rounded-lg border border-brand-blue/30 bg-brand-blue/10 px-3 py-1.5 text-xs font-medium text-blue-200"
              >
                {opp}
              </span>
            ))}
          </div>

          <div className="border-t border-line-subtle pt-4">
            <p className="label-caps mb-2.5">All World Eras</p>
            <div className="space-y-2">
              {ERA_LIST.map((e) => {
                const active = e.id === game.world.era;
                return (
                  <div
                    key={e.id}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs ${
                      active
                        ? 'border-line-strong bg-surface-elevated text-white'
                        : 'border-line-subtle bg-surface text-slate-400'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: e.color }}
                      />
                      {e.name}
                    </span>
                    {active && <span className="text-[10px] text-emerald-300">Active</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* World Timeline Headlines */}
      <section className="panel p-6">
        <p className="label-caps mb-4">Global Timeline</p>
        <div className="space-y-4 border-l border-line-strong pl-5">
          {game.world.headlines.map((item, idx) => (
            <div key={`${item.year}-${idx}`} className="relative">
              <span
                className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface-card"
                style={{ backgroundColor: WORLD_ERAS[item.era].color }}
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="num text-xs font-semibold text-white">{item.year}</span>
                <span className="badge text-[10px]">{item.category}</span>
                <span className="text-[11px] text-slate-500">{WORLD_ERAS[item.era].name}</span>
              </div>
              <p className="mt-1 text-sm text-slate-300">{item.headline}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
