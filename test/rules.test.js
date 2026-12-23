import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDayResult, letterMarks, missingHint, normalize } from '../src/data/rules.js';

test('normalize : les touches accentuées donnent la lettre simple', () => {
  assert.equal(normalize('É'), 'e');
  assert.equal(normalize('ç'), 'c');
});

test('letterMarks : garde le meilleur indice de chaque lettre', () => {
  const marks = [['found', 'exist', 'absent'], ['found', 'absent', 'found']];
  assert.deepEqual(letterMarks(['abc', 'adb'], marks), { a: 'found', b: 'found', c: 'absent', d: 'absent' });
});

test('missingHint : le mode difficile impose les indices trouvés', () => {
  const guesses = ['elles'];
  const marks = [['found', 'exist', 'exist', 'absent', 'absent']];
  assert.match(missingHint('allee', guesses, marks), /E doit rester en position 1/);
  assert.match(missingHint('etale', guesses, marks), /2 L/);
  assert.equal(missingHint('eolll', guesses, marks), null);
});

test('addDayResult : série, veille manquée, défaite et double enregistrement', () => {
  let stats = addDayResult({}, '2026-02-28', true);
  stats = addDayResult(stats, '2026-03-01', true);
  assert.equal(stats.streak, 2);
  assert.equal(addDayResult(stats, '2026-03-01', true), stats);
  assert.equal(addDayResult(stats, '2026-03-03', true).streak, 1);
  assert.deepEqual(addDayResult(stats, '2026-03-02', false), { last: '2026-03-02', played: 3, won: 2, streak: 0, best: 2 });
});
