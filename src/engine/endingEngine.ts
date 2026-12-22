import { EndingId, EndingResult, GameState } from '../types/game';
import { ENDINGS } from '../data/endings';
import { getTotalSkillLevels } from './consequenceEngine';
import { CAREER_MAP } from '../data/careers';

export function calculateEnding(state: GameState): EndingResult {
  const a = state.attributes;
  const totalSkillLevels = getTotalSkillLevels(state.skills);
  const netWorth = state.funds + state.savings - state.debt;
  const maxCareerTier = Math.max(
    state.career?.tierLevel ?? 0,
    ...state.careerHistory.map((c) => c.tierLevel),
    0
  );
  const projectCount = state.completedProjectIds.length;
  const achievementCount = state.unlockedAchievements.length;

  const scores: Record<EndingId, number> = {
    adaptable_achiever: Math.round(
      a.adaptability * 1.85 +
        a.knowledge * 0.7 +
        totalSkillLevels * 5.0 +
        (state.decisionTags.includes('ai_literate') ? 16 : 0) +
        (state.decisionTags.includes('change_champion') ? 22 : 0) +
        (state.decisionTags.includes('eternal_student') ? 22 : 0)
    ),
    independent_creator: Math.round(
      a.creativity * 2.1 +
        a.confidence * 0.6 +
        projectCount * 14 +
        (state.career?.careerId === 'entrepreneur' || state.career?.careerId === 'designer' ? 68 : 0) +
        (state.decisionTags.includes('bold_creator') ? 22 : 0) +
        (state.decisionTags.includes('founder_spark') ? 22 : 0) +
        (state.decisionTags.includes('independent_builder') ? 24 : 0) +
        (state.decisionTags.includes('legacy_creator') ? 20 : 0)
    ),
    experienced_professional: Math.round(
      a.financialStability * 1.05 +
        a.communication * 0.9 +
        maxCareerTier * 22 +
        Math.min(30, netWorth / 400) +
        (state.career?.careerId === 'business_pro' ||
        state.career?.careerId === 'cybersecurity_pro' ||
        state.career?.careerId === 'data_analyst'
          ? 40
          : 0) +
        (state.mentoringCount >= 1 || state.decisionTags.includes('active_mentor') ? 18 : 0) +
        (state.decisionTags.includes('org_leader') ? 22 : 0)
    ),
    innovation_leader: Math.round(
      (a.creativity + a.knowledge + a.adaptability + a.technicalSkills) * 0.58 +
        state.innovationScore * 1.1 +
        (state.skills.ai_ml?.level ?? 0) * 32 +
        (state.career?.careerId === 'ai_specialist' ||
        state.career?.careerId === 'researcher' ||
        state.career?.careerId === 'software_developer'
          ? 52
          : 0) +
        (state.decisionTags.includes('frontier_pioneer') ? 26 : 0) +
        (state.decisionTags.includes('hackathon_finalist') ? 24 : 0)
    ),
    new_beginning: Math.round(
      state.setbacksCount * 28 +
        (state.decisionTags.includes('fresh_chapter') ? 32 : 0) +
        (state.decisionTags.includes('brave_pivot') ? 28 : 0) +
        (state.decisionTags.includes('storm_tested') ? 24 : 0) +
        (state.decisionTags.includes('honest_wisdom') ? 24 : 0) +
        (netWorth < 3000 ? 40 : 0) +
        (maxCareerTier <= 1 ? 28 : 0)
    ),
  };

  let bestId: EndingId = 'adaptable_achiever';
  let bestScore = -Infinity;
  for (const [id, score] of Object.entries(scores) as [EndingId, number][]) {
    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }

  const avgAttr =
    (a.knowledge +
      a.technicalSkills +
      a.adaptability +
      a.communication +
      a.financialStability +
      a.energy +
      a.confidence +
      a.creativity) /
    8;

  const lifeScore = Math.min(
    100,
    Math.round(avgAttr * 0.55 + Math.min(20, totalSkillLevels * 2) + Math.min(15, achievementCount * 2) + Math.min(10, projectCount * 2.5))
  );

  const highlights: string[] = [];
  if (state.career) {
    const cDef = CAREER_MAP[state.career.careerId];
    const tDef = cDef.tiers.find((t) => t.level === state.career?.tierLevel);
    highlights.push(`Reached ${tDef?.title ?? cDef.title} in ${cDef.field}.`);
  } else {
    highlights.push(`Charted an independent path outside conventional corporate ladders.`);
  }
  highlights.push(`Mastered ${totalSkillLevels} skill level${totalSkillLevels === 1 ? '' : 's'} across Technology, Professional, and Life tracks.`);
  highlights.push(`Completed ${projectCount} real project${projectCount === 1 ? '' : 's'} earning ${state.innovationScore} innovation points.`);
  highlights.push(`Unlocked ${achievementCount} of 9 lifetime achievements.`);
  highlights.push(`Finished with ₡${Math.round(Math.max(0, netWorth)).toLocaleString('en-US')} net worth.`);

  const strongestAttr = (Object.entries(a) as [string, number][]).sort((x, y) => y[1] - x[1])[0]?.[0];
  const reflection = `${state.character.name} navigated ${state.world.year - 2026} years of evolving eras—from Stable foundations into changing global waves—building a signature strength in ${strongestAttr?.replace(/([A-Z])/g, ' $1').toLowerCase() ?? 'adaptability'}.`;

  return {
    ending: ENDINGS[bestId],
    scores,
    lifeScore,
    highlights,
    reflection,
  };
}
