import { GameSettings, GameState } from '../types/game';
import { validateGameState } from '../engine/gameEngine';

const SAVE_KEY = 'survive_the_future_save_v1';
const SETTINGS_KEY = 'survive_the_future_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  soundVolume: 0.3,
  animationsEnabled: true,
  autoSave: true,
};

export function hasSavedGame(): boolean {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    return validateGameState(JSON.parse(raw));
  } catch {
    return false;
  }
}

export function saveGameToLocal(state: GameState): boolean {
  try {
    const payload: GameState = {
      ...state,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadGameFromLocal(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!validateGameState(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function deleteSavedGame(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}

export function exportSaveAsJson(state: GameState): string {
  return JSON.stringify(state, null, 2);
}

export function importSaveFromJson(raw: string): GameState | null {
  try {
    const parsed = JSON.parse(raw);
    if (!validateGameState(parsed)) return null;
    saveGameToLocal(parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
      soundVolume: typeof parsed.soundVolume === 'number' ? parsed.soundVolume : DEFAULT_SETTINGS.soundVolume,
      animationsEnabled:
        typeof parsed.animationsEnabled === 'boolean'
          ? parsed.animationsEnabled
          : DEFAULT_SETTINGS.animationsEnabled,
      autoSave: typeof parsed.autoSave === 'boolean' ? parsed.autoSave : DEFAULT_SETTINGS.autoSave,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function getCloudSaveStatus(): { configured: boolean; label: string } {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (url && key) {
    return { configured: true, label: 'Supabase Cloud Save Ready' };
  }
  return { configured: false, label: 'Local Storage Mode (Add Supabase env for cloud sync)' };
}
