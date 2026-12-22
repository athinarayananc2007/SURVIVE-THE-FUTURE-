import { createNewGameState, validateGameState } from '../src/engine/gameEngine';
import { applyDecision } from '../src/engine/decisionEngine';
import {
  attemptPromotion,
  completeProject,
  depositSavings,
  joinCareer,
  performLearningActivity,
  takeRest,
  upgradeSkill,
  withdrawSavings,
} from '../src/engine/progressionEngine';
import { applySpecialization } from '../src/engine/lifeStageEngine';
import { LEARNING_ACTIVITIES, PROJECTS, SKILL_MAP } from '../src/data/skills';

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`SIM ASSERTION FAILED: ${msg}`);
}

function assertBounds(state: ReturnType<typeof createNewGameState>) {
  for (const [k, v] of Object.entries(state.attributes)) {
    assert(v >= 0 && v <= 100, `Attribute ${k} out of bounds: ${v}`);
  }
  assert(state.funds >= -500, `Funds unexpectedly low: ${state.funds}`);
}

function simulateFullLife(backgroundId: 'technical_learner' | 'creative_thinker' | 'independent_dreamer', choiceIndexStrategy: number) {
  let state = createNewGameState({
    name: `Tester-${backgroundId}`,
    avatarId: 'nova',
    backgroundId,
    interests: ['Computers & Code'],
  });
  assert(validateGameState(state), 'Fresh state must pass validation');
  assert(state.stageId === 'childhood', 'Should start in childhood');

  // Test duplicate decision protection
  const firstEvent = state.currentEvent!;
  const r1 = applyDecision(state, firstEvent, firstEvent.choices[0].id);
  assert(r1.ok, 'First decision should succeed');
  const dup = applyDecision(r1.state, firstEvent, firstEvent.choices[0].id);
  assert(!dup.ok, 'Duplicate decision must be rejected');
  state = r1.state;

  // Test skill prerequisite enforcement
  const lockedSkillRes = upgradeSkill(state, SKILL_MAP.ai_ml);
  assert(!lockedSkillRes.ok, 'AI skill must be locked without prerequisites');

  // Learn foundational skill
  state = { ...state, funds: Math.max(state.funds, 2000), attributes: { ...state.attributes, energy: 90 } };
  const progRes = upgradeSkill(state, SKILL_MAP.prog_fundamentals);
  assert(progRes.ok, 'Should learn Programming Fundamentals');
  state = progRes.state;
  assert(state.unlockedAchievements.some((a) => a.id === 'first_skill'), 'First skill achievement should unlock');

  // Learning activity
  const learnRes = performLearningActivity(state, LEARNING_ACTIVITIES[0]);
  assert(learnRes.ok, 'Should perform learning activity');
  state = learnRes.state;

  // Savings deposit & withdraw
  const depRes = depositSavings(state, 200);
  assert(depRes.ok, 'Deposit should succeed');
  state = depRes.state;
  const badWithdraw = withdrawSavings(state, 999999);
  assert(!badWithdraw.ok, 'Over-withdrawal must fail');
  const witRes = withdrawSavings(state, 100);
  assert(witRes.ok, 'Valid withdrawal should succeed');
  state = witRes.state;

  // Play all the way through all 6 stages until ending
  let safety = 0;
  let specialized = false;
  let joinedCareer = false;
  let didProject = false;

  while (!state.completed && safety < 60) {
    safety++;
    if (state.attributes.energy < 30) {
      state = takeRest(state).state;
    }
    if (state.stageId === 'higher_ed' && !specialized) {
      const sp = applySpecialization(state, backgroundId === 'creative_thinker' ? 'design' : 'ai');
      assert(sp.ok, 'Specialization should succeed in higher_ed');
      state = sp.state;
      specialized = true;
    }
    if (!didProject && state.stageId === 'teenage') {
      const proj = PROJECTS.find((p) => p.id === 'proj_science_model')!;
      state = { ...state, funds: Math.max(state.funds, 500), attributes: { ...state.attributes, energy: 80 } };
      const pr = completeProject(state, proj);
      if (pr.ok) {
        state = pr.state;
        didProject = true;
        assert(state.unlockedAchievements.some((a) => a.id === 'first_project'), 'First project achievement should unlock');
      }
    }
    if (state.stageId === 'early_career' && !joinedCareer) {
      const cId = backgroundId === 'creative_thinker' ? 'designer' : 'software_developer';
      const prep = upgradeSkill(
        { ...state, funds: Math.max(state.funds, 1000), attributes: { ...state.attributes, energy: 90 } },
        SKILL_MAP[backgroundId === 'creative_thinker' ? 'creativity_skill' : 'web_dev']
      );
      if (prep.ok) state = prep.state;
      const prep2 = upgradeSkill(
        { ...state, funds: Math.max(state.funds, 1000), attributes: { ...state.attributes, energy: 90 } },
        SKILL_MAP[backgroundId === 'creative_thinker' ? 'comm_skill' : 'prog_fundamentals']
      );
      if (prep2.ok) state = prep2.state;
      state = {
        ...state,
        attributes: {
          ...state.attributes,
          technicalSkills: Math.max(state.attributes.technicalSkills, 50),
          knowledge: Math.max(state.attributes.knowledge, 60),
          creativity: Math.max(state.attributes.creativity, 55),
          communication: Math.max(state.attributes.communication, 55),
        },
      };
      const jr = joinCareer(state, cId);
      assert(jr.ok, `Should join ${cId}: ${jr.message}`);
      state = jr.state;
      joinedCareer = true;
    }
    if (state.career && state.stageId === 'midlife') {
      const promo = attemptPromotion(state);
      if (promo.ok) state = promo.state;
    }
    assertBounds(state);
    const ev = state.currentEvent!;
    const idx = choiceIndexStrategy % ev.choices.length;
    const dec = applyDecision(state, ev, ev.choices[idx].id);
    assert(dec.ok, `Decision failed on ${ev.id}`);
    state = dec.state;
    assertBounds(state);
  }

  assert(state.completed && state.endingResult !== null, 'Game must complete with an ending');
  assert(validateGameState(JSON.parse(JSON.stringify(state))), 'Serialized state must validate');
  return state;
}

