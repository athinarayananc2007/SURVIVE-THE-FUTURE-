import React, { useState } from 'react';
import { Award, History } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { HistoryCategory } from '../types/game';

const FILTERS: { id: 'all' | HistoryCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'decision', label: 'Decisions' },
  { id: 'education', label: 'Education' },
  { id: 'skill', label: 'Skills' },
  { id: 'project', label: 'Projects' },
  { id: 'career', label: 'Career' },
  { id: 'world', label: 'World' },
  { id: 'consequence', label: 'Ripples' },
  { id: 'achievement', label: 'Achievements' },
];

export const HistoryPage: React.FC = () => {
  const { game, setSection } = useGame();
  const [filter, setFilter] = useState<'all' | HistoryCategory>('all');

  if (!game) return null;

  const entries =
    filter === 'all' ? game.history : game.history.filter((h) => h.category === filter);

  const colorFor = (cat: HistoryCategory) => {
    switch (cat) {
      case 'decision':
        return '#4F8EF7';
      case 'skill':
        return '#A78BFA';
      case 'project':
        return '#38BDF8';
      case 'career':
        return '#34D399';
      case 'achievement':
        return '#FBBF24';
      case 'consequence':
        return '#F59E0B';
      case 'world':
        return '#60A5FA';
      default:
        return '#94A3B8';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="label-caps text-brand-blue">Chronicle</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
            Life History Timeline
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Every decision, milestone, skill, project, and world shift recorded chronologically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setSection('history')} className="btn-primary px-3.5 py-2 text-xs">
            <History className="h-3.5 w-3.5" /> Timeline
          </button>
          <button
            onClick={() => setSection('achievements')}
            className="btn-secondary px-3.5 py-2 text-xs"
          >
            <Award className="h-3.5 w-3.5" /> Achievements
          </button>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-brand-blue bg-brand-blue/15 text-white'
                  : 'border-line-subtle bg-surface-card text-slate-400 hover:border-line-strong hover:text-white'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Vertical Timeline */}
      <section className="panel p-6">
        {entries.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">
            No timeline entries in this category yet.
          </p>
        ) : (
          <div className="space-y-6 border-l border-line-strong pl-6">
            {entries.map((item) => (
              <div key={item.id} className="relative">
                <span
                  className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-surface-card"
                  style={{ backgroundColor: colorFor(item.category) }}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <span className="num text-xs font-semibold text-white">{item.year}</span>
                  <span className="num text-xs text-slate-400">Age {item.age}</span>
                  <span className="badge text-[10px] capitalize">{item.category}</span>
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-0.5 text-xs text-slate-300">{item.description}</p>
                {item.outcome && (
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.outcome}</p>
                )}
                {item.deltaSummary && (
                  <p className="num mt-1.5 text-[11px] font-medium text-blue-300">
                    {item.deltaSummary}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
