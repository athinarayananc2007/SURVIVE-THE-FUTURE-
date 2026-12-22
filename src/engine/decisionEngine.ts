import { DecisionOutcome, GameState, LifeEventDef } from '../types/game';
import { STAGE_MAP } from '../data/lifeStages';
import {
  addTransaction,
  appendHistory,
  applyAttributeChanges,
  applySkillXp,
  evaluateAchievements,
  processDelayedConsequences,
} from './consequenceEngine';
import { applyWorldDelta, evolveWorld } from './worldEngine';
import { createId, formatDeltaSummary } from '../utils/format';
import { pickNextEvent } from './eventEngine';
import { advanceStageIfReady } from './lifeStageEngine';

export interface DecisionResult {
  ok: boolean;
  message: string;
  state: GameState;
  outcome?: DecisionOutcome;
  newAchievements: string[];
  stageAdvanced: boolean;
  newStageName?: string;
  completedGame: boolean;
  triggeredConsequences: string[];
}

export function applyDecision(
  state: GameState,
  event: LifeEventDef,
  choiceId: string
): DecisionResult {
  // Guard against duplicate application
  if (!state.currentEvent || state.currentEvent.id !== event.id) {
    return {
      ok: false,
      message: 'This event has already been resolved.',
      state,
      newAchievements: [],
      stageAdvanced: false,
      completedGame: false,
      triggeredConsequences: [],
    };
  }

  const choice = event.choices.find((c) => c.id === choiceId);
  if (!choice) {
    return {
      ok: false,
      message: 'Selected choice not found.',
      state,
      newAchievements: [],
      stageAdvanced: false,
      completedGame: false,
      triggeredConsequences: [],
    };
  }

  const stageDef = STAGE_MAP[state.stageId];

  // 1. Apply immediate attribute & skill XP changes
  const xpResult = applySkillXp(state.skills, choice.skillXp);
  let next: GameState = {
    ...state,
    skills: xpResult.skills,
    attributes: applyAttributeChanges(state.attributes, {
      ...choice.attributeChanges,
      ...xpResult.attributeBonuses,
    }),
    completedEventIds: [...state.completedEventIds, event.id],
    decisionTags: choice.tags
      ? Array.from(new Set([...state.decisionTags, ...choice.tags]))
      : state.decisionTags,
    mentoringCount:
      choice.tags?.includes('active_mentor') ? state.mentoringCount + 1 : state.mentoringCount,
    setbacksCount:
      (choice.fundsDelta ?? 0) < -300 || (choice.attributeChanges.energy ?? 0) <= -12
        ? state.setbacksCount + 1
        : state.setbacksCount,
    innovationScore:
      event.category === 'Innovation Era' || event.category === 'Technology Revolution'
        ? state.innovationScore + 6
        : state.innovationScore,
  };

  // 2. Apply direct financial delta from choice
  if (choice.fundsDelta && choice.fundsDelta !== 0) {
    next = addTransaction(next, {
      type: 'event',
      label: `${event.title}: ${choice.label}`,
      amount: choice.fundsDelta,
    });
  }

  // 3. Apply stage living income / career salary / expenses & savings yield
  const cycleIncome = next.career
    ? next.career.salary
    : stageDef.allowanceOrBaseIncome;
  const uncertaintyMultiplier = next.world.era === 'economic_uncertainty' ? 1.15 : 1.0;
  const cycleExpense = Math.round(stageDef.livingExpensePerCycle * uncertaintyMultiplier);

  if (cycleIncome > 0) {
    next = addTransaction(next, {
      type: 'income',
      label: next.career ? 'Career Income (Cycle)' : 'Support / Allowance (Cycle)',
      amount: cycleIncome,
    });
  }
  if (cycleExpense > 0) {
    next = addTransaction(next, {
      type: 'expense',
      label: 'Living Expenses (Cycle)',
      amount: -cycleExpense,
    });
  }

  // Compound savings yield based on Financial Literacy skill
  if (next.savings > 0) {
    const finLv = next.skills.financial_literacy?.level ?? 0;
    const yieldRate = 0.04 + finLv * 0.025 + (next.world.era === 'stable' ? 0.015 : 0);
    const interest = Math.round(next.savings * yieldRate);
    if (interest > 0) {
      next.savings += interest;
      next.totalIncome += interest;
    }
  }

  // 4. Advance career tenure
  if (next.career) {
    next.career = {
      ...next.career,
      yearsInRole: next.career.yearsInRole + stageDef.yearsPerEvent,
      performance: Math.min(100, next.career.performance + 3),
    };
  }

  // 5. Unlock opportunity if present
  if (choice.unlockOpportunity) {
    next.world = {
      ...next.world,
      activeOpportunities: Array.from(
        new Set([...next.world.activeOpportunities, choice.unlockOpportunity])
      ).slice(-6),
    };
  }

  // 6. Schedule delayed consequence
  if (choice.delayedConsequence) {
    next.pendingConsequences = [
      ...next.pendingConsequences,
      {
        ...choice.delayedConsequence,
        id: createId('cons'),
        sourceEventTitle: event.title,
        sourceChoiceLabel: choice.label,
        turnsRemaining: choice.delayedConsequence.triggerAfterTurns,
      },
    ];
  }

  // 7. Build decision outcome snapshot
  const outcome: DecisionOutcome = {
    eventId: event.id,
    eventTitle: event.title,
    category: event.category,
    choiceId: choice.id,
    choiceLabel: choice.label,
    outcomeText: choice.outcomeText,
    attributeChanges: { ...choice.attributeChanges, ...xpResult.attributeBonuses },
    fundsDelta: choice.fundsDelta ?? 0,
    skillXp: choice.skillXp ?? {},
    unlockedOpportunity: choice.unlockOpportunity,
    scheduledConsequenceTitle: choice.delayedConsequence?.title,
    year: next.world.year,
    age: Math.floor(next.age),
    stageId: next.stageId,
  };

  // 8. Record in history
  next = appendHistory(next, {
    category: 'decision',
    title: event.title,
    description: choice.label,
    outcome: choice.outcomeText,
    deltaSummary: formatDeltaSummary(choice.attributeChanges, choice.fundsDelta),
  });

  // 9. Advance age, turn count, and evolve the world
  const yearsDelta = stageDef.yearsPerEvent;
  next.age = Math.min(76, next.age + yearsDelta);
  next.totalTurns += 1;
  next.stageEventsCompleted += 1;

  const worldUpdate = evolveWorld(
    {
      ...next.world,
      indices: applyWorldDelta(next.world.indices, choice.worldDelta),
    },
    yearsDelta,
    next.decisionTags.length
  );
  next.world = worldUpdate.world;

  if (worldUpdate.eraChanged) {
    next = appendHistory(next, {
      category: 'world',
      title: `World Shift → ${worldUpdate.world.era.replace(/_/g, ' ').toUpperCase()}`,
      description: worldUpdate.newHeadline,
    });
  }

  // 10. Record net worth snapshot
  const netWorth = next.funds + next.savings - next.debt;
  next.netWorthHistory = [
    ...next.netWorthHistory,
    { year: next.world.year, age: Math.floor(next.age), netWorth, balance: next.funds },
  ].slice(-30);

  // 11. Process due delayed consequences
  const delayed = processDelayedConsequences(next);
  next = delayed.state;

  // 12. Evaluate achievements
  const ach = evaluateAchievements(next);
  next = ach.state;

  // 13. Check stage advancement or completion, and queue next event
  next.lastOutcome = outcome;
  const stageCheck = advanceStageIfReady(next);
  next = stageCheck.state;

  if (!stageCheck.completedGame && !stageCheck.stageAdvanced) {
    next.currentEvent = pickNextEvent(next);
  }

  return {
    ok: true,
    message: choice.outcomeText,
    state: next,
    outcome,
    newAchievements: ach.newlyUnlocked.map((a) => a.title),
    stageAdvanced: stageCheck.stageAdvanced,
    newStageName: stageCheck.newStageName,
    completedGame: stageCheck.completedGame,
    triggeredConsequences: delayed.triggeredTitles,
  };
}
