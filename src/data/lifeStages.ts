import {
  AttributeKey,
  AttributeMeta,
  Attributes,
  AvatarId,
  BackgroundDef,
  LifeStageDef,
  LifeStageId,
  SpecializationId,
} from '../types/game';

export const BASE_ATTRIBUTES: Attributes = {
  knowledge: 50,
  technicalSkills: 10,
  adaptability: 30,
  communication: 40,
  financialStability: 20,
  energy: 80,
  confidence: 40,
  creativity: 30,
};

export const ATTRIBUTE_META: AttributeMeta[] = [
  {
    key: 'knowledge',
    label: 'Knowledge',
    shortLabel: 'KNW',
    description: 'Academic depth, curiosity, and breadth of understanding.',
    color: '#4F8EF7',
  },
  {
    key: 'technicalSkills',
    label: 'Technical Skills',
    shortLabel: 'TEC',
    description: 'Hands-on mastery of tools, engineering, and modern systems.',
    color: '#38BDF8',
  },
  {
    key: 'adaptability',
    label: 'Adaptability',
    shortLabel: 'ADP',
    description: 'Speed of learning and resilience when the world shifts.',
    color: '#7C6BF2',
  },
  {
    key: 'communication',
    label: 'Communication',
    shortLabel: 'COM',
    description: 'Clarity of expression, collaboration, and persuasion.',
    color: '#34D399',
  },
  {
    key: 'financialStability',
    label: 'Financial Stability',
    shortLabel: 'FIN',
    description: 'Discipline with resources, savings buffer, and security.',
    color: '#FBBF24',
  },
  {
    key: 'energy',
    label: 'Energy',
    shortLabel: 'ENG',
    description: 'Mental and physical capacity to take on challenges.',
    color: '#2DD4BF',
  },
  {
    key: 'confidence',
    label: 'Confidence',
    shortLabel: 'CNF',
    description: 'Self-assurance in high-stakes decisions and leadership.',
    color: '#F59E0B',
  },
  {
    key: 'creativity',
    label: 'Creativity',
    shortLabel: 'CRT',
    description: 'Original thinking, design intuition, and problem reframing.',
    color: '#A78BFA',
  },
];

export const ATTRIBUTE_MAP: Record<AttributeKey, AttributeMeta> = Object.fromEntries(
  ATTRIBUTE_META.map((m) => [m.key, m])
) as Record<AttributeKey, AttributeMeta>;

export const PERSONAL_INTERESTS = [
  'Computers & Code',
  'Science & Space',
  'Art & Design',
  'Business & Strategy',
  'People & Community',
  'Writing & Media',
  'Data & Logic',
  'Robotics & AI',
  'Health & Psychology',
  'Sustainability',
];

export const AVATAR_OPTIONS: {
  id: AvatarId;
  label: string;
  archetype: string;
  primary: string;
  secondary: string;
}[] = [
  { id: 'nova', label: 'Nova', archetype: 'Strategist', primary: '#4F8EF7', secondary: '#38BDF8' },
  { id: 'atlas', label: 'Atlas', archetype: 'Builder', primary: '#38BDF8', secondary: '#34D399' },
  { id: 'lyra', label: 'Lyra', archetype: 'Creator', primary: '#7C6BF2', secondary: '#A78BFA' },
  { id: 'orion', label: 'Orion', archetype: 'Analyst', primary: '#6366F1', secondary: '#4F8EF7' },
  { id: 'sage', label: 'Sage', archetype: 'Mentor', primary: '#34D399', secondary: '#2DD4BF' },
  { id: 'vega', label: 'Vega', archetype: 'Pioneer', primary: '#F59E0B', secondary: '#7C6BF2' },
];

