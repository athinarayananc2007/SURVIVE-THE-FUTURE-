import { GameState, LifeEventDef } from '../types/game';
import { LIFE_EVENTS } from '../data/events';
import { WORLD_ERAS } from '../data/worldConditions';
import { createId } from '../utils/format';

/**
 * Generates a contextual event locally using player age, stage, attributes,
 * skills, world era, and recent decisions. Used when no AI API key is present
 * or when all curated stage events have been seen.
 */
export function generateContextualLocalEvent(state: GameState): LifeEventDef {
  const eraDef = WORLD_ERAS[state.world.era];
  const lowEnergy = state.attributes.energy < 35;
  const lowFinance = state.funds < 300 || state.attributes.financialStability < 30;
  const highTech = state.attributes.technicalSkills >= 45;

  if (lowEnergy) {
    return {
      id: createId('dyn_energy'),
      stageId: state.stageId,
      title: 'Signals of Exhaustion',
      category: 'Personal Challenges',
      description: `Your calendar has been intense during this ${eraDef.name} period, and your energy reserves are running low. How will you respond before fatigue compounds?`,
      isAIGenerated: true,
      choices: [
        {
          id: 'dyn_rest_reset',
          label: 'Schedule a full restorative reset',
          summary: 'Protect long-term clarity and recover stamina.',
          outcomeText: 'Quiet rest restores both energy and sharper judgment for the choices ahead.',
          attributeChanges: { energy: 24, adaptability: 4, confidence: 3 },
        },
        {
          id: 'dyn_streamline_routine',
          label: 'Redesign your weekly priorities',
          summary: 'Cut low-value obligations and preserve steady pace.',
          outcomeText: 'Trimming noise gives you breathing room while keeping momentum alive.',
          attributeChanges: { energy: 14, adaptability: 6 },
          skillXp: { time_management: 45 },
        },
        {
          id: 'dyn_push_hard',
          label: 'Power through one final sprint',
          summary: 'Capture immediate gain despite the cost.',
          outcomeText: 'You hit the short-term goal, though recovery becomes urgent afterward.',
          attributeChanges: { knowledge: 4, confidence: 3, energy: -8 },
          fundsDelta: state.stageId === 'childhood' ? 60 : 350,
        },
      ],
    };
  }

  if (lowFinance && state.stageId !== 'childhood') {
    return {
      id: createId('dyn_finance'),
      stageId: state.stageId,
      title: 'Cashflow Crossroads',
      category: 'Economic Changes',
      description: `Amid a ${eraDef.name}, your financial cushion looks thinner than you would like. A modest freelance contract and a budgeting workshop appear simultaneously.`,
      isAIGenerated: true,
      choices: [
        {
          id: 'dyn_take_contract',
          label: 'Take the short-term project contract',
          summary: 'Rebuild cash buffer rapidly with focused execution.',
          outcomeText: 'Timely delivery adds welcome liquidity and boosts your confidence.',
          attributeChanges: { financialStability: 9, confidence: 4, energy: -10 },
          fundsDelta: state.stageId === 'teenage' ? 280 : 750,
        },
        {
          id: 'dyn_audit_finances',
          label: 'Audit expenses and automate savings habits',
          summary: 'Build lasting control rather than chasing a one-off check.',
          outcomeText: 'You plug three silent leaks and establish a calmer monthly rhythm.',
          attributeChanges: { financialStability: 10, adaptability: 4 },
          skillXp: { financial_literacy: 50, resource_management: 35 },
        },
        {
          id: 'dyn_seek_mentor',
          label: 'Ask an experienced mentor to review your strategy',
          summary: 'Uncover blind spots before making your next move.',
          outcomeText: 'Their practical roadmap helps you avoid two costly mistakes.',
          attributeChanges: { knowledge: 5, communication: 5, financialStability: 5 },
        },
      ],
    };
  }

  if (highTech && (state.world.era === 'rapid_tech' || state.world.era === 'innovation_era')) {
    return {
      id: createId('dyn_tech_wave'),
      stageId: state.stageId,
      title: 'Breakthrough Opportunity in Your Field',
      category: 'Technology Revolution',
      description: `Your technical background stands out as the world enters ${eraDef.name}. A small team invites you to collaborate on an emerging capability.`,
      isAIGenerated: true,
      choices: [
        {
          id: 'dyn_lead_prototype',
          label: 'Co-lead the prototype build',
          summary: 'Combine curiosity and technical rigor under pressure.',
          outcomeText: 'The working prototype sparks fresh recognition and advances your skills sharply.',
          attributeChanges: { technicalSkills: 8, adaptability: 6, creativity: 5, energy: -9 },
          fundsDelta: 650,
          skillXp: { ai_ml: 45, teamwork: 35 },
        },
        {
          id: 'dyn_document_strategy',
          label: 'Lead system architecture & risk review',
          summary: 'Keep the breakthrough reliable, secure, and scalable.',
          outcomeText: 'Your structured guardrails turn a risky experiment into a dependable tool.',
          attributeChanges: { knowledge: 7, confidence: 6, financialStability: 4 },
          fundsDelta: 480,
          skillXp: { cybersecurity: 35, critical_thinking: 40 },
        },
        {
          id: 'dyn_share_openly',
          label: 'Document lessons for the wider community',
          summary: 'Grow reputation by teaching what you discover.',
          outcomeText: 'People remember builders who explain complex shifts clearly.',
          attributeChanges: { communication: 8, confidence: 5, adaptability: 4 },
          skillXp: { comm_skill: 45 },
        },
      ],
    };
  }

  return {
    id: createId('dyn_adapt'),
    stageId: state.stageId,
    title: `Adapting to ${eraDef.name}`,
    category: 'Industry Transformation',
    description: `New expectations sweep across your circle during ${state.world.year}. Staying curious is your strongest advantage—how do you invest this chapter?`,
    isAIGenerated: true,
    choices: [
      {
        id: 'dyn_learn_new',
        label: 'Learn an emerging skill outside your comfort zone',
        summary: 'Expand range and future-proof your profile.',
        outcomeText: 'Stretching into new territory unlocks confidence and sharper perspective.',
        attributeChanges: { adaptability: 8, knowledge: 5, technicalSkills: 4, energy: -7 },
        skillXp: { adaptability_skill: 50, problem_solving: 30 },
      },
      {
        id: 'dyn_create_original',
        label: 'Start a focused creative experiment',
        summary: 'Turn reflection into something tangible you can share.',
        outcomeText: 'Making something original separates your voice from the crowd.',
        attributeChanges: { creativity: 8, confidence: 5, communication: 4, energy: -5 },
        skillXp: { creativity_skill: 50 },
      },
      {
        id: 'dyn_build_reserves',
        label: 'Strengthen relationships and savings reserves',
        summary: 'Fortify the quiet foundations that endure any shift.',
        outcomeText: 'Steady reserves and trusted allies make every future leap lighter.',
        attributeChanges: { financialStability: 7, communication: 6, energy: 6 },
        fundsDelta: state.stageId === 'childhood' ? 80 : 420,
      },
    ],
  };
}

export function pickNextEvent(state: GameState): LifeEventDef {
  const completedSet = new Set(state.completedEventIds);
  const stagePool = LIFE_EVENTS.filter(
    (e) => e.stageId === state.stageId && !completedSet.has(e.id)
  );

  if (stagePool.length === 0) {
    return generateContextualLocalEvent(state);
  }

  // Lightly favor events aligned with current world era while avoiding repeats
  const eraMatches = stagePool.filter((e) => e.eraPreference?.includes(state.world.era));
  const candidates = eraMatches.length > 0 ? eraMatches : stagePool;

  // Deterministic-feeling yet varied selection
  const index = (state.totalTurns + Math.floor(state.age) + state.completedEventIds.length) % candidates.length;
  return candidates[index];
}