export function runSimTests() {
  console.log('=== Running End-to-End Simulation Engine Tests ===');
  assert(!validateGameState(null), 'Null save rejected');
  assert(!validateGameState({ version: 1, bad: true }), 'Corrupt save rejected');

  const runA = simulateFullLife('technical_learner', 0);
  const runB = simulateFullLife('creative_thinker', 1);
  const runC = simulateFullLife('independent_dreamer', 2);

  console.log(`Run A (Tech):     ${runA.endingResult!.ending.title} | Score ${runA.endingResult!.lifeScore} | Year ${runA.world.year} | Achievements ${runA.unlockedAchievements.length}`);
  console.log('  Scores A:', runA.endingResult!.scores);
  console.log(`Run B (Creative): ${runB.endingResult!.ending.title} | Score ${runB.endingResult!.lifeScore} | Year ${runB.world.year} | Achievements ${runB.unlockedAchievements.length}`);
  console.log('  Scores B:', runB.endingResult!.scores);
  console.log(`Run C (Dreamer):  ${runC.endingResult!.ending.title} | Score ${runC.endingResult!.lifeScore} | Year ${runC.world.year} | Achievements ${runC.unlockedAchievements.length}`);
  console.log('  Scores C:', runC.endingResult!.scores);
  const distinctEndings = new Set([
    runA.endingResult!.ending.id,
    runB.endingResult!.ending.id,
    runC.endingResult!.ending.id,
  ]);
  assert(distinctEndings.size >= 2, 'Different playstyles must yield distinct endings');
  console.log(`PASS: ${distinctEndings.size} distinct endings verified across 3 test archetypes!`);
}
