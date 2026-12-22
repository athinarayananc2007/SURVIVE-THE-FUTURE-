import { WorldEraId, WorldIndices, WorldState } from '../types/game';
import { WORLD_HEADLINES } from '../data/worldConditions';
import { clamp } from '../utils/format';

export function createInitialWorldState(): WorldState {
  const indices: WorldIndices = {
    technology: 48,
    economy: 64,
    industryStability: 66,
    competition: 42,
    automation: 35,
  };
  return {
    year: 2026,
    era: 'stable',
    indices,
    activeOpportunities: ['Early Digital Access', 'Modular Online Learning'],
    headlines: [
      {
        year: 2026,
        era: 'stable',
        headline: 'A new decade opens with steady economies and accessible learning tools.',
        category: 'Education Evolution',
        indices: { ...indices },
      },
    ],
    cycleCount: 0,
  };
}

export function computeWorldEra(indices: WorldIndices): WorldEraId {
  if (indices.economy < 44) return 'economic_uncertainty';
  if (indices.technology >= 78 && indices.industryStability >= 50) return 'innovation_era';
  if (indices.competition >= 72) return 'high_competition';
  if (indices.technology >= 64 || indices.automation >= 58) return 'rapid_tech';
  return 'stable';
}

export function applyWorldDelta(indices: WorldIndices, delta?: Partial<WorldIndices>): WorldIndices {
  if (!delta) return indices;
  return {
    technology: clamp(indices.technology + (delta.technology ?? 0)),
    economy: clamp(indices.economy + (delta.economy ?? 0)),
    industryStability: clamp(indices.industryStability + (delta.industryStability ?? 0)),
    competition: clamp(indices.competition + (delta.competition ?? 0)),
    automation: clamp(indices.automation + (delta.automation ?? 0)),
  };
}

export function evolveWorld(
  world: WorldState,
  yearsPassed: number,
  seedBonus = 0
): { world: WorldState; eraChanged: boolean; newHeadline: string } {
  const newYear = Math.round(world.year + Math.max(1, yearsPassed));
  const cycle = world.cycleCount + 1;
  const wave = Math.sin((cycle + seedBonus) * 0.85);
  const econWave = Math.cos((cycle + seedBonus) * 0.65);

  const nextIndices: WorldIndices = {
    technology: clamp(world.indices.technology + 3 + (wave > 0.2 ? 3 : 1)),
    economy: clamp(world.indices.economy + Math.round(econWave * 7)),
    industryStability: clamp(world.indices.industryStability + Math.round(-wave * 5 + (econWave > 0 ? 2 : -3))),
    competition: clamp(world.indices.competition + 2 + (world.indices.technology > 60 ? 2 : 0)),
    automation: clamp(world.indices.automation + 3 + (world.indices.technology > 65 ? 3 : 1)),
  };

  const nextEra = computeWorldEra(nextIndices);
  const eraChanged = nextEra !== world.era;

  const pool = WORLD_HEADLINES.filter((h) => h.era === nextEra);
  const picked = pool[cycle % pool.length] ?? WORLD_HEADLINES[cycle % WORLD_HEADLINES.length];

  const opportunities = new Set(world.activeOpportunities);
  if (nextEra === 'rapid_tech') opportunities.add('AI & Cloud Talent Surge');
  if (nextEra === 'innovation_era') opportunities.add('Frontier Builder Micro-Grants');
  if (nextEra === 'economic_uncertainty') opportunities.add('High Demand for Security & Resilience');
  if (nextEra === 'high_competition') opportunities.add('Remote Global Talent Roles');
  if (nextEra === 'stable') opportunities.add('Lifelong Learning Scholarships');

  const headlines = [
    {
      year: newYear,
      era: nextEra,
      headline: picked.headline,
      category: picked.category,
      indices: { ...nextIndices },
    },
    ...world.headlines,
  ].slice(0, 18);

  return {
    world: {
      year: newYear,
      era: nextEra,
      indices: nextIndices,
      activeOpportunities: Array.from(opportunities).slice(-6),
      headlines,
      cycleCount: cycle,
    },
    eraChanged,
    newHeadline: picked.headline,
  };
}
