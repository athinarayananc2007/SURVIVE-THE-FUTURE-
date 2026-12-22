import React from 'react';
import {
  Award,
  BookmarkCheck,
  Briefcase,
  Compass,
  Globe2,
  GraduationCap,
  History,
  LayoutDashboard,
  Save,
  Settings,
  Volume2,
  VolumeX,
  Wallet,
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { NavSection } from '../../types/game';
import { STAGE_MAP } from '../../data/lifeStages';
import { formatCredits } from '../../utils/format';

const PRIMARY_NAV: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'life', label: 'Life', icon: Compass },
  { id: 'skills', label: 'Skills', icon: GraduationCap },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'world', label: 'World', icon: Globe2 },
  { id: 'history', label: 'History', icon: History },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { game, section, setSection, settings, updateSettings, saveNow } = useGame();
  if (!game) return null;

  const stage = STAGE_MAP[game.stageId];

  const isActive = (id: NavSection) => {
    if (section === id) return true;
    if (id === 'skills' && section === 'learning') return true;
    if (id === 'life' && section === 'career') return true;
    if (id === 'history' && section === 'achievements') return true;
    return false;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line-subtle bg-void/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand */}
          <button
            onClick={() => setSection(game.completed ? 'report' : 'overview')}
            className="flex shrink-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-brand-blue/40 bg-brand-blue/10">
              <span className="font-display text-xs font-bold tracking-wider text-brand-blue">SF</span>
            </div>
            <div className="hidden sm:block">
              <p className="font-display text-xs font-semibold tracking-[0.14em] text-white">
                SURVIVE THE FUTURE
              </p>
              <p className="num text-[10px] text-slate-400">
                {game.world.year} · Age {Math.floor(game.age)} · {stage.shortName}
              </p>
            </div>
          </button>

          {/* Primary Top Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => setSection(item.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-brand-blue/15 text-white ring-1 ring-inset ring-brand-blue/35'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Status + Utility Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-3 rounded-lg border border-line-subtle bg-surface-card px-3 py-1.5 lg:flex">
              <div className="text-right">
                <p className="label-caps text-[9px]">Balance</p>
                <p className="num text-xs font-semibold text-amber-300">{formatCredits(game.funds)}</p>
              </div>
              <div className="h-5 w-px bg-line-subtle" />
              <div className="text-right">
                <p className="label-caps text-[9px]">Energy</p>
                <p className="num text-xs font-semibold text-teal-300">{game.attributes.energy}</p>
              </div>
            </div>

            <button
              onClick={() => setSection('career')}
              title="Career & Opportunities"
              className={`btn-ghost p-2 ${section === 'career' ? 'bg-white/10 text-white' : ''}`}
            >
              <Briefcase className="h-4 w-4" />
            </button>
            <button
              onClick={() => setSection('achievements')}
              title="Achievements"
              className={`btn-ghost relative p-2 ${section === 'achievements' ? 'bg-white/10 text-white' : ''}`}
            >
              <Award className="h-4 w-4" />
              {game.unlockedAchievements.length > 0 && (
                <span className="num absolute right-0.5 top-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-amber-400/90 px-0.5 text-[9px] font-bold text-slate-950">
                  {game.unlockedAchievements.length}
                </span>
              )}
            </button>
            <button
              onClick={() => saveNow()}
              title="Save Game"
              className="btn-ghost p-2"
            >
              <Save className="h-4 w-4" />
            </button>
            <button
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              title={settings.soundEnabled ? 'Mute sound' : 'Enable sound'}
              className="btn-ghost p-2"
            >
              {settings.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-500" />
              )}
            </button>
            <button
              onClick={() => setSection('settings')}
              title="Settings & Save Management"
              className={`btn-ghost p-2 ${section === 'settings' ? 'bg-white/10 text-white' : ''}`}
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-line-subtle px-3 py-1.5 md:hidden">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.id);
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  active ? 'bg-brand-blue/15 text-white' : 'text-slate-400'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
          {game.completed && (
            <button
              onClick={() => setSection('report')}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-violet/20 px-2.5 py-1.5 text-xs font-medium text-violet-200"
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              Report
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
        {children}
      </main>
    </div>
  );
};
