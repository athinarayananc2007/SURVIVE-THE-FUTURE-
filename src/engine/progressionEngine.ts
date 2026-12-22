import {
  CareerId,
  GameState,
  LearningActivityDef,
  ProjectDef,
  SkillDef,
} from '../types/game';
import { SKILL_MAP } from '../data/skills';
import { CAREER_MAP } from '../data/careers';
import {
  addTransaction,
  appendHistory,
  applyAttributeChanges,
  applySkillXp,
  evaluateAchievements,
} from './consequenceEngine';
import { formatCredits, formatDeltaSummary } from '../utils/format';

export interface ActionResult {
  ok: boolean;
  message: string;
  state: GameState;
  newAchievements: string[];
}

export function canUnlockOrUpgradeSkill(
  state: GameState,
  skill: SkillDef
): { ok: boolean; reason?: string; cost: number } {
  const currentLevel = state.skills[skill.id]?.level ?? 0;
  const cost = Math.round(skill.costPerLevel * (1 + currentLevel * 0.45));

  if (currentLevel >= skill.maxLevel) {
    return { ok: false, reason: 'Already at max level', cost };
  }
  for (const prereqId of skill.prerequisites) {
    const prereqLevel = state.skills[prereqId]?.level ?? 0;
    if (prereqLevel < 1) {
      return {
        ok: false,
        reason: `Requires ${SKILL_MAP[prereqId]?.name ?? prereqId}`,
        cost,
      };
    }
  }
  if (state.funds < cost) {
    return { ok: false, reason: `Need ${formatCredits(cost)}`, cost };
  }
  if (state.attributes.energy < skill.energyCost) {
    return { ok: false, reason: `Need ${skill.energyCost} Energy`, cost };
  }
  return { ok: true, cost };
}

export function upgradeSkill(state: GameState, skill: SkillDef): ActionResult {
  const check = canUnlockOrUpgradeSkill(state, skill);
  if (!check.ok) {
    return { ok: false, message: check.reason ?? 'Cannot learn skill yet.', state, newAchievements: [] };
  }

  const prevLevel = state.skills[skill.id]?.level ?? 0;
  const nextLevel = prevLevel + 1;

  let next: GameState = {
    ...state,
    skills: {
      ...state.skills,
      [skill.id]: { level: nextLevel, xp: 0 },
    },
    attributes: applyAttributeChanges(state.attributes, {
      ...skill.attributeBonus,
      energy: -skill.energyCost,
    }),
  };

  next = addTransaction(next, {
    type: 'skill',
    label: `Skill: ${skill.name} (Lv.${nextLevel})`,
    amount: -check.cost,
  });

  next = appendHistory(next, {
    category: 'skill',
    title: `${prevLevel === 0 ? 'Learned' : 'Upgraded'} ${skill.name} (Lv.${nextLevel})`,
    description: skill.description,
    deltaSummary: formatDeltaSummary(
      { ...skill.attributeBonus, energy: -skill.energyCost },
      -check.cost
    ),
  });

  const ach = evaluateAchievements(next);
  next = ach.state;

  return {
    ok: true,
    message: `${skill.name} reached Level ${nextLevel}.`,
    state: next,
    newAchievements: ach.newlyUnlocked.map((a) => a.title),
  };
}

