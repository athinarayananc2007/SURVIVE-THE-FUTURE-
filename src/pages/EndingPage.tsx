import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileBarChart2, RotateCcw } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { CharacterAvatar } from '../components/character/CharacterAvatar';
import { calculateEnding } from '../engine/endingEngine';

export const EndingPage: React.FC = () => {
  const { game, setSection } = useGame();
  if (!game) return null;

  const result = game.endingResult ?? calculateEnding(game);
  const { ending } = result;

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-3xl flex-col items-center justify-center py-8 text-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="panel-elevated w-full p-8 sm:p-10"
        style={{ borderColor: `${ending.accent}55` }}
      >
        <div className="mx-auto mb-5 flex justify-center">
          <CharacterAvatar
            avatarId={game.character.avatarId}
            stageId="later_life"
            size={84}
          />
        </div>

        <p className="label-caps" style={{ color: ending.accent }}>
          Final Outcome · {game.character.name} · {game.world.year}
        </p>

        <h1 className="mt-3 font-display text-3xl font-bold tracking-[0.06em] text-white sm:text-4xl">
          {ending.title}
        </h1>

        <p className="mt-2 font-display text-base text-slate-300">{ending.subtitle}</p>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-slate-300">
          {ending.summary}
        </p>

        <blockquote className="mx-auto mt-6 max-w-lg rounded-xl border border-line-subtle bg-surface p-4 text-xs italic leading-relaxed text-slate-400">
          “{ending.epilogue}”
        </blockquote>

        <div className="mt-7 inline-flex items-center gap-3 rounded-xl border border-line-strong bg-surface px-5 py-3">
          <span className="label-caps">Life Score</span>
          <span className="num text-2xl font-bold" style={{ color: ending.accent }}>
            {result.lifeScore}
            <span className="text-sm font-normal text-slate-500"> / 100</span>
          </span>
        </div>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={() => setSection('report')}
            className="btn-primary w-full px-6 py-2.5 sm:w-auto"
          >
            <FileBarChart2 className="h-4 w-4" />
            View Final Life Report
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => setSection('new_life')}
            className="btn-secondary w-full px-6 py-2.5 sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            Start New Life
          </button>
        </div>
      </motion.div>
    </div>
  );
};
