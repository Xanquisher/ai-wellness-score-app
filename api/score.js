const path = require('path');
const fs   = require('fs');

// Load the pre-generated responses once at cold start (not on every request)
let RESPONSES = null;

function loadResponses() {
  if (RESPONSES) return RESPONSES;
  try {
    const filePath = path.join(process.cwd(), 'responses.json');
    RESPONSES = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return RESPONSES;
  } catch {
    return null;
  }
}

// ── Fallback: call Claude live only if responses.json is missing ──────────
async function fetchFromClaude(sleep, stress, energy) {
  const Anthropic = require('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const SYSTEM_PROMPT = `You are a warm, practical wellness coach. The user answered 3 quick health questions.

Return ONLY a valid JSON object — no markdown, no explanation, no extra text. Use exactly this format:
{"score": 72, "headline": "One sentence about their current state.", "tip": "One specific actionable thing under 25 words."}

Rules:
- score: integer 0–100. Poor sleep/High stress/Drained energy = 20–45. Mixed = 45–70. Good all = 70–95.
- headline: empathetic, not alarming, 12–20 words.
- tip: something they can do RIGHT NOW in under 10 minutes. Specific, physical, actionable.
- Tone: warm friend, not clinical. No disclaimers inside the JSON.`;

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 256,
    system: SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Sleep last night: ${sleep}. Stress level: ${stress}. Energy right now: ${energy}.`
    }]
  });

  const raw = message.content[0].text.trim();
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON in response');

  const data = JSON.parse(jsonMatch[0]);
  data.score = Math.min(100, Math.max(0, Math.round(Number(data.score))));
  return { score: data.score, headline: String(data.headline), tip: String(data.tip) };
}

// ── Main handler ──────────────────────────────────────────────────────────
module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { sleep, stress, energy } = req.body || {};

  const validSleep  = ['Poor', 'OK', 'Great'];
  const validStress = ['Low', 'Medium', 'High'];
  const validEnergy = ['Drained', 'Normal', 'Energized'];

  if (!validSleep.includes(sleep) || !validStress.includes(stress) || !validEnergy.includes(energy)) {
    return res.status(400).json({ error: 'Invalid input values' });
  }

  const key = `${sleep}|${stress}|${energy}`;

  // Path 1: serve from pre-generated cache (zero API cost)
  const responses = loadResponses();
  if (responses && responses[key]) {
    return res.status(200).json(responses[key]);
  }

  // Path 2: fallback to live Claude call (only runs before generate-responses.js is executed)
  try {
    const data = await fetchFromClaude(sleep, stress, energy);
    return res.status(200).json(data);
  } catch (err) {
    console.error('Score API error:', err.message);
    return res.status(500).json({ error: 'Could not generate score. Please try again.' });
  }
};
