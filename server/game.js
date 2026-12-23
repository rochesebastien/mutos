import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { markGuess } from '../src/data/rules.js';

// La logique de jeu est ici, côté serveur : le navigateur ne reçoit la réponse qu'à la fin de la partie.
// French Words API ne sert que de dictionnaire.
const DEFAULT_TRIES = 6;

const httpError = (status, message) => Object.assign(new Error(message), { status });

function getToken() {
  const token = process.env.FRENCH_WORDS_API_TOKEN;
  if (!token) throw new Error("FRENCH_WORDS_API_TOKEN n'est pas configuré");
  return token;
}

async function callApi(path, headers) {
  const url = process.env.FRENCH_WORDS_API_URL || 'https://french-words-api.vercel.app';
  const response = await fetch(url + path, { headers, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`French Words API, ${path} : ${response.status}`);
  return response;
}

// Le mot part chez le joueur, mais chiffré : le serveur n'a rien à retenir entre deux essais
const getKey = () => createHash('sha256').update(`mutos-seal:${getToken()}`).digest();

export function seal(data) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', getKey(), iv);
  const content = Buffer.concat([cipher.update(JSON.stringify(data)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), content]).toString('base64url');
}

export function unseal(text) {
  const key = getKey();
  try {
    const bytes = Buffer.from(text, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12), { authTagLength: 16 });
    decipher.setAuthTag(bytes.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]));
  } catch {
    throw httpError(404, 'Partie inconnue');
  }
}

// Ce que le joueur a le droit de savoir avant de commencer
const toPuzzle = (id, answer, tries) =>
  ({ id, length: answer.length, first: answer[0], tries, sealed: seal({ answer, tries }) });

async function getDaily(path, name) {
  const rows = await (await callApi(path, { Authorization: `Bearer ${getToken()}` })).json();
  return rows.map(({ word, changed_date }, i) => toPuzzle(`${name}:${changed_date}:${i}`, word, DEFAULT_TRIES));
}

export async function getPuzzles(params) {
  const mode = params.get('mode');
  if (mode === 'day') return getDaily('/day/word', 'day');
  if (mode === 'daysuite') return getDaily('/day/suite', 'suite');
  if (mode !== 'infinite') throw httpError(400, 'Mode inconnu');

  const length = params.get('length') ?? '6';
  const tries = params.get('tries') ?? '6';
  if (!/^[5-9]$/.test(length) || !/^[4-8]$/.test(tries)) throw httpError(400, 'Réglages invalides');
  const answer = await (await callApi(`/words/random/${length}?common=true`)).text();
  return [toPuzzle(`infinite:${randomBytes(6).toString('hex')}`, answer, Number(tries))];
}

// Tous les essais depuis le début -> { valid, status, marks, solution }
export async function checkGuesses(body) {
  const { answer, tries } = unseal(String(body?.sealed));
  const guesses = body.guesses;
  const isWord = (guess) => typeof guess === 'string' && guess.length === answer.length && /^[a-z]+$/.test(guess);
  if (!Array.isArray(guesses) || !guesses.length || guesses.length > tries || !guesses.every(isWord)) {
    throw httpError(400, 'Essais invalides');
  }

  // Les essais précédents ont déjà été vérifiés à leur tour
  const last = guesses.at(-1);
  if (last !== answer) {
    const { exists } = await (await callApi(`/words/exists/${last}`)).json();
    if (!exists) return { valid: false };
  }

  const status = guesses.includes(answer) ? 'won' : guesses.length === tries ? 'lost' : 'playing';
  return {
    valid: true,
    status,
    marks: guesses.map((guess) => markGuess(guess, answer)),
    ...(status !== 'playing' && { solution: answer }),
  };
}

// Le détail des pannes reste dans les logs
export async function respond(action) {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    return Response.json(await action(), { headers });
  } catch (error) {
    if (!error.status) console.error(error);
    return Response.json({ error: error.status ? error.message : 'Service indisponible' }, { status: error.status ?? 503, headers });
  }
}
