export type AttributeKey =
  | 'knowledge'
  | 'technicalSkills'
  | 'adaptability'
  | 'communication'
  | 'financialStability'
  | 'energy'
  | 'confidence'
  | 'creativity';

export type Attributes = Record<AttributeKey, number>;

export type LifeStageId =
  | 'childhood'
  | 'teenage'
  | 'higher_ed'
  | 'early_career'
  | 'midlife'
  | 'later_life';

export type BackgroundId =
  | 'curious_explorer'
  | 'creative_thinker'
  | 'technical_learner'
  | 'social_communicator'
  | 'independent_dreamer';

export type AvatarId = 'nova' | 'atlas' | 'lyra' | 'orion' | 'sage' | 'vega';

export type SpecializationId =
  | 'software_dev'
  | 'ai'
  | 'data_science'
  | 'cybersecurity'
  | 'business'
  | 'design'
  | 'research';

export type CareerId =
  | 'software_developer'
  | 'data_analyst'
  | 'ai_specialist'
  | 'cybersecurity_pro'
  | 'entrepreneur'
  | 'researcher'
  | 'designer'
  | 'business_pro';

export type SkillBranch = 'technology' | 'professional' | 'life';

export type WorldEraId =
  | 'stable'
  | 'rapid_tech'
  | 'economic_uncertainty'
  | 'high_competition'
  | 'innovation_era';

export type WorldEventCategory =
  | 'Technology Revolution'
  | 'Economic Changes'
  | 'Industry Transformation'
  | 'Education Evolution'
  | 'Competition Increase'
  | 'Automation'
  | 'New Opportunities'
  | 'Social Changes'
  | 'Personal Challenges'
  | 'Innovation Era';

export type NavSection =
  | 'landing'
  | 'new_life'
  | 'create'
  | 'overview'
  | 'life'
  | 'skills'
  | 'learning'
  | 'finance'
  | 'world'
  | 'career'
  | 'history'
  | 'achievements'
  | 'settings'
  | 'ending'
  | 'report';

export interface AttributeMeta {
  key: AttributeKey;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
}

export interface BackgroundDef {
  id: BackgroundId;
  name: string;
  subtitle: string;
  description: string;
  trait: string;
  bonuses: Partial<Attributes>;
  startingFundsBonus: number;
  initialInterests: string[];
  accent: string;
}

export interface LifeStageDef {
  id: LifeStageId;
  index: number;
  name: string;
  shortName: string;
  ageRange: [number, number];
  theme: string;
  description: string;
  eventsRequired: number;
  yearsPerEvent: number;
  livingExpensePerCycle: number;
  allowanceOrBaseIncome: number;
  focusAttributes: AttributeKey[];
  milestones: string[];
}

export interface DelayedConsequence {
  id: string;
  sourceEventTitle: string;
  sourceChoiceLabel: string;
  triggerAfterTurns: number;
  turnsRemaining: number;
  title: string;
  description: string;
  attributeChanges?: Partial<Attributes>;
  fundsDelta?: number;
  worldIndexChanges?: Partial<WorldIndices>;
  unlockOpportunity?: string;
  tag?: string;
}

export interface EventChoice {
  id: string;
  label: string;
  summary: string;
  outcomeText: string;
  attributeChanges: Partial<Attributes>;
  fundsDelta?: number;
  energyCost?: number;
  skillXp?: Partial<Record<string, number>>;
  worldDelta?: Partial<WorldIndices>;
  tags?: string[];
  unlockOpportunity?: string;
  requirement?: {
    attribute?: Partial<Attributes>;
    minFunds?: number;
    skillId?: string;
    minSkillLevel?: number;
  };
  delayedConsequence?: Omit<DelayedConsequence, 'id' | 'sourceEventTitle' | 'sourceChoiceLabel' | 'turnsRemaining'>;
}

export interface LifeEventDef {
  id: string;
  stageId: LifeStageId;
  title: string;
  category: WorldEventCategory;
  description: string;
  context?: string;
  eraPreference?: WorldEraId[];
  requiredTags?: string[];
  isAIGenerated?: boolean;
  choices: EventChoice[];
}

export interface DecisionOutcome {
  eventId: string;
  eventTitle: string;
  category: WorldEventCategory;
  choiceId: string;
  choiceLabel: string;
  outcomeText: string;
  attributeChanges: Partial<Attributes>;
  fundsDelta: number;
  skillXp: Partial<Record<string, number>>;
  unlockedOpportunity?: string;
  scheduledConsequenceTitle?: string;
  year: number;
  age: number;
  stageId: LifeStageId;
}

export interface SkillDef {
  id: string;
  name: string;
  branch: SkillBranch;
  tier: 1 | 2 | 3;
  description: string;
  prerequisites: string[];
  costPerLevel: number;
  energyCost: number;
  maxLevel: number;
  attributeBonus: Partial<Attributes>;
  unlocksText: string;
}

export interface SkillProgress {
  level: number;
  xp: number;
}

