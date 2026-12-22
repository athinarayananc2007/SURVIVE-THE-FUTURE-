import {
  AdvisorTip,
  AvatarId,
  BackgroundId,
  GameState,
} from '../types/game';
import { BACKGROUNDS, BASE_ATTRIBUTES, STAGE_MAP } from '../data/lifeStages';
import { WORLD_ERAS } from '../data/worldConditions';
import { applyAttributeChanges } from './consequenceEngine';
import { createInitialWorldState } from './worldEngine';
import { pickNextEvent } from './eventEngine';
import { createId } from '../utils/format';

export const GAME_STATE_VERSION = 1;

export interface NewLifeConfig {
  name: string;
  avatarId: AvatarId;
  backgroundId: BackgroundId;
  interests: string[];
}

export function createNewGameState(config: NewLifeConfig): GameState {
  const bg = BACKGROUNDS.find((b) => b.id === config.backgroundId) ?? BACKGROUNDS[0];
  const startingAttrs = applyAttributeChanges(BASE_ATTRIBUTES, bg.bonuses);
  const startingFunds = 350 + bg.startingFundsBonus;
  const now = new Date().toISOString();
  const world = createInitialWorldState();

  const initial: GameState = {
    version: GAME_STATE_VERSION,
    saveId: createId('save'),
    createdAt: now,
    updatedAt: now,
    started: true,
    completed: false,
    character: {
      name: config.name.trim() || 'Alex Mercer',
      avatarId: config.avatarId,
      backgroundId: config.backgroundId,
      interests: config.interests.length > 0 ? config.interests : bg.initialInterests,
      specialization: null,
    },
    age: 6,
    stageId: 'childhood',
    stageEventsCompleted: 0,
    totalTurns: 0,
    attributes: startingAttrs,
    funds: startingFunds,
    savings: 150,
    debt: 0,
    totalIncome: startingFunds,
    totalExpenses: 0,
    netWorthHistory: [{ year: world.year, age: 6, netWorth: startingFunds + 150, balance: startingFunds }],
    transactions: [
      {
        id: createId('tx'),
        year: world.year,
        age: 6,
        stageId: 'childhood',
        type: 'income',
        label: `Starting Family & Background Reserve (${bg.name})`,
        amount: startingFunds,
        balanceAfter: startingFunds,
      },
    ],
    skills: {},
    completedLearningIds: {},
    completedProjectIds: [],
    career: null,
    careerHistory: [],
    world,
    currentEvent: null,
    lastOutcome: null,
    completedEventIds: [],
    pendingConsequences: [],
    resolvedConsequencesCount: 0,
    setbacksCount: 0,
    decisionTags: [],
    unlockedAchievements: [],
    history: [
      {
        id: createId('hist'),
        year: world.year,
        age: 6,
        stageId: 'childhood',
        category: 'stage',
        title: `A New Life Begins: ${config.name.trim() || 'Alex Mercer'}`,
        description: `Started as ${bg.name} during ${WORLD_ERAS[world.era].name}.`,
      },
    ],
    innovationScore: 0,
    mentoringCount: 0,
    endingResult: null,
    aiMode: 'local',
  };

  initial.currentEvent = pickNextEvent(initial);
  return initial;
}

export function validateGameState(raw: unknown): raw is GameState {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Partial<GameState>;
  if (typeof s.version !== 'number') return false;
  if (!s.character || typeof s.character.name !== 'string') return false;
  if (!s.attributes || typeof s.attributes.knowledge !== 'number') return false;
  if (!s.world || typeof s.world.year !== 'number') return false;
  if (!s.stageId || !(s.stageId in STAGE_MAP)) return false;
  if (typeof s.funds !== 'number' || typeof s.age !== 'number') return false;
  return true;
}

export function generateLocalAdvisorTips(state: GameState): AdvisorTip[] {
  const tips: AdvisorTip[] = [];
  const a = state.attributes;

  if (a.energy < 35) {
    tips.push({
      id: 'tip_energy',
      title: 'Protect Your Energy',
      message: `Energy is at ${a.energy}. Resting now prevents forced burnout during intense decisions.`,
      priority: 'warning',
      source: 'local',
      actionHint: 'Rest',
    });
  }

  if (state.stageId === 'higher_ed' && !state.character.specialization) {
    tips.push({
      id: 'tip_spec',
      title: 'Choose Your Specialization',
      message: 'Higher Education is open! Picking a specialization immediately grants foundational skills.',
      priority: 'opportunity',
      source: 'local',
      actionHint: 'Life Stage',
    });
  }

  if (
    (state.stageId === 'early_career' || state.stageId === 'midlife') &&
    !state.career
  ) {
    tips.push({
      id: 'tip_career',
      title: 'Unlock a Career Path',
      message: 'You are in your professional years without an active role. Visit Career to join a track matching your skills.',
      priority: 'opportunity',
      source: 'local',
      actionHint: 'Career',
    });
  }

  if (state.world.era === 'economic_uncertainty' && state.savings < 1000) {
    tips.push({
      id: 'tip_savings',
      title: 'Economic Uncertainty Ahead',
      message: 'Living costs climb in uncertain cycles. Moving extra credits into your Savings Vault adds yield and safety.',
      priority: 'warning',
      source: 'local',
      actionHint: 'Finance',
    });
  }

  if (
    (state.world.era === 'rapid_tech' || state.world.era === 'innovation_era') &&
    (state.skills.ai_ml?.level ?? 0) === 0 &&
    state.stageId !== 'childhood'
  ) {
    tips.push({
      id: 'tip_tech',
      title: `Era Bonus: ${WORLD_ERAS[state.world.era].name}`,
      message: 'Automation is accelerating. Investing in Programming, Cloud, or AI skills compounds income and adaptability.',
      priority: 'info',
      source: 'local',
      actionHint: 'Skills',
    });
  }

  if (tips.length === 0) {
    tips.push({
      id: 'tip_steady',
      title: 'Strong Trajectory',
      message: `Your journey through ${STAGE_MAP[state.stageId].name} is balanced. Tackle a project or advance your next decision to evolve the world.`,
      priority: 'info',
      source: 'local',
      actionHint: 'Overview',
    });
  }

  return tips.slice(0, 3);
}
