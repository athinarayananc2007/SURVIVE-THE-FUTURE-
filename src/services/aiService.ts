import { AdvisorTip, GameState, LifeEventDef } from '../types/game';
import { generateContextualLocalEvent } from '../engine/eventEngine';
import { generateLocalAdvisorTips } from '../engine/gameEngine';

export interface AIStatusResponse {
  mode: 'api' | 'local';
  provider: string;
}

export async function fetchAIStatus(): Promise<AIStatusResponse> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1200);
    const res = await fetch('/api/ai/status', { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return { mode: 'local', provider: 'Local Rule-Based Engine' };
    return (await res.json()) as AIStatusResponse;
  } catch {
    return { mode: 'local', provider: 'Local Rule-Based Engine' };
  }
}

export async function requestAIEvent(state: GameState): Promise<{ event: LifeEventDef; source: 'ai' | 'local' }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch('/api/ai/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        age: Math.floor(state.age),
        stageId: state.stageId,
        attributes: state.attributes,
        world: state.world,
        funds: state.funds,
        recentTags: state.decisionTags.slice(-6),
        skills: Object.entries(state.skills)
          .filter(([, p]) => p.level > 0)
          .map(([id, p]) => `${id}:${p.level}`),
      }),
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error('Fallback');
    const data = await res.json();
    if (data?.event && Array.isArray(data.event.choices) && data.event.choices.length >= 2) {
      return { event: { ...data.event, isAIGenerated: true }, source: data.source === 'api' ? 'ai' : 'local' };
    }
  } catch {
    // Graceful local fallback
  }
  return { event: generateContextualLocalEvent(state), source: 'local' };
}

export async function requestAdvisorTips(state: GameState): Promise<AdvisorTip[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch('/api/ai/advisor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        age: Math.floor(state.age),
        stageId: state.stageId,
        attributes: state.attributes,
        world: state.world,
        funds: state.funds,
        savings: state.savings,
        hasCareer: Boolean(state.career),
        hasSpecialization: Boolean(state.character.specialization),
      }),
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error('Fallback');
    const data = await res.json();
    if (Array.isArray(data?.tips) && data.tips.length > 0) {
      return data.tips as AdvisorTip[];
    }
  } catch {
    // Fallback below
  }
  return generateLocalAdvisorTips(state);
}