export interface LearningActivityDef {
  id: string;
  title: string;
  description: string;
  stages: LifeStageId[];
  cost: number;
  energyCost: number;
  attributeChanges: Partial<Attributes>;
  skillXp: Partial<Record<string, number>>;
  category: string;
}

export interface ProjectDef {
  id: string;
  title: string;
  description: string;
  stages: LifeStageId[];
  requiredSkills?: Record<string, number>;
  requiredAttributes?: Partial<Attributes>;
  cost: number;
  energyCost: number;
  rewardFunds: number;
  attributeChanges: Partial<Attributes>;
  skillXp: Partial<Record<string, number>>;
  unlockOpportunity?: string;
  innovationPoints: number;
}

export interface CareerDef {
  id: CareerId;
  title: string;
  field: string;
  description: string;
  requiredSkills: Record<string, number>;
  requiredAttributes: Partial<Attributes>;
  baseSalary: number;
  tiers: {
    level: number;
    title: string;
    salaryMultiplier: number;
    minScore: number;
  }[];
  preferredWorldEras: WorldEraId[];
  accent: string;
}

export interface ActiveCareer {
  careerId: CareerId;
  tierLevel: number;
  yearsInRole: number;
  performance: number; // 0..100
  salary: number;
  startedYear: number;
  startedAge: number;
}

export interface Transaction {
  id: string;
  year: number;
  age: number;
  stageId: LifeStageId;
  type: 'income' | 'expense' | 'savings' | 'reward' | 'education' | 'skill' | 'project' | 'event';
  label: string;
  amount: number; // positive for inflow, negative for outflow
  balanceAfter: number;
}

export interface WorldIndices {
  technology: number;
  economy: number;
  industryStability: number;
  competition: number;
  automation: number;
}

export interface WorldEraDef {
  id: WorldEraId;
  name: string;
  description: string;
  effectSummary: string;
  color: string;
  opportunityBonus: string;
}

export interface WorldHistoryEntry {
  year: number;
  era: WorldEraId;
  headline: string;
  category: WorldEventCategory;
  indices: WorldIndices;
}

export interface WorldState {
  year: number;
  era: WorldEraId;
  indices: WorldIndices;
  activeOpportunities: string[];
  headlines: WorldHistoryEntry[];
  cycleCount: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'Growth' | 'Skills' | 'Finance' | 'Career' | 'Innovation' | 'Legacy';
  icon: string;
}

export type HistoryCategory =
  | 'decision'
  | 'education'
  | 'skill'
  | 'project'
  | 'career'
  | 'finance'
  | 'world'
  | 'achievement'
  | 'stage'
  | 'consequence';

export interface HistoryEntry {
  id: string;
  year: number;
  age: number;
  stageId: LifeStageId;
  category: HistoryCategory;
  title: string;
  description: string;
  outcome?: string;
  deltaSummary?: string;
}

export interface CharacterProfile {
  name: string;
  avatarId: AvatarId;
  backgroundId: BackgroundId;
  interests: string[];
  specialization: SpecializationId | null;
}

export type EndingId =
  | 'adaptable_achiever'
  | 'independent_creator'
  | 'experienced_professional'
  | 'innovation_leader'
  | 'new_beginning';

export interface EndingDef {
  id: EndingId;
  title: string;
  subtitle: string;
  summary: string;
  epilogue: string;
  accent: string;
}

export interface EndingResult {
  ending: EndingDef;
  scores: Record<EndingId, number>;
  lifeScore: number;
  highlights: string[];
  reflection: string;
}

export interface AdvisorTip {
  id: string;
  title: string;
  message: string;
  priority: 'info' | 'warning' | 'opportunity';
  source: 'ai' | 'local';
  actionHint?: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  soundVolume: number;
  animationsEnabled: boolean;
  autoSave: boolean;
}

export interface GameState {
  version: number;
  saveId: string;
  createdAt: string;
  updatedAt: string;
  started: boolean;
  completed: boolean;
  character: CharacterProfile;
  age: number;
  stageId: LifeStageId;
  stageEventsCompleted: number;
  totalTurns: number;
  attributes: Attributes;
  funds: number;
  savings: number;
  debt: number;
  totalIncome: number;
  totalExpenses: number;
  netWorthHistory: { year: number; age: number; netWorth: number; balance: number }[];
  transactions: Transaction[];
  skills: Record<string, SkillProgress>;
  completedLearningIds: Record<string, number>;
  completedProjectIds: string[];
  career: ActiveCareer | null;
  careerHistory: { careerId: CareerId; tierLevel: number; startedAge: number; endedAge: number }[];
  world: WorldState;
  currentEvent: LifeEventDef | null;
  lastOutcome: DecisionOutcome | null;
  completedEventIds: string[];
  pendingConsequences: DelayedConsequence[];
  resolvedConsequencesCount: number;
  setbacksCount: number;
  decisionTags: string[];
  unlockedAchievements: { id: string; year: number; age: number }[];
  history: HistoryEntry[];
  innovationScore: number;
  mentoringCount: number;
  endingResult: EndingResult | null;
  aiMode: 'api' | 'local';
}