export function performLearningActivity(
  state: GameState,
  activity: LearningActivityDef
): ActionResult {
  if (!activity.stages.includes(state.stageId)) {
    return { ok: false, message: 'Not available in your current life stage.', state, newAchievements: [] };
  }
  if (state.funds < activity.cost) {
    return { ok: false, message: `Need ${formatCredits(activity.cost)}.`, state, newAchievements: [] };
  }
  if (state.attributes.energy < activity.energyCost) {
    return { ok: false, message: `Need ${activity.energyCost} Energy. Rest first to recover.`, state, newAchievements: [] };
  }

  const xpResult = applySkillXp(state.skills, activity.skillXp);
  let next: GameState = {
    ...state,
    skills: xpResult.skills,
    attributes: applyAttributeChanges(state.attributes, {
      ...activity.attributeChanges,
      ...xpResult.attributeBonuses,
      energy: -activity.energyCost,
    }),
    completedLearningIds: {
      ...state.completedLearningIds,
      [activity.id]: (state.completedLearningIds[activity.id] ?? 0) + 1,
    },
  };

  if (activity.cost > 0) {
    next = addTransaction(next, {
      type: 'education',
      label: `Learning: ${activity.title}`,
      amount: -activity.cost,
    });
  }

  const levelNote =
    xpResult.leveledUp.length > 0 ? ` Leveled up: ${xpResult.leveledUp.join(', ')}.` : '';

  next = appendHistory(next, {
    category: 'education',
    title: activity.title,
    description: activity.description,
    outcome: `Applied focused study.${levelNote}`,
    deltaSummary: formatDeltaSummary(
      { ...activity.attributeChanges, energy: -activity.energyCost },
      -activity.cost
    ),
  });

  const ach = evaluateAchievements(next);
  next = ach.state;

  return {
    ok: true,
    message: `Completed ${activity.title}.${levelNote}`,
    state: next,
    newAchievements: ach.newlyUnlocked.map((a) => a.title),
  };
}

export function canStartProject(
  state: GameState,
  project: ProjectDef
): { ok: boolean; reason?: string } {
  if (state.completedProjectIds.includes(project.id)) {
    return { ok: false, reason: 'Already completed' };
  }
  if (!project.stages.includes(state.stageId)) {
    return { ok: false, reason: 'Available in another life stage' };
  }
  if (project.requiredSkills) {
    for (const [sid, minLv] of Object.entries(project.requiredSkills)) {
      if ((state.skills[sid]?.level ?? 0) < minLv) {
        return {
          ok: false,
          reason: `Requires ${SKILL_MAP[sid]?.name ?? sid} Lv.${minLv}`,
        };
      }
    }
  }
  if (project.requiredAttributes) {
    for (const [attr, minVal] of Object.entries(project.requiredAttributes)) {
      if (state.attributes[attr as keyof typeof state.attributes] < (minVal ?? 0)) {
        return { ok: false, reason: `Requires ${attr} ${minVal}+` };
      }
    }
  }
  if (state.funds < project.cost) {
    return { ok: false, reason: `Need ${formatCredits(project.cost)}` };
  }
  if (state.attributes.energy < project.energyCost) {
    return { ok: false, reason: `Need ${project.energyCost} Energy` };
  }
  return { ok: true };
}

export function completeProject(state: GameState, project: ProjectDef): ActionResult {
  const check = canStartProject(state, project);
  if (!check.ok) {
    return { ok: false, message: check.reason ?? 'Requirements not met.', state, newAchievements: [] };
  }

  const xpResult = applySkillXp(state.skills, project.skillXp);
  const eraBonus = state.world.era === 'innovation_era' ? 1.25 : 1.0;
  const reward = Math.round(project.rewardFunds * eraBonus);

  let next: GameState = {
    ...state,
    skills: xpResult.skills,
    completedProjectIds: [...state.completedProjectIds, project.id],
    innovationScore: state.innovationScore + project.innovationPoints,
    mentoringCount:
      project.id === 'proj_community_workshop' ? state.mentoringCount + 1 : state.mentoringCount,
    attributes: applyAttributeChanges(state.attributes, {
      ...project.attributeChanges,
      ...xpResult.attributeBonuses,
      energy: -project.energyCost,
    }),
  };

  if (project.cost > 0) {
    next = addTransaction(next, {
      type: 'project',
      label: `Project Cost: ${project.title}`,
      amount: -project.cost,
    });
  }
  next = addTransaction(next, {
    type: 'reward',
    label: `Project Reward: ${project.title}`,
    amount: reward,
  });

  if (project.unlockOpportunity) {
    next.world = {
      ...next.world,
      activeOpportunities: Array.from(
        new Set([...next.world.activeOpportunities, project.unlockOpportunity])
      ).slice(-6),
    };
  }

  const levelNote =
    xpResult.leveledUp.length > 0 ? ` Leveled up: ${xpResult.leveledUp.join(', ')}.` : '';

  next = appendHistory(next, {
    category: 'project',
    title: `Project Shipped: ${project.title}`,
    description: project.description,
    outcome: `Earned ${formatCredits(reward)} & +${project.innovationPoints} Innovation.${levelNote}`,
    deltaSummary: formatDeltaSummary(
      { ...project.attributeChanges, energy: -project.energyCost },
      reward - project.cost
    ),
  });

  const ach = evaluateAchievements(next);
  next = ach.state;

  return {
    ok: true,
    message: `Shipped ${project.title}! Earned ${formatCredits(reward)}.${levelNote}`,
    state: next,
    newAchievements: ach.newlyUnlocked.map((a) => a.title),
  };
}

