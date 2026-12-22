import React, { useRef } from 'react';
import {
  Cloud,
  Download,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { exportSaveAsJson, getCloudSaveStatus } from '../services/storageService';

export const SettingsPage: React.FC = () => {
  const {
    game,
    settings,
    updateSettings,
    saveNow,
    importSave,
    clearSaveAndRestart,
    aiProviderLabel,
    setSection,
  } = useGame();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const cloud = getCloudSaveStatus();

  const handleExport = () => {
    if (!game) return;
    const blob = new Blob([exportSaveAsJson(game)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `survive-the-future-${game.character.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importSave(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="label-caps text-brand-blue">Preferences & Persistence</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">
          Settings & Save Game
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage audio feedback, auto-save, JSON backups, and AI engine mode.
        </p>
      </div>

      {/* Audio & Interface */}
      <section className="panel space-y-5 p-6">
        <p className="label-caps flex items-center gap-1.5">
          <Volume2 className="h-3.5 w-3.5 text-brand-blue" /> Audio & Experience
        </p>

        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white">Subtle Sound Effects</p>
            <p className="text-xs text-slate-400">
              Button chimes, events, stage progressions, and achievement cues.
            </p>
          </div>
          <button
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium ${
              settings.soundEnabled
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-line-strong bg-surface text-slate-400'
            }`}
          >
            {settings.soundEnabled ? 'Enabled' : 'Muted'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line-subtle pt-4">
          <div>
            <p className="text-sm font-medium text-white">Master Volume</p>
            <p className="num text-xs text-slate-400">
              {Math.round(settings.soundVolume * 100)}%
            </p>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.soundVolume}
            onChange={(e) => updateSettings({ soundVolume: Number(e.target.value) })}
            className="w-40 accent-blue-500"
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line-subtle pt-4">
          <div>
            <p className="text-sm font-medium text-white">Automatic Save</p>
            <p className="text-xs text-slate-400">
              Save after every decision, upgrade, and project automatically.
            </p>
          </div>
          <button
            onClick={() => updateSettings({ autoSave: !settings.autoSave })}
            className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium ${
              settings.autoSave
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-line-strong bg-surface text-slate-400'
            }`}
          >
            {settings.autoSave ? 'On' : 'Off'}
          </button>
        </div>
      </section>

      {/* Engine Status */}
      <section className="panel space-y-3 p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-brand-violet" />
            <div>
              <p className="text-sm font-medium text-white">AI World Engine</p>
              <p className="text-xs text-slate-400">{aiProviderLabel}</p>
            </div>
          </div>
          <span className="badge text-[10px]">Ready</span>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line-subtle pt-3">
          <div className="flex items-center gap-2.5">
            <Cloud className="h-4 w-4 text-blue-400" />
            <div>
              <p className="text-sm font-medium text-white">Storage Sync</p>
              <p className="text-xs text-slate-400">{cloud.label}</p>
            </div>
          </div>
          <span className="badge text-[10px]">{cloud.configured ? 'Cloud' : 'Local'}</span>
        </div>
      </section>

      {/* Save Management */}
      <section className="panel space-y-4 p-6">
        <p className="label-caps">Save Management</p>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={() => saveNow()} disabled={!game} className="btn-primary text-xs">
            <Save className="h-3.5 w-3.5" /> Save Now
          </button>
          <button onClick={handleExport} disabled={!game} className="btn-secondary text-xs">
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="btn-secondary text-xs"
          >
            <Upload className="h-3.5 w-3.5" /> Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            onClick={() => setSection('new_life')}
            className="btn-secondary text-xs"
          >
            Start New Life
          </button>
          <button
            onClick={() => {
              if (window.confirm('Clear your saved game and start fresh?')) {
                clearSaveAndRestart();
              }
            }}
            className="btn-ghost text-xs text-rose-300 hover:bg-rose-500/10 hover:text-rose-200"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Save
          </button>
        </div>
      </section>
    </div>
  );
};
