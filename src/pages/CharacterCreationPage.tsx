import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  AVATAR_OPTIONS,
  BACKGROUNDS,
  BASE_ATTRIBUTES,
  PERSONAL_INTERESTS,
  ATTRIBUTE_META,
} from '../data/lifeStages';
import { AvatarId, BackgroundId } from '../types/game';
import { CharacterAvatar } from '../components/character/CharacterAvatar';
import { AttributeBar } from '../components/common/AttributeBar';
import { formatCredits } from '../utils/format';

export const CharacterCreationPage: React.FC = () => {
  const { setSection, startNewLife } = useGame();
  const [step, setStep] = useState<'identity' | 'background'>('identity');
  const [name, setName] = useState('Alex Mercer');
  const [avatarId, setAvatarId] = useState<AvatarId>('nova');
  const [backgroundId, setBackgroundId] = useState<BackgroundId>('curious_explorer');
  const [interests, setInterests] = useState<string[]>(['Computers & Code', 'Science & Space']);

  const selectedBg = useMemo(
    () => BACKGROUNDS.find((b) => b.id === backgroundId) ?? BACKGROUNDS[0],
    [backgroundId]
  );

  const toggleInterest = (item: string) => {
    setInterests((prev) => {
      if (prev.includes(item)) return prev.filter((x) => x !== item);
      if (prev.length >= 3) return [...prev.slice(1), item];
      return [...prev, item];
    });
  };

  const handleLaunch = () => {
    startNewLife({
      name: name.trim() || 'Alex Mercer',
      avatarId,
      backgroundId,
      interests: interests.length > 0 ? interests : selectedBg.initialInterests,
    });
  };

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center justify-between gap-4">
        <button
          onClick={() => (step === 'background' ? setStep('identity') : setSection('new_life'))}
          className="btn-ghost px-2 text-xs"
        >
          <ArrowLeft className="h-4 w-4" />
          {step === 'background' ? 'Back to Identity' : 'Back'}
        </button>

        <div className="flex items-center gap-2 text-xs">
          <span
            className={`rounded-md px-2.5 py-1 font-medium ${
              step === 'identity' ? 'bg-brand-blue/15 text-blue-300' : 'text-slate-400'
            }`}
          >
            1. Character
          </span>
          <span className="text-slate-600">/</span>
          <span
            className={`rounded-md px-2.5 py-1 font-medium ${
              step === 'background' ? 'bg-brand-blue/15 text-blue-300' : 'text-slate-400'
            }`}
          >
            2. Background
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Left Creation Panel */}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25 }}
          className="panel p-6 sm:p-7"
        >
          {step === 'identity' ? (
            <div className="space-y-6">
              <div>
                <p className="label-caps text-brand-blue">Character Creation</p>
                <h1 className="mt-1 font-display text-2xl font-semibold text-white">
                  Define Your Identity
                </h1>
                <p className="mt-1 text-xs text-slate-400">
                  Your avatar subtly evolves as you move from Childhood through Later Life.
                </p>
              </div>

              <div>
                <label htmlFor="char-name" className="label-caps block">
                  Character Name
                </label>
                <input
                  id="char-name"
                  type="text"
                  maxLength={32}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-2 w-full rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm text-white outline-none transition-colors focus:border-brand-blue"
                />
              </div>

              <div>
                <p className="label-caps mb-2.5">Avatar Selection</p>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {AVATAR_OPTIONS.map((opt) => {
                    const active = avatarId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => setAvatarId(opt.id)}
                        className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 transition-all ${
                          active
                            ? 'border-brand-blue bg-brand-blue/10'
                            : 'border-line-subtle bg-surface hover:border-line-strong'
                        }`}
                      >
                        <CharacterAvatar avatarId={opt.id} stageId="early_career" size={56} />
                        <div className="text-center">
                          <p className="text-[11px] font-semibold text-white">{opt.label}</p>
                          <p className="text-[10px] text-slate-400">{opt.archetype}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="label-caps">Personal Interests (Pick up to 3)</p>
                  <span className="num text-[11px] text-slate-400">{interests.length}/3</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PERSONAL_INTERESTS.map((item) => {
                    const active = interests.includes(item);
                    return (
                      <button
                        key={item}
                        onClick={() => toggleInterest(item)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-brand-violet/60 bg-brand-violet/15 text-violet-200'
                            : 'border-line-subtle bg-surface text-slate-300 hover:border-line-strong'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={() => setStep('background')} className="btn-primary px-6">
                  Select Background
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="label-caps text-brand-violet">Background Selection</p>
                <h1 className="mt-1 font-display text-2xl font-semibold text-white">
                  Choose Your Starting Foundation
                </h1>
                <p className="mt-1 text-xs text-slate-400">
                  Each background grants a small, balanced edge—never locking out future careers.
                </p>
              </div>

              <div className="grid gap-3">
                {BACKGROUNDS.map((bg) => {
                  const active = backgroundId === bg.id;
                  return (
                    <button
                      key={bg.id}
                      onClick={() => setBackgroundId(bg.id)}
                      className={`flex items-start justify-between gap-4 rounded-xl border p-4 text-left transition-all ${
                        active
                          ? 'border-brand-blue bg-brand-blue/[0.08]'
                          : 'border-line-subtle bg-surface hover:border-line-strong'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: bg.accent }}
                          />
                          <h3 className="text-sm font-semibold text-white">{bg.name}</h3>
                          <span className="text-xs text-slate-400">— {bg.subtitle}</span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-400">{bg.description}</p>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {Object.entries(bg.bonuses).map(([k, v]) => (
                            <span
                              key={k}
                              className="num rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300"
                            >
                              {k.replace(/([A-Z])/g, ' $1')} +{v}
                            </span>
                          ))}
                          <span className="num rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                            +{formatCredits(bg.startingFundsBonus)}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          active
                            ? 'border-brand-blue bg-brand-blue text-white'
                            : 'border-line-strong'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button onClick={() => setStep('identity')} className="btn-secondary">
                  <ArrowLeft className="h-4 w-4" /> Identity
                </button>
                <button onClick={handleLaunch} className="btn-primary px-6">
                  Begin Life (Age 6)
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </motion.div>

        {/* Right Live Character Preview */}
        <aside className="panel h-fit space-y-5 p-6">
          <p className="label-caps">Live Preview</p>
          <div className="flex items-center gap-4">
            <CharacterAvatar avatarId={avatarId} stageId="childhood" size={72} />
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg font-semibold text-white">
                {name.trim() || 'Alex Mercer'}
              </h2>
              <p className="text-xs text-blue-300">{selectedBg.name}</p>
              <p className="num mt-0.5 text-[11px] text-slate-400">
                Starting Funds: {formatCredits(350 + selectedBg.startingFundsBonus)}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-line-subtle pt-4">
            {ATTRIBUTE_META.map((meta) => {
              const bonus = selectedBg.bonuses[meta.key] ?? 0;
              return (
                <AttributeBar
                  key={meta.key}
                  label={meta.label}
                  value={BASE_ATTRIBUTES[meta.key] + bonus}
                  color={meta.color}
                  delta={bonus || undefined}
                  compact
                />
              );
            })}
          </div>

          {interests.length > 0 && (
            <div className="border-t border-line-subtle pt-4">
              <p className="label-caps mb-2">Interests</p>
              <div className="flex flex-wrap gap-1.5">
                {interests.map((item) => (
                  <span key={item} className="badge text-[10px]">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
