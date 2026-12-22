import http from 'node:http';

const PORT = Number(process.env.PORT || 3001);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function buildLocalFallbackEvent(payload) {
  const stageId = payload.stageId || 'early_career';
  const era = payload.world?.era || 'stable';
  const eraLabel = String(era).replace(/_/g, ' ');
  const year = payload.world?.year || 2026;
  return {
    id: `srv_dyn_${Date.now().toString(36)}`,
    stageId,
    title: `Adapting Through ${eraLabel} (${year})`,
    category: 'Industry Transformation',
    description: `At age ${payload.age ?? 25}, shifting expectations reshape your field during a ${eraLabel} phase. Your next move sets momentum for the years ahead.`,
    isAIGenerated: true,
    choices: [
      {
        id: 'srv_learn',
        label: 'Invest deeply in an emerging capability',
        summary: 'Stay ahead of shifting demand and sharpen adaptability.',
        outcomeText: 'Focused practice widens your options and elevates your profile.',
        attributeChanges: { adaptability: 7, technicalSkills: 5, knowledge: 4, energy: -8 },
      },
      {
        id: 'srv_build',
        label: 'Prototype an original solution to a current bottleneck',
        summary: 'Turn uncertainty into visible proof of craft.',
        outcomeText: 'Shipping something tangible draws attention from peers and mentors alike.',
        attributeChanges: { creativity: 8, confidence: 5, energy: -7 },
        fundsDelta: stageId === 'childhood' ? 60 : 500,
      },
      {
        id: 'srv_stabilize',
        label: 'Fortify savings, allies, and daily energy',
        summary: 'Play the long game with disciplined resilience.',
        outcomeText: 'Calm foundations let you navigate volatility with zero panic.',
        attributeChanges: { financialStability: 7, communication: 5, energy: 8 },
        fundsDelta: stageId === 'childhood' ? 40 : 320,
      },
    ],
  };
}

function buildLocalAdvisorTips(payload) {
  const tips = [];
  const a = payload.attributes || {};
  if ((a.energy ?? 80) < 35) {
    tips.push({
      id: 'srv_tip_energy',
      title: 'Energy Running Low',
      message: 'Take a restorative break before committing to demanding projects.',
      priority: 'warning',
      source: 'local',
      actionHint: 'Rest',
    });
  }
  if ((payload.funds ?? 0) < 300) {
    tips.push({
      id: 'srv_tip_funds',
      title: 'Thin Financial Buffer',
      message: 'Focus on income-producing decisions or projects before upgrading high-cost skills.',
      priority: 'warning',
      source: 'local',
      actionHint: 'Finance',
    });
  }
  if (tips.length === 0) {
    tips.push({
      id: 'srv_tip_growth',
      title: 'Compound Your Edge',
      message: 'Pair your highest attribute with an emerging technology or leadership skill to unlock higher career tiers.',
      priority: 'opportunity',
      source: 'local',
      actionHint: 'Skills',
    });
  }
  return tips;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.url === '/api/ai/status' && req.method === 'GET') {
    const hasKey = Boolean(GEMINI_API_KEY || OPENAI_API_KEY);
    sendJson(res, 200, {
      mode: hasKey ? 'api' : 'local',
      provider: GEMINI_API_KEY
        ? 'Gemini API (Server-Side)'
        : OPENAI_API_KEY
          ? 'OpenAI API (Server-Side)'
          : 'Local Rule-Based Engine',
    });
    return;
  }

  if (req.url === '/api/ai/event' && req.method === 'POST') {
    const body = await readBody(req);
    if (OPENAI_API_KEY) {
      try {
        const prompt = `Generate one realistic life simulation event JSON for SURVIVE THE FUTURE.
Player context: ${JSON.stringify(body)}.
Return ONLY valid JSON with shape:
{"id":"ai_evt_1","stageId":"${body.stageId || 'early_career'}","title":"...","category":"Technology Revolution","description":"...","choices":[{"id":"c1","label":"...","summary":"...","outcomeText":"...","attributeChanges":{"adaptability":5,"energy":-5},"fundsDelta":200},{"id":"c2","label":"...","summary":"...","outcomeText":"...","attributeChanges":{"knowledge":5},"fundsDelta":0},{"id":"c3","label":"...","summary":"...","outcomeText":"...","attributeChanges":{"communication":6,"energy":4},"fundsDelta":0}]}`;
        const apiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            response_format: { type: 'json_object' },
            temperature: 0.7,
          }),
        });
        if (apiRes.ok) {
          const json = await apiRes.json();
          const content = json.choices?.[0]?.message?.content;
          if (content) {
            const event = JSON.parse(content);
            sendJson(res, 200, { event, source: 'api' });
            return;
          }
        }
      } catch {
        // Fall through to local fallback
      }
    }
    sendJson(res, 200, { event: buildLocalFallbackEvent(body), source: 'local' });
    return;
  }

  if (req.url === '/api/ai/advisor' && req.method === 'POST') {
    const body = await readBody(req);
    sendJson(res, 200, { tips: buildLocalAdvisorTips(body), source: 'local' });
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`[SURVIVE THE FUTURE AI Server] listening on http://localhost:${PORT}`);
});
