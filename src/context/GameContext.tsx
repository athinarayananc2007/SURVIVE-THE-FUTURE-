import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AdvisorTip,
  CareerId,
  GameSettings,
  GameState,
  LearningActivityDef,
  NavSection,
  ProjectDef,
  SkillDef,
  SpecializationId,
} from '../types/game';
import {
  createNewGameState,
  generateLocalAdvisorTips,
  NewLifeConfig,
} from '../engine/gameEngine';
import { applyDecision } from '../engine/decisionEngine';
import {
  attemptPromotion,
  completeProject,
  depositSavings,
  joinCareer,
  performLearningActivity,
  takeRest,
  upgradeSkill,
  withdrawSavings,
} from '../engine/progressionEngine';
import { applySpecialization } from '../engine/lifeStageEngine';
import {
  deleteSavedGame,
  hasSavedGame,
  importSaveFromJson,
  loadGameFromLocal,
  loadSettings,
  saveGameToLocal,
  saveSettings,
} from '../services/storageService';
import { audioService } from '../services/audioService';
import { fetchAIStatus, requestAdvisorTips, requestAIEvent } from '../services/aiService';
import { createId } from '../utils/format';

export interface ToastNotice {
  id: string;
  title: string;
  message?: string;
  kind: 'info' | 'success' | 'achievement' | 'stage' | 'error';
}

interface GameContextValue {
  game: GameState | null;
  section: NavSection;
  setSection: (section: NavSection) => void;
  hasSave: boolean;
  settings: GameSettings;
  updateSettings: (partial: Partial<GameSettings>) => void;
  advisorTips: AdvisorTip[];
  aiProviderLabel: string;
  aiLoading: boolean;
  toasts: ToastNotice[];
  dismissToast: (id: string) => void;
  startNewLife: (config: NewLifeConfig) => void;
  continueSavedLife: () => boolean;
  resetToLanding: () => void;
  clearSaveAndRestart: () => void;
  saveNow: () => boolean;
  importSave: (json: string) => boolean;
  chooseDecision: (choiceId: string) => void;
  dismissOutcome: () => void;
  chooseSpecialization: (specId: SpecializationId) => void;
  learnSkill: (skill: SkillDef) => void;
  runLearning: (activity: LearningActivityDef) => void;
  runProject: (project: ProjectDef) => void;
  enterCareer: (careerId: CareerId) => void;
  promoteCareer: () => void;
  saveToVault: (amount: number) => void;
  withdrawFromVault: (amount: number) => void;
  rest: () => void;
  triggerAIEvent: () => Promise<void>;
  refreshAdvisor: () => Promise<void>;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [game, setGame] = useState<GameState | null>(null);
  const [section, setSectionRaw] = useState<NavSection>('landing');
  const [hasSave, setHasSave] = useState<boolean>(() => hasSavedGame());
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [advisorTips, setAdvisorTips] = useState<AdvisorTip[]>([]);
  const [aiProviderLabel, setAiProviderLabel] = useState<string>('Local Rule-Based Engine');
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  useEffect(() => {
    audioService.configure(settings.soundEnabled, settings.soundVolume);
  }, [settings]);

  useEffect(() => {
    void fetchAIStatus().then((s) => {
      setAiProviderLabel(s.provider);
    });
  }, []);

  useEffect(() => {
    if (game) {
      setAdvisorTips(generateLocalAdvisorTips(game));
      if (settings.autoSave) {
        saveGameToLocal(game);
        setHasSave(true);
      }
    }
  }, [game, settings.autoSave]);

