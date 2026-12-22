import { GameState, LifeStageId, SpecializationId } from '../types/game';
import { SPECIALIZATIONS, STAGE_MAP, STAGE_ORDER } from '../data/lifeStages';
import {
  addTransaction,
  appendHistory,
  applyAttributeChanges,
  applySkillXp,
  evaluateAchievements,
} from './consequenceEngine';
import { formatCredits, formatDeltaSummary } from '../utils/format';
import { calculateEnding } from './endingEngine';
import { pickNextEvent } from './eventEngine';

export function getNextStageId(current: LifeStageId): LifeStageId | null {
  const idx = STAGE_ORDER.indexOf(current);
  if (idx < 0 || idx >= STAGE_ORDER.length - 1) return null;
  return STAGE_ORDER[idx + 1];
}

export function applySpecialization(state: GameState, specId: SpecializationId): {
  ok: boolean;
  message: string;
  state: GameState;
  newAchievements: string[];
} {
  if (state.character.specialization) {
    return { ok: false, message: 'Specialization already selected.', state, newAchievements: [] };
  }
  const spec = SPECIALIZATIONS.find((s) => s.id === specId);
  if (!spec) {
    return { ok: false, message: 'Invalid specialization.', state, newAchievements: [] };
  }

  const affordableTuition = Math.min(state.funds, spec.tuition);
  const xpResult = applySkillXp(
    state.skills,
    Object.fromEntries(Object.keys(spec.skillBoosts).map((k) => [k, 100]))
  );

  let next: GameState = {
    ...state,
    character: { ...state.character, specialization: specId },
    skills: xpResult.skills,
    attributes: applyAttributeChanges(state.attributes, {
      ...spec.attributeBonuses,
      ...xpResult.attributeBonuses,
    }),
  };

  if (affordableTuition > 0) {
    next = addTransaction(next, {
      type: 'education',
      label: `Tuition: ${spec.name}`,
      amount: -affordableTuition,
    });
  }

  next = appendHistory(next, {
    category: 'education',
    title: `Specialization: ${spec.name}`,
    description: spec.description,
    deltaSummary: formatDeltaSummary(spec.attributeBonuses, -affordableTuition),
  });

  const ach = evaluateAchievements(next);
  next = ach.state;

  return {
    ok: true,
    message: `Specialized in ${spec.name}. Tuition paid: ${formatCredits(affordableTuition)}.`,
    state: next,
    newAchievements: ach.newlyUnlocked.map((a) => a.title),
  };
}

export function advanceStageIfReady(state: GameState): {
  state: GameState;
  stageAdvanced: boolean;
  completedGame: boolean;
  newStageName?: string;
} {
  const stageDef = STAGE_MAP[state.stageId];
  if (state.stageEventsCompleted < stageDef.eventsRequired) {
    return { state, stageAdvanced: false, completedGame: false };
  }

  const nextStageId = getNextStageId(state.stageId);
  if (!nextStageId) {
    const endingResult = calculateEnding(state);
    let finalState: GameState = {
      ...state,
      completed: true,
      currentEvent: null,
      endingResult,
    };
    finalState = appendHistory(finalState, {
      category: 'stage',
      title: `Life Completed: ${endingResult.ending.title}`,
      description: endingResult.ending.subtitle,
      outcome: `Final Life Score: ${endingResult.lifeScore}/100`,
    });
    return { state: finalState, stageAdvanced: false, completedGame: true };
  }

  const nextStageDef = STAGE_MAP[nextStageId];
  const nextAge = Math.max(state.age, nextStageDef.ageRange[0]);

  let next: GameState = {
    ...state,
    stageId: nextStageId,
    age: nextAge,
    stageEventsCompleted: 0,
    lastOutcome: null,
    attributes: applyAttributeChanges(state.attributes, {
      energy: 15,
    }),
  };

  next = appendHistory(next, {
    category: 'stage',
    title: `Entered Stage: ${nextStageDef.name} (Age ${nextAge})`,
    description: `${nextStageDef.theme} — ${nextStageDef.description}`,
  });

  next.currentEvent = pickNextEvent(next);
  return {
    state: next,
    stageAdvanced: true,
    completedGame: false,
    newStageName: nextStageDef.name,
  };
}