export const BACKGROUNDS: BackgroundDef[] = [
  {
    id: 'curious_explorer',
    name: 'Curious Explorer',
    subtitle: 'Question every assumption.',
    description:
      'Raised asking how and why things work. Gains an early head start in broad knowledge and learning agility.',
    trait: 'Fast discovery of new ideas',
    bonuses: { knowledge: 8, adaptability: 6, creativity: 3 },
    startingFundsBonus: 100,
    initialInterests: ['Science & Space', 'Data & Logic'],
    accent: '#4F8EF7',
  },
  {
    id: 'creative_thinker',
    name: 'Creative Thinker',
    subtitle: 'See patterns others miss.',
    description:
      'Drawn to sketching, storytelling, and inventing original solutions when standard paths feel narrow.',
    trait: 'Stronger creative & design growth',
    bonuses: { creativity: 10, communication: 4, confidence: 3 },
    startingFundsBonus: 120,
    initialInterests: ['Art & Design', 'Writing & Media'],
    accent: '#A78BFA',
  },
  {
    id: 'technical_learner',
    name: 'Technical Learner',
    subtitle: 'Master systems from the inside out.',
    description:
      'Enjoys taking devices apart and building digital prototypes. Starts ahead in technical foundations.',
    trait: 'Early edge in tech skill tracks',
    bonuses: { technicalSkills: 10, knowledge: 5, adaptability: 2 },
    startingFundsBonus: 150,
    initialInterests: ['Computers & Code', 'Robotics & AI'],
    accent: '#38BDF8',
  },
  {
    id: 'social_communicator',
    name: 'Social Communicator',
    subtitle: 'Turn connections into momentum.',
    description:
      'Energized by teamwork, public speaking, and helping groups find common ground under pressure.',
    trait: 'Elevated leadership & networking',
    bonuses: { communication: 10, confidence: 6, energy: 2 },
    startingFundsBonus: 180,
    initialInterests: ['People & Community', 'Business & Strategy'],
    accent: '#34D399',
  },
  {
    id: 'independent_dreamer',
    name: 'Independent Dreamer',
    subtitle: 'Chart a path nobody else mapped.',
    description:
      'Resourceful and self-directed, thriving on autonomy, steady saving habits, and long-horizon ambition.',
    trait: 'Balanced resilience & resource control',
    bonuses: { adaptability: 7, financialStability: 8, confidence: 4 },
    startingFundsBonus: 260,
    initialInterests: ['Business & Strategy', 'Sustainability'],
    accent: '#FBBF24',
  },
];

export const SPECIALIZATIONS: {
  id: SpecializationId;
  name: string;
  description: string;
  tuition: number;
  attributeBonuses: Partial<Attributes>;
  skillBoosts: Record<string, number>;
  relatedCareerId: string;
}[] = [
  {
    id: 'software_dev',
    name: 'Software Development',
    description: 'Build resilient systems, web platforms, and production applications.',
    tuition: 900,
    attributeBonuses: { technicalSkills: 12, knowledge: 6, adaptability: 4 },
    skillBoosts: { prog_fundamentals: 1, dsa: 1, web_dev: 1 },
    relatedCareerId: 'software_developer',
  },
  {
    id: 'ai',
    name: 'Artificial Intelligence',
    description: 'Design intelligent models, automation pipelines, and applied ML systems.',
    tuition: 1150,
    attributeBonuses: { technicalSkills: 10, knowledge: 10, creativity: 5 },
    skillBoosts: { prog_fundamentals: 1, dsa: 1, ai_ml: 1 },
    relatedCareerId: 'ai_specialist',
  },
  {
    id: 'data_science',
    name: 'Data Science',
    description: 'Transform complex datasets into strategic clarity and forecasts.',
    tuition: 950,
    attributeBonuses: { knowledge: 10, technicalSkills: 8, communication: 4 },
    skillBoosts: { prog_fundamentals: 1, databases: 1, critical_thinking: 1 },
    relatedCareerId: 'data_analyst',
  },
  {
    id: 'cybersecurity',
    name: 'Cybersecurity',
    description: 'Protect critical infrastructure, networks, and digital trust.',
    tuition: 1000,
    attributeBonuses: { technicalSkills: 10, adaptability: 8, confidence: 4 },
    skillBoosts: { prog_fundamentals: 1, cybersecurity: 1, problem_solving: 1 },
    relatedCareerId: 'cybersecurity_pro',
  },
  {
    id: 'business',
    name: 'Business',
    description: 'Lead teams, decode markets, and build sustainable organizations.',
    tuition: 850,
    attributeBonuses: { communication: 8, financialStability: 10, confidence: 6 },
    skillBoosts: { financial_literacy: 1, leadership: 1, decision_making: 1 },
    relatedCareerId: 'business_pro',
  },
  {
    id: 'design',
    name: 'Design',
    description: 'Shape human-centered interfaces, products, and brand narratives.',
    tuition: 800,
    attributeBonuses: { creativity: 12, communication: 7, adaptability: 5 },
    skillBoosts: { creativity_skill: 1, web_dev: 1, teamwork: 1 },
    relatedCareerId: 'designer',
  },
  {
    id: 'research',
    name: 'Research',
    description: 'Advance foundational science, methodology, and peer-reviewed discovery.',
    tuition: 900,
    attributeBonuses: { knowledge: 14, creativity: 6, adaptability: 4 },
    skillBoosts: { critical_thinking: 1, problem_solving: 1, adaptability_skill: 1 },
    relatedCareerId: 'researcher',
  },
];