  const pushToast = useCallback(
    (title: string, message?: string, kind: ToastNotice['kind'] = 'info') => {
      const id = createId('toast');
      setToasts((prev) => [{ id, title, message, kind }, ...prev].slice(0, 4));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setSection = useCallback((next: NavSection) => {
    audioService.play('click');
    setSectionRaw(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const updateSettings = useCallback((partial: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, []);

  const startNewLife = useCallback(
    (config: NewLifeConfig) => {
      const fresh = createNewGameState(config);
      setGame(fresh);
      saveGameToLocal(fresh);
      setHasSave(true);
      audioService.play('stage');
      setSectionRaw('overview');
      pushToast('A New Life Begins', `${fresh.character.name} enters Childhood.`, 'stage');
    },
    [pushToast]
  );

  const continueSavedLife = useCallback((): boolean => {
    const loaded = loadGameFromLocal();
    if (!loaded) {
      setHasSave(false);
      pushToast('No valid save found', 'Start a new life to begin.', 'error');
      return false;
    }
    setGame(loaded);
    audioService.play('success');
    setSectionRaw(loaded.completed ? 'report' : 'overview');
    pushToast('Life Resumed', `Welcome back, ${loaded.character.name}.`, 'success');
    return true;
  }, [pushToast]);

  const resetToLanding = useCallback(() => {
    audioService.play('click');
    setSectionRaw('landing');
  }, []);

  const clearSaveAndRestart = useCallback(() => {
    deleteSavedGame();
    setHasSave(false);
    setGame(null);
    setSectionRaw('new_life');
    pushToast('Save Cleared', 'Ready to begin a fresh life.', 'info');
  }, [pushToast]);

  const saveNow = useCallback((): boolean => {
    if (!game) return false;
    const ok = saveGameToLocal(game);
    if (ok) {
      setHasSave(true);
      audioService.play('success');
      pushToast('Game Saved', 'Progress stored safely on this device.', 'success');
    } else {
      audioService.play('error');
      pushToast('Save Failed', 'Storage limit reached.', 'error');
    }
    return ok;
  }, [game, pushToast]);

  const importSave = useCallback(
    (json: string): boolean => {
      const imported = importSaveFromJson(json);
      if (!imported) {
        audioService.play('error');
        pushToast('Invalid Save File', 'Could not verify the JSON save structure.', 'error');
        return false;
      }
      setGame(imported);
      setHasSave(true);
      setSectionRaw(imported.completed ? 'report' : 'overview');
      audioService.play('success');
      pushToast('Save Imported', `Loaded ${imported.character.name}'s journey.`, 'success');
      return true;
    },
    [pushToast]
  );

  const announceAchievements = useCallback(
    (titles: string[]) => {
      for (const title of titles) {
        audioService.play('achievement');
        pushToast('Achievement Unlocked', title, 'achievement');
      }
    },
    [pushToast]
  );

  const chooseDecision = useCallback(
    (choiceId: string) => {
      if (!game || !game.currentEvent) return;
      const result = applyDecision(game, game.currentEvent, choiceId);
      if (!result.ok) {
        audioService.play('error');
        pushToast('Decision Blocked', result.message, 'error');
        return;
      }
      setGame(result.state);
      if (result.triggeredConsequences.length > 0) {
        pushToast(
          'Delayed Consequence',
          result.triggeredConsequences.join(', '),
          'info'
        );
      }
      if (result.newAchievements.length > 0) {
        announceAchievements(result.newAchievements);
      }
      if (result.completedGame) {
        audioService.play('ending');
        setSectionRaw('ending');
        pushToast('Journey Complete', 'Your life story has reached its finale.', 'stage');
      } else if (result.stageAdvanced && result.newStageName) {
        audioService.play('stage');
        pushToast('New Life Stage', `Entered ${result.newStageName}`, 'stage');
      } else {
        audioService.play('event');
      }
    },
    [game, pushToast, announceAchievements]
  );

  const dismissOutcome = useCallback(() => {
    if (!game) return;
    audioService.play('click');
    setGame({ ...game, lastOutcome: null });
  }, [game]);

  const chooseSpecialization = useCallback(
    (specId: SpecializationId) => {
      if (!game) return;
      const res = applySpecialization(game, specId);
      if (!res.ok) {
        audioService.play('error');
        pushToast('Cannot Specialize', res.message, 'error');
        return;
      }
      setGame(res.state);
      audioService.play('stage');
      pushToast('Specialization Declared', res.message, 'success');
      announceAchievements(res.newAchievements);
    },
    [game, pushToast, announceAchievements]
  );

  const learnSkill = useCallback(
    (skill: SkillDef) => {
      if (!game) return;
      const res = upgradeSkill(game, skill);
      if (!res.ok) {
        audioService.play('error');
        pushToast('Skill Locked', res.message, 'error');
        return;
      }
      setGame(res.state);
      audioService.play('success');
      pushToast('Skill Upgraded', res.message, 'success');
      announceAchievements(res.newAchievements);
    },
    [game, pushToast, announceAchievements]
  );

  const runLearning = useCallback(
    (activity: LearningActivityDef) => {
      if (!game) return;
      const res = performLearningActivity(game, activity);
      if (!res.ok) {
        audioService.play('error');
        pushToast('Cannot Study', res.message, 'error');
        return;
      }
      setGame(res.state);
      audioService.play('success');
      pushToast('Learning Complete', res.message, 'success');
      announceAchievements(res.newAchievements);
    },
    [game, pushToast, announceAchievements]
  );

  const runProject = useCallback(
    (project: ProjectDef) => {
      if (!game) return;
      const res = completeProject(game, project);
      if (!res.ok) {
        audioService.play('error');
        pushToast('Project Locked', res.message, 'error');
        return;
      }
      setGame(res.state);
      audioService.play('achievement');
      pushToast('Project Completed', res.message, 'success');
      announceAchievements(res.newAchievements);
    },
    [game, pushToast, announceAchievements]
  );

  const enterCareer = useCallback(
    (careerId: CareerId) => {
      if (!game) return;
      const res = joinCareer(game, careerId);
      if (!res.ok) {
        audioService.play('error');
        pushToast('Career Unavailable', res.message, 'error');
        return;
      }
      setGame(res.state);
      audioService.play('stage');
      pushToast('Career Started', res.message, 'success');
      announceAchievements(res.newAchievements);
    },
    [game, pushToast, announceAchievements]
  );

  const promoteCareer = useCallback(() => {
    if (!game) return;
    const res = attemptPromotion(game);
    if (!res.ok) {
      audioService.play('error');
      setGame(res.state);
      pushToast('Not Ready Yet', res.message, 'info');
      return;
    }
    setGame(res.state);
    audioService.play('achievement');
    pushToast('Promoted!', res.message, 'success');
    announceAchievements(res.newAchievements);
  }, [game, pushToast, announceAchievements]);

  const saveToVault = useCallback(
    (amount: number) => {
      if (!game) return;
      const res = depositSavings(game, amount);
      if (!res.ok) {
        audioService.play('error');
        pushToast('Transfer Failed', res.message, 'error');
        return;
      }
      setGame(res.state);
      audioService.play('success');
      pushToast('Savings Updated', res.message, 'success');
      announceAchievements(res.newAchievements);
    },
    [game, pushToast, announceAchievements]
  );

  const withdrawFromVault = useCallback(
    (amount: number) => {
      if (!game) return;
      const res = withdrawSavings(game, amount);
      if (!res.ok) {
        audioService.play('error');
        pushToast('Withdrawal Failed', res.message, 'error');
        return;
      }
      setGame(res.state);
      audioService.play('click');
      pushToast('Withdrew Funds', res.message, 'info');
    },
    [game, pushToast]
  );

  const rest = useCallback(() => {
    if (!game) return;
    const res = takeRest(game);
    setGame(res.state);
    audioService.play('success');
    pushToast('Rested', res.message, 'success');
  }, [game, pushToast]);

  const triggerAIEvent = useCallback(async () => {
    if (!game || game.completed) return;
    setAiLoading(true);
    try {
      const { event, source } = await requestAIEvent(game);
      setGame((prev) =>
        prev
          ? {
              ...prev,
              currentEvent: event,
              lastOutcome: null,
              aiMode: source === 'ai' ? 'api' : 'local',
            }
          : prev
      );
      audioService.play('event');
      pushToast(
        source === 'ai' ? 'AI Event Generated' : 'Dynamic World Event',
        event.title,
        'info'
      );
    } finally {
      setAiLoading(false);
    }
  }, [game, pushToast]);

  const refreshAdvisor = useCallback(async () => {
    if (!game) return;
    const tips = await requestAdvisorTips(game);
    setAdvisorTips(tips);
  }, [game]);

  return (
    <GameContext.Provider
      value={{
        game,
        section,
        setSection,
        hasSave,
        settings,
        updateSettings,
        advisorTips,
        aiProviderLabel,
        aiLoading,
        toasts,
        dismissToast,
        startNewLife,
        continueSavedLife,
        resetToLanding,
        clearSaveAndRestart,
        saveNow,
        importSave,
        chooseDecision,
        dismissOutcome,
        chooseSpecialization,
        learnSkill,
        runLearning,
        runProject,
        enterCareer,
        promoteCareer,
        saveToVault,
        withdrawFromVault,
        rest,
        triggerAIEvent,
        refreshAdvisor,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
