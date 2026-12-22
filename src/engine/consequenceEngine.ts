import {
  AchievementDef,
  AttributeKey,
  Attributes,
  GameState,
  HistoryEntry,
  SkillProgress,
  Transaction,
} from '../types/game';
import { ACHIEVEMENTS } from '../data/achievements';
import { SKILL_MAP } from '../data/skills';
import { clamp, createId, formatDeltaSummary } from '../utils/format';

export function applyAttributeChanges(
  attrs: Attributes,
  changes?: Partial<Attributes>
): Attributes {
  if (!changes) return { ...attrs };
  const next = { ...attrs };
  for (const key of Object.keys(changes) as AttributeKey[]) {
    const delta = changes[key];
    if (typeof delta === 'number') {
      next[key] = clamp(next[key] + delta);
    }
  }
  return next;
}

export function applySkillXp(
  skills: Record<string, SkillProgress>,
  xpGrants?: Partial<Record<string, number>>
): {
  skills: Record<string, SkillProgress>;
  leveledUp: string[];
  attributeBonuses: Partial<Attributes>;
} {
  const next: Record<string, SkillProgress> = { ...skills };
  const leveledUp: string[] = [];
  const attributeBonuses: Partial<Attributes> = {};

  if (!xpGrants) return { skills: next, leveledUp, attributeBonuses };

  for (const [skillId, amount] of Object.entries(xpGrants)) {
    if (!amount || amount <= 0) continue;
    const def = SKILL_MAP[skillId];
    if (!def) continue;

    const current = next[skillId] ? { ...next[skillId] } : { level: 0, xp: 0 };
    if (current.level >= def.maxLevel) continue;

    current.xp += Math.round(amount);
    const threshold = 100;
    while (current.xp >= threshold && current.level < def.maxLevel) {
      current.xp -= threshold;
      current.level += 1;
      leveledUp.push(def.name);
      for (const [ak, av] of Object.entries(def.attributeBonus)) {
        const key = ak as AttributeKey;
        attributeBonuses[key] = (attributeBonuses[key] ?? 0) + (av ?? 0);
      }
    }
    if (current.level >= def.maxLevel) {
      current.xp = 0;
    }
    next[skillId] = current;
  }

  return { skills: next, leveledUp, attributeBonuses };
}

export function getTotalSkillLevels(skills: Record<string, SkillProgress>): number {
  return Object.values(skills).reduce((sum, s) => sum + s.level, 0);
}

export function addTransaction(
  state: GameState,
  tx: Omit<Transaction, 'id' | 'year' | 'age' | 'stageId' | 'balanceAfter'>
): GameState {
  const nextFunds = state.funds + tx.amount;
  // Guardrail against negative balance unless explicitly an event/expense/consequence debt event
  const clampedFunds = tx.type === 'event' ? Math.max(-500, Math.round(nextFunds)) : Math.max(0, Math.round(nextFunds));
  const actualDelta = clampedFunds - state.funds;

  const entry: Transaction = {
    id: createId('tx'),
    year: state.world.year,
    age: Math.floor(state.age),
    stageId: state.stageId,
    type: tx.type,
    label: tx.label,
    amount: actualDelta,
    balanceAfter: clampedFunds,
  };

  return {
    ...state,
    funds: clampedFunds,
    totalIncome: actualDelta > 0 ? state.totalIncome + actualDelta : state.totalIncome,
    totalExpenses: actualDelta < 0 ? state.totalExpenses + Math.abs(actualDelta) : state.totalExpenses,
    transactions: [entry, ...state.transactions].slice(0, 80),
  };
}

export function appendHistory(
  state: GameState,
  entry: Omit<HistoryEntry, 'id' | 'year' | 'age' | 'stageId'>
): GameState {
  const full: HistoryEntry = {
    id: createId('hist'),
    year: state.world.year,
    age: Math.floor(state.age),
    stageId: state.stageId,
    ...entry,
  };
  return {
    ...state,
    history: [full, ...state.history],
  };
}

export function processDelayedConsequences(state: GameState): {
  state: GameState;
  triggeredTitles: string[];
} {
  let next = { ...state };
  const remaining = [];
  const triggeredTitles: string[] = [];

  for (const item of state.pendingConsequences) {
    const updatedTurns = item.turnsRemaining - 1;
    if (updatedTurns <= 0) {
      triggeredTitles.push(item.title);
      next.attributes = applyAttributeChanges(next.attributes, item.attributeChanges);
      if (item.fundsDelta) {
        next = addTransaction(next, {
          type: 'event',
          label: `Follow-up: ${item.title}`,
          amount: item.fundsDelta,
        });
      }
      if (item.unlockOpportunity) {
        next.world = {
          ...next.world,
          activeOpportunities: Array.from(
            new Set([...next.world.activeOpportunities, item.unlockOpportunity])
          ).slice(-6),
        };
      }
      next.resolvedConsequencesCount += 1;
      if ((item.fundsDelta ?? 0) < 0 || Object.values(item.attributeChanges ?? {}).some((v) => (v ?? 0) < 0)) {
        next.setbacksCount += 1;
      }
      next = appendHistory(next, {
        category: 'consequence',
        title: `Delayed Outcome: ${item.title}`,
        description: item.description,
        outcome: `Echo of "${item.sourceChoiceLabel}" (${item.sourceEventTitle}).`,
        deltaSummary: formatDeltaSummary(item.attributeChanges, item.fundsDelta),
      });
    } else {
      remaining.push({ ...item, turnsRemaining: updatedTurns });
    }
  }

  next.pendingConsequences = remaining;
  return { state: next, triggeredTitles };
}

export function evaluateAchievements(state: GameState): {
  state: GameState;
  newlyUnlocked: AchievementDef[];
} {
  const existing = new Set(state.unlockedAchievements.map((a) => a.id));
  const totalSkillLevels = getTotalSkillLevels(state.skills);

  const checks: Record<string, boolean> = {
    first_skill: totalSkillLevels >= 1,
    first_project: state.completedProjectIds.length >= 1,
    knowledge_explorer: state.attributes.knowledge >= 75,
    adaptability_master: state.attributes.adaptability >= 75,
    financially_responsible: state.savings >= 2500 || state.attributes.financialStability >= 70,
    innovation_pioneer: state.innovationScore >= 50,
    career_milestone:
      (state.career?.tierLevel ?? 0) >= 2 ||
      state.careerHistory.some((c) => c.tierLevel >= 2),
    lifelong_learner: totalSkillLevels >= 6,
    community_mentor:
      state.mentoringCount >= 1 ||
      state.decisionTags.includes('active_mentor') ||
      state.completedProjectIds.includes('proj_community_workshop'),
  };

  let next = { ...state };
  const newlyUnlocked: AchievementDef[] = [];

  for (const def of ACHIEVEMENTS) {
    if (!existing.has(def.id) && checks[def.id]) {
      next.unlockedAchievements = [
        ...next.unlockedAchievements,
        { id: def.id, year: state.world.year, age: Math.floor(state.age) },
      ];
      next = appendHistory(next, {
        category: 'achievement',
        title: `Achievement: ${def.title}`,
        description: def.description,
      });
      newlyUnlocked.push(def);
    }
  }

  return { state: next, newlyUnlocked };
}
