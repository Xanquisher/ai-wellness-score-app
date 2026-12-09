/**
 * Run this script ONCE to pre-generate all 27 possible AI responses.
 * Output: responses.json (static file served with the app — zero ongoing API cost)
 *
 * Usage:
 *   1. Set your API key: set ANTHROPIC_API_KEY=sk-ant-...
 *   2. npm install
 *   3. node generate-responses.js
 *
 * Total cost to run: ~$0.01 (one-time, never again)
 */

const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SLEEP_OPTIONS  = ['Poor', 'OK', 'Great'];
const STRESS_OPTIONS = ['Low', 'Medium', 'High'];
const ENERGY_OPTIONS = ['Drained', 'Normal', 'Energized'];

const SYSTEM_PROMPT = `You are a warm, practical wellness coach. The user answered 3 quick health questions.

Return ONLY a valid JSON object — no markdown, no explanation, no extra text. Use exactly this format:
{"score": 72, "headline": "One sentence about their current state.", "tip": "One specific actionable thing under 25 words."}

Rules:
- score: integer 0–100. Poor sleep/High stress/Drained energy = 20–45. Mixed = 45–70. Good all = 70–95.
- headline: empathetic, not alarming, 12–20 words. Never say "you reported" or "based on your answers".
- tip: something they can do RIGHT NOW in under 10 minutes. Specific, physical, actionable.
- Tone: warm friend, not clinical. No disclaimers inside the JSON.`;

async function generateAll() {
  const responses = {};
  const combinations = [];

  for (const sleep  of SLEEP_OPTIONS)
  for (const stress of STRESS_OPTIONS)
  for (const energy of ENERGY_OPTIONS)
    combinations.push({ sleep, stress, energy });

  console.log(`Generating ${combinations.length} responses...\n`);

  for (let i = 0; i < combinations.length; i++) {
    const { sleep, stress, energy } = combinations[i];
    const key = `${sleep}|${stress}|${energy}`;

    process.stdout.write(`[${i + 1}/27] ${key} ... `);

    try {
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
      if (!jsonMatch) throw new Error('No JSON returned');

      const data = JSON.parse(jsonMatch[0]);
      data.score = Math.min(100, Math.max(0, Math.round(Number(data.score))));

      responses[key] = {
        score:    data.score,
        headline: String(data.headline),
        tip:      String(data.tip)
      };

      console.log(`score=${data.score} ✓`);

      // Small delay to avoid rate limits
      await new Promise(r => setTimeout(r, 400));

    } catch (err) {
      console.log(`FAILED: ${err.message}`);
      // Write a safe fallback for this combination
      responses[key] = {
        score: 60,
        headline: "Take a moment for yourself today — small steps add up to real change.",
        tip: "Drink a glass of water and take three slow, deep breaths right now."
      };
    }
  }

  fs.writeFileSync('responses.json', JSON.stringify(responses, null, 2));
  console.log('\nDone! responses.json created.');
  console.log('Total combinations stored:', Object.keys(responses).length);
}

generateAll();
