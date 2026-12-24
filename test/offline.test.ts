import test from 'node:test';
import assert from 'node:assert/strict';
import { route } from '../server/routes.js';
import { SAMPLE_PROFILES } from '../src/data/sampleProfiles.js';

for (const k of ['GROQ_API_KEY', 'GEMINI_API_KEY', 'GOOGLE_API_KEY']) delete process.env[k];

const ask = async (content: string) => {
  const out = await route('/api/advisor', { profile: SAMPLE_PROFILES[0], scenario: {}, messages: [{ role: 'user', content }] }, '127.0.0.1', undefined);
  return String((out.body as { reply?: string }).reply);
};

test('offline mode says when a course is not in the catalog', async () => {
  assert.match(await ask('What if I fail BIOL 440?'), /Not in this catalog: BIOL 440/);
});

test('offline mode still simulates a known course, in any case', async () => {
  assert.match(await ask('what if i fail cisp 430?'), /Projected transfer/);
});
