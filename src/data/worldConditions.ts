import { WorldEraDef, WorldEraId, WorldEventCategory } from '../types/game';

export const WORLD_ERAS: Record<WorldEraId, WorldEraDef> = {
  stable: {
    id: 'stable',
    name: 'Stable World',
    description: 'Predictable markets, steady education systems, and gradual technological progress.',
    effectSummary: 'Balanced costs, reliable savings yield, steady hiring.',
    color: '#34D399',
    opportunityBonus: 'Steady mentorship and scholarship programs.',
  },
  rapid_tech: {
    id: 'rapid_tech',
    name: 'Rapid Technological Growth',
    description: 'Breakthrough platforms reshape workflows annually; outdated methods lose relevance quickly.',
    effectSummary: 'Higher reward for tech skills and adaptability; faster automation.',
    color: '#4F8EF7',
    opportunityBonus: 'Surge in engineering, AI, and cloud opportunities.',
  },
  economic_uncertainty: {
    id: 'economic_uncertainty',
    name: 'Economic Uncertainty',
    description: 'Tighter budgets and cautious employers reward savings discipline and resilient roles.',
    effectSummary: 'Living expenses rise slightly; strong savings protect stability.',
    color: '#F59E0B',
    opportunityBonus: 'High value placed on security, finance, and efficiency.',
  },
  high_competition: {
    id: 'high_competition',
    name: 'High Competition',
    description: 'A crowded global talent pool lifts standards for portfolios, interviews, and leadership.',
    effectSummary: 'Projects and differentiated skills stand out dramatically.',
    color: '#F87171',
    opportunityBonus: 'Top performers earn accelerated promotion pathways.',
  },
  innovation_era: {
    id: 'innovation_era',
    name: 'Innovation Era',
    description: 'Cross-disciplinary breakthroughs reward creativity, curiosity, and bold experimentation.',
    effectSummary: 'Bonus income for original projects, founders, and researchers.',
    color: '#A78BFA',
    opportunityBonus: 'New frontier careers, grants, and startup funding open.',
  },
};

export const ERA_LIST: WorldEraDef[] = Object.values(WORLD_ERAS);

export const WORLD_HEADLINES: {
  era: WorldEraId;
  category: WorldEventCategory;
  headline: string;
}[] = [
  { era: 'stable', category: 'Education Evolution', headline: 'Universities expand modular lifelong learning credentials.' },
  { era: 'stable', category: 'Social Changes', headline: 'Hybrid community hubs revive local mentorship networks.' },
  { era: 'rapid_tech', category: 'Technology Revolution', headline: 'Next-generation AI assistants enter everyday classrooms and offices.' },
  { era: 'rapid_tech', category: 'Automation', headline: 'Automated tooling absorbs routine analysis across global industries.' },
  { era: 'rapid_tech', category: 'Industry Transformation', headline: 'Cloud-native platforms replace legacy infrastructure worldwide.' },
  { era: 'economic_uncertainty', category: 'Economic Changes', headline: 'Global markets tighten credit as organizations prioritize resilience.' },
  { era: 'economic_uncertainty', category: 'Personal Challenges', headline: 'Households focus on emergency buffers and versatile skills.' },
  { era: 'high_competition', category: 'Competition Increase', headline: 'Remote hiring opens every role to a global applicant pool.' },
  { era: 'high_competition', category: 'Industry Transformation', headline: 'Portfolio proof now outweighs traditional diplomas in hiring.' },
  { era: 'innovation_era', category: 'Innovation Era', headline: 'Interdisciplinary teams launch breakthroughs in energy, health, and AI.' },
  { era: 'innovation_era', category: 'New Opportunities', headline: 'Micro-grants fuel thousands of independent creators and founders.' },
];
