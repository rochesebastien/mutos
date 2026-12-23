import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { markGuess } from '../src/data/rules.js';
import { seal } from '../server/game.js';
import { GET } from '../api/puzzle.js';
import { POST } from '../api/guess.js';

process.env.FRENCH_WORDS_API_TOKEN = 'token-de-test';

// Fausse French Words API : "zzzzzz" est le seul mot inconnu
mock.method(globalThis, 'fetch', async (url, { headers } = {}) => {
  const path = url.replace('https://french-words-api.vercel.app', '');
  if (path.startsWith('/day/')) assert.equal(headers.Authorization, 'Bearer token-de-test');
  if (path === '/day/word') return Response.json([{ id: 1, word: 'maison', changed_date: '2026-01-31' }]);
  if (path === '/day/suite') return Response.json(['table', 'bateau'].map((word, i) => ({ id: i + 1, word, changed_date: '2026-01-31' })));
  if (path === '/words/random/7?common=true') return new Response('fromage');
  if (path.startsWith('/words/exists/')) return Response.json({ exists: !path.endsWith('zzzzzz') });
  return new Response('', { status: 500 });
});
const puzzle = async (query) => {
  const response = await GET(new Request(`http://localhost/api/puzzle?${query}`));
  return { status: response.status, body: await response.json() };
};
const guess = async (body) => {
  const response = await POST(new Request('http://localhost/api/guess', { method: 'POST', body: JSON.stringify(body) }));
  return { status: response.status, body: await response.json() };
};

test('markGuess : une lettre répétée n\'est pas signalée plus de fois que le mot ne la contient', () => {
  assert.deepEqual(markGuess('elle', 'mele'), ['exist', 'absent', 'found', 'found']);
  assert.deepEqual(markGuess('salle', 'balai'), ['absent', 'found', 'found', 'absent', 'absent']);
});

test('puzzle : donne la grille sans la réponse', async () => {
  const { body: [day] } = await puzzle('mode=day');
  const { sealed, ...visible } = day;
  assert.deepEqual(visible, { id: 'day:2026-01-31:0', length: 6, first: 'm', tries: 6 });
  assert.ok(!Buffer.from(sealed, 'base64url').includes('maison'));
  assert.deepEqual((await puzzle('mode=daysuite')).body.map(p => p.id), ['suite:2026-01-31:0', 'suite:2026-01-31:1']);
  const { body: [infinite] } = await puzzle('mode=infinite&length=7&tries=4');
  assert.deepEqual([infinite.length, infinite.tries, infinite.first], [7, 4, 'f']);
});

test('puzzle : refuse les réglages invalides et cache les pannes de l\'API', async () => {
  for (const query of ['', 'mode=x', 'mode=infinite&length=30', 'mode=infinite&tries=99', 'mode=infinite&length=6/../7']) {
    assert.equal((await puzzle(query)).status, 400, query);
  }
  mock.method(console, 'error', () => {});
  assert.deepEqual(await puzzle('mode=infinite&length=9'), { status: 503, body: { error: 'Service indisponible' } });
});

test('guess : la solution n\'arrive qu\'à la fin', async () => {
  const sealed = seal({ answer: 'maison', tries: 3 });
  const playing = await guess({ sealed, guesses: ['mouton', 'marron'] });
  assert.equal(playing.body.status, 'playing');
  assert.equal(playing.body.marks.length, 2);
  assert.ok(!('solution' in playing.body));
  assert.equal((await guess({ sealed, guesses: ['mouton', 'marron', 'maisov'] })).body.solution, 'maison');
  assert.equal((await guess({ sealed, guesses: ['mouton', 'maison'] })).body.status, 'won');
  assert.deepEqual((await guess({ sealed, guesses: ['zzzzzz'] })).body, { valid: false });
});

test('guess : refuse une partie falsifiée et les essais malformés', async () => {
  const sealed = seal({ answer: 'maison', tries: 3 });
  const forged = Buffer.from(sealed, 'base64url');
  forged[30] ^= 1;
  for (const bad of [undefined, '', 'abc', forged.toString('base64url')]) {
    assert.equal((await guess({ sealed: bad, guesses: ['mouton'] })).status, 404);
  }
  for (const guesses of [undefined, [], 'mouton', [1], ['abc'], ['../../x'], Array(4).fill('mouton')]) {
    assert.equal((await guess({ sealed, guesses })).status, 400);
  }
  assert.equal((await POST(new Request('http://localhost/api/guess', { method: 'POST', body: '{' }))).status, 404);
});
