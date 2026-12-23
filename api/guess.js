import { checkGuesses, respond } from '../server/game.js';

// POST /api/guess { sealed, guesses: ['maison', ...] }
export const POST = (request) => respond(async () => checkGuesses(await request.json().catch(() => null)));