export const LIFE_STAGES: LifeStageDef[] = [
  {
    id: 'childhood',
    index: 0,
    name: 'Childhood',
    shortName: 'Childhood',
    ageRange: [0, 12],
    theme: 'Discover the World',
    description:
      'Build curiosity, early friendships, foundational habits, and your very first spark of direction.',
    eventsRequired: 4,
    yearsPerEvent: 3,
    livingExpensePerCycle: 0,
    allowanceOrBaseIncome: 120,
    focusAttributes: ['knowledge', 'creativity', 'communication', 'confidence', 'energy'],
    milestones: [
      'Form positive study & curiosity habits',
      'Explore hobbies or early computers',
      'Build confidence with peers & teachers',
    ],
  },
  {
    id: 'teenage',
    index: 1,
    name: 'Teenage Life',
    shortName: 'Teenage',
    ageRange: [13, 18],
    theme: 'Find Your Direction',
    description:
      'Balance exams, competitions, emerging technology, and friendships while discovering what energizes you.',
    eventsRequired: 4,
    yearsPerEvent: 1.5,
    livingExpensePerCycle: 80,
    allowanceOrBaseIncome: 220,
    focusAttributes: ['knowledge', 'technicalSkills', 'adaptability', 'confidence'],
    milestones: [
      'Prepare for decisive examinations',
      'Test your abilities in competitions',
      'Learn a first foundational skill',
    ],
  },
  {
    id: 'higher_ed',
    index: 2,
    name: 'Higher Education',
    shortName: 'Higher Ed',
    ageRange: [18, 23],
    theme: 'Build Your Future',
    description:
      'Choose a specialization, complete ambitious projects, collaborate on teams, and step into internships.',
    eventsRequired: 4,
    yearsPerEvent: 1.25,
    livingExpensePerCycle: 320,
    allowanceOrBaseIncome: 480,
    focusAttributes: ['technicalSkills', 'knowledge', 'communication', 'financialStability'],
    milestones: [
      'Declare a focused specialization',
      'Ship portfolio projects or hackathons',
      'Manage education costs responsibly',
    ],
  },
  {
    id: 'early_career',
    index: 3,
    name: 'Entering Professional Life',
    shortName: 'Early Career',
    ageRange: [23, 30],
    theme: 'Face the Competition',
    description:
      'Step into real markets. Sharpen your resume, pass interviews, navigate workplace rivalry, and earn independence.',
    eventsRequired: 5,
    yearsPerEvent: 1.5,
    livingExpensePerCycle: 680,
    allowanceOrBaseIncome: 750,
    focusAttributes: ['technicalSkills', 'communication', 'financialStability', 'adaptability'],
    milestones: [
      'Secure or launch a meaningful career path',
      'Build emergency savings buffer',
      'Adapt when employers adopt new tools',
    ],
  },
  {
    id: 'midlife',
    index: 4,
    name: 'Professional & Personal Life',
    shortName: 'Midlife',
    ageRange: [30, 50],
    theme: 'Adapt and Grow',
    description:
      'Navigate major industry shifts, lead people, balance responsibilities, pivot boldly, and protect financial resilience.',
    eventsRequired: 5,
    yearsPerEvent: 4,
    livingExpensePerCycle: 1250,
    allowanceOrBaseIncome: 1100,
    focusAttributes: ['adaptability', 'financialStability', 'confidence', 'communication'],
    milestones: [
      'Weather a major technological transformation',
      'Step into leadership or entrepreneurship',
      'Balance ambition, family, and energy',
    ],
  },
  {
    id: 'later_life',
    index: 5,
    name: 'Later Life',
    shortName: 'Later Life',
    ageRange: [50, 72],
    theme: 'Experience, Wisdom and Legacy',
    description:
      'Distill decades of lessons into mentorship, creative legacy projects, financial peace, and enduring contribution.',
    eventsRequired: 4,
    yearsPerEvent: 5,
    livingExpensePerCycle: 900,
    allowanceOrBaseIncome: 1350,
    focusAttributes: ['communication', 'creativity', 'financialStability', 'knowledge'],
    milestones: [
      'Mentor the next generation',
      'Stay curious about emerging technology',
      'Shape the final chapter of your legacy',
    ],
  },
];

export const STAGE_MAP: Record<LifeStageId, LifeStageDef> = Object.fromEntries(
  LIFE_STAGES.map((s) => [s.id, s])
) as Record<LifeStageId, LifeStageDef>;

export const STAGE_ORDER: LifeStageId[] = LIFE_STAGES.map((s) => s.id);