export function canJoinCareer(
  state: GameState,
  careerId: CareerId
): { ok: boolean; reason?: string } {
  if (state.stageId === 'childhood' || state.stageId === 'teenage') {
    return { ok: false, reason: 'Unlocks in Higher Education / Early Career' };
  }
  const career = CAREER_MAP[careerId];
  if (!career) return { ok: false, reason: 'Unknown career' };

  if (state.career?.careerId === careerId) {
    return { ok: false, reason: 'Current career' };
  }

  for (const [sid, minLv] of Object.entries(career.requiredSkills)) {
    if ((state.skills[sid]?.level ?? 0) < minLv) {
      return { ok: false, reason: `Need ${SKILL_MAP[sid]?.name ?? sid} Lv.${minLv}` };
    }
  }
  for (const [attr, minVal] of Object.entries(career.requiredAttributes)) {
    if (state.attributes[attr as keyof typeof state.attributes] < (minVal ?? 0)) {
      return { ok: false, reason: `Need ${attr} ${minVal}+` };
    }
  }
  return { ok: true };
}

export function joinCareer(state: GameState, careerId: CareerId): ActionResult {
  const check = canJoinCareer(state, careerId);
  if (!check.ok) {
    return { ok: false, message: check.reason ?? 'Cannot start career.', state, newAchievements: [] };
  }
  const career = CAREER_MAP[careerId];
  const eraMatch = career.preferredWorldEras.includes(state.world.era);
  const salary = Math.round(career.baseSalary * (eraMatch ? 1.15 : 1.0));

  const nextHistory = state.career
    ? [
        ...state.careerHistory,
        {
          careerId: state.career.careerId,
          tierLevel: state.career.tierLevel,
          startedAge: state.career.startedAge,
          endedAge: Math.floor(state.age),
        },
      ]
    : state.careerHistory;

  let next: GameState = {
    ...state,
    careerHistory: nextHistory,
    career: {
      careerId,
      tierLevel: 1,
      yearsInRole: 0,
      performance: 58,
      salary,
      startedYear: state.world.year,
      startedAge: Math.floor(state.age),
    },
    attributes: applyAttributeChanges(state.attributes, {
      confidence: 6,
      financialStability: 6,
    }),
  };

  next = addTransaction(next, {
    type: 'income',
    label: `Signing Bonus: ${career.title}`,
    amount: Math.round(salary * 0.4),
  });

  next = appendHistory(next, {
    category: 'career',
    title: `Joined Career: ${career.title}`,
    description: `${career.tiers[0].title} (${career.field})${eraMatch ? ' — high demand in current world era!' : ''}`,
    deltaSummary: formatDeltaSummary({ confidence: 6, financialStability: 6 }, Math.round(salary * 0.4)),
  });

  const ach = evaluateAchievements(next);
  next = ach.state;

  return {
    ok: true,
    message: `Started as ${career.tiers[0].title} (${formatCredits(salary)}/cycle).`,
    state: next,
    newAchievements: ach.newlyUnlocked.map((a) => a.title),
  };
}

