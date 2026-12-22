import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles, UserPlus } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { BACKGROUNDS } from '../data/lifeStages';

export const NewLifePage: React.FC = () => {
  const { setSection, hasSave, continueSavedLife, startNewLife } = useGame();

  const handleQuickStart = (bgId: typeof BACKGROUNDS[number]['id']) => {
    const bg = BACKGROUNDS.find((b) => b.id === bgId) ?? BACKGROUNDS[0];
    startNewLife({
      name: 'Jordan Vance',
      avatarId: 'nova',
      backgroundId: bg.id,
      interests: bg.initialInterests,
    });
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-6 py-12">
      <button
        onClick={() => setSection('landing')}
        className="btn-ghost mb-8 self-start px-2 text-xs"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Title
      </button>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <p className="label-caps text-brand-blue">New Life</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-white">
          Begin Your Journey
        </h1>
        <p className="mt-2 max-w-xl text-sm text-slate-400">
          Customize every detail of your character, pick a quick-start archetype, or resume your saved life.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <button
            onClick={() => setSection('create')}
            className="panel flex flex-col justify-between p-6 text-left transition-all hover:border-brand-blue/50 hover:bg-surface-elevated"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand-blue/35 bg-brand-blue/10">
                <UserPlus className="h-5 w-5 text-brand-blue" />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-white">
                Custom Character
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Choose your name, evolving avatar portrait, personal interests, and starting background.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-brand-blue">
              Create Character <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            onClick={() => continueSavedLife()}
            disabled={!hasSave}
            className="panel flex flex-col justify-between p-6 text-left transition-all hover:border-emerald-500/40 hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-45"
          >
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/10">
                <RotateCcw className="h-5 w-5 text-emerald-400" />
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-white">
                Continue Saved Life
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {hasSave
                  ? 'Pick up directly where you left off with all attributes, skills, and world progress intact.'
                  : 'No saved life exists on this browser yet.'}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              {hasSave ? 'Resume Save' : 'Unavailable'} <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>

        <div className="mt-8">
          <p className="label-caps mb-3 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-brand-violet" /> Quick Start Archetypes
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {BACKGROUNDS.slice(0, 3).map((bg) => (
              <button
                key={bg.id}
                onClick={() => handleQuickStart(bg.id)}
                className="panel p-4 text-left transition-colors hover:border-line-strong hover:bg-surface-elevated"
              >
                <p className="text-sm font-semibold text-white">{bg.name}</p>
                <p className="mt-1 text-xs text-slate-400">{bg.subtitle}</p>
                <p className="mt-3 text-[11px] font-medium text-blue-300">Start immediately →</p>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
