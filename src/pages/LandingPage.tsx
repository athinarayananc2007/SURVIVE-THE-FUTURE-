import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, BookOpen, Play, RotateCcw, X } from 'lucide-react';
import { useGame } from '../context/GameContext';

export const LandingPage: React.FC = () => {
  const { hasSave, setSection, continueSavedLife } = useGame();
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-16">
      {/* Restrained architectural orbital horizon background */}
      <svg
        className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.22]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="horizonLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4F8EF7" stopOpacity="0" />
            <stop offset="50%" stopColor="#4F8EF7" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#7C6BF2" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="720" cy="1120" r="760" fill="none" stroke="url(#horizonLine)" strokeWidth="1" />
        <circle cx="720" cy="1120" r="640" fill="none" stroke="#94A3B8" strokeOpacity="0.14" strokeWidth="1" />
        <circle cx="720" cy="1120" r="520" fill="none" stroke="#7C6BF2" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="6 10" />
        <line x1="120" y1="680" x2="1320" y2="680" stroke="#94A3B8" strokeOpacity="0.08" strokeWidth="1" />
        <line x1="720" y1="120" x2="720" y2="780" stroke="#94A3B8" strokeOpacity="0.05" strokeWidth="1" />
      </svg>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="relative z-10 mx-auto max-w-2xl text-center"
      >
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-card/80 px-3.5 py-1.5 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-blue" />
          <span className="label-caps text-slate-300">Human Life Simulation</span>
        </div>

        <h1 className="font-display text-4xl font-bold tracking-[0.08em] text-white sm:text-6xl">
          SURVIVE THE FUTURE
        </h1>

        <p className="mt-4 font-display text-lg font-medium text-blue-300/95 sm:text-xl">
          The World Never Stops Changing. Neither Can You.
        </p>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Experience an entire human life in a world that continuously evolves. Learn, adapt,
          make decisions, overcome challenges, and shape your own future.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={() => setSection('new_life')}
            className="btn-primary w-full px-6 py-3 sm:w-auto"
          >
            <Play className="h-4 w-4" />
            Start New Life
          </button>

          <button
            onClick={() => continueSavedLife()}
            disabled={!hasSave}
            className="btn-secondary w-full px-6 py-3 sm:w-auto"
            title={hasSave ? 'Resume your saved journey' : 'No saved game found'}
          >
            <RotateCcw className="h-4 w-4" />
            Continue Life
          </button>

          <button
            onClick={() => setShowHowToPlay(true)}
            className="btn-ghost w-full px-5 py-3 sm:w-auto"
          >
            <BookOpen className="h-4 w-4" />
            How to Play
          </button>
        </div>

        <div className="mt-14 grid grid-cols-3 gap-4 border-t border-line-subtle pt-8 text-center">
          <div>
            <p className="num text-xl font-semibold text-white">6</p>
            <p className="mt-0.5 text-xs text-slate-400">Life Stages</p>
          </div>
          <div>
            <p className="num text-xl font-semibold text-white">42+</p>
            <p className="mt-0.5 text-xs text-slate-400">Core Events</p>
          </div>
          <div>
            <p className="num text-xl font-semibold text-white">5</p>
            <p className="mt-0.5 text-xs text-slate-400">Dynamic Endings</p>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showHowToPlay && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="panel-elevated w-full max-w-lg p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="label-caps text-brand-blue">Briefing</p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-white">
                    How to Play
                  </h2>
                </div>
                <button
                  onClick={() => setShowHowToPlay(false)}
                  className="btn-ghost p-1.5"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm text-slate-300">
                <div className="rounded-lg border border-line-subtle bg-surface-card p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                    Core Gameplay Loop
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    Live → Experience → Decide → Face Consequences → Learn → Adapt → Evolve.
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs leading-relaxed text-slate-300">
                  <li>
                    <strong className="text-white">Six Life Stages:</strong> Journey from Childhood
                    (0–12) through Later Life (50+), advancing as you resolve key events.
                  </li>
                  <li>
                    <strong className="text-white">Real Consequences:</strong> Choices shift your 8
                    attributes, credits, skill XP, world conditions, and trigger delayed ripples later.
                  </li>
                  <li>
                    <strong className="text-white">Skills, Projects & Careers:</strong> Invest
                    credits and energy into the 18-node Skill Tree, ship projects, and earn promotions.
                  </li>
                  <li>
                    <strong className="text-white">Evolving World & Save:</strong> Global eras shift
                    around you every cycle. Your progress auto-saves locally so you can continue anytime.
                  </li>
                </ul>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button onClick={() => setShowHowToPlay(false)} className="btn-ghost">
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowHowToPlay(false);
                    setSection('new_life');
                  }}
                  className="btn-primary"
                >
                  Start New Life
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