export function attemptPromotion(state: GameState): ActionResult {
  if (!state.career) {
    return { ok: false, message: 'Join a career path first.', state, newAchievements: [] };
  }
  const career = CAREER_MAP[state.career.careerId];
  const nextTier = career.tiers.find((t) => t.level === state.career!.tierLevel + 1);
  if (!nextTier) {
    return { ok: false, message: 'Already at the pinnacle tier!', state, newAchievements: [] };
  }
  if (state.attributes.energy < 15) {
    return { ok: false, message: 'Need at least 15 Energy to prepare a promotion review.', state, newAchievements: [] };
  }

  const readiness = Math.round(
    (state.attributes.knowledge +
      state.attributes.technicalSkills +
      state.attributes.communication +
      state.attributes.adaptability +
      state.attributes.confidence) /
      5 +
      state.career.yearsInRole * 2.5 +
      state.completedProjectIds.length * 3
  );

  if (readiness < nextTier.minScore) {
    let next: GameState = {
      ...state,
      attributes: applyAttributeChanges(state.attributes, { energy: -8 }),
    };
    return {
      ok: false,
      message: `Readiness ${readiness}/${nextTier.minScore}. Build attributes, skills, or projects first.`,
      state: next,
      newAchievements: [],
    };
  }

  const eraMatch = career.preferredWorldEras.includes(state.world.era);
  const newSalary = Math.round(career.baseSalary * nextTier.salaryMultiplier * (eraMatch ? 1.15 : 1.0));

  let next: GameState = {
    ...state,
    career: {
      ...state.career,
      tierLevel: nextTier.level,
      salary: newSalary,
      performance: Math.min(100, state.career.performance + 10),
    },
    attributes: applyAttributeChanges(state.attributes, {
      confidence: 8,
      financialStability: 8,
      energy: -15,
    }),
  };

  next = addTransaction(next, {
    type: 'reward',
    label: `Promotion Bonus: ${nextTier.title}`,
    amount: Math.round(newSalary * 0.5),
  });

  next = appendHistory(next, {
    category: 'career',
    title: `Promoted to ${nextTier.title}`,
    description: `Advanced to Tier ${nextTier.level} in ${career.title}. New cycle salary: ${formatCredits(newSalary)}.`,
    deltaSummary: formatDeltaSummary({ confidence: 8, financialStability: 8 }, Math.round(newSalary * 0.5)),
  });

  const ach = evaluateAchievements(next);
  next = ach.state;

  return {
    ok: true,
    message: `Promoted to ${nextTier.title}! Salary rose to ${formatCredits(newSalary)}/cycle.`,
    state: next,
    newAchievements: ach.newlyUnlocked.map((a) => a.title),
  };
}

export function depositSavings(state: GameState, amount: number): ActionResult {
  const clean = Math.round(amount);
  if (clean <= 0 || clean > state.funds) {
    return { ok: false, message: 'Invalid deposit amount.', state, newAchievements: [] };
  }
  let next: GameState = {
    ...state,
    savings: state.savings + clean,
    attributes: applyAttributeChanges(state.attributes, {
      financialStability: clean >= 300 ? 3 : 1,
    }),
  };
  next = addTransaction(next, {
    type: 'savings',
    label: 'Transferred to Savings Vault',
    amount: -clean,
  });

  const ach = evaluateAchievements(next);
  next = ach.state;

  return {
    ok: true,
    message: `Saved ${formatCredits(clean)} into your vault.`,
    state: next,
    newAchievements: ach.newlyUnlocked.map((a) => a.title),
  };
}

export function withdrawSavings(state: GameState, amount: number): ActionResult {
  const clean = Math.round(amount);
  if (clean <= 0 || clean > state.savings) {
    return { ok: false, message: 'Invalid withdrawal amount.', state, newAchievements: [] };
  }
  let next: GameState = {
    ...state,
    savings: state.savings - clean,
  };
  next = addTransaction(next, {
    type: 'savings',
    label: 'Withdrew from Savings Vault',
    amount: clean,
  });
  return {
    ok: true,
    message: `Withdrew ${formatCredits(clean)} to active balance.`,
    state: next,
    newAchievements: [],
  };
}

export function takeRest(state: GameState): ActionResult {
  const recovery = state.attributes.energy >= 92 ? 8 : 24;
  let next: GameState = {
    ...state,
    attributes: applyAttributeChanges(state.attributes, {
      energy: recovery,
      adaptability: 1,
    }),
  };
  const cost = state.stageId === 'childhood' ? 0 : 40;
  if (cost > 0 && state.funds >= cost) {
    next = addTransaction(next, {
      type: 'expense',
      label: 'Rest & Recharge',
      amount: -cost,
    });
  }
  return {
    ok: true,
    message: `Recovered +${recovery} Energy.`,
    state: next,
    newAchievements: [],
  };
}
