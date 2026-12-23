import { getPuzzles, respond } from '../server/game.js';

// GET /api/puzzle?mode=day|daysuite|infinite (&length=5..9&tries=4..8 pour infinite)
export const GET = (request) => respond(() => getPuzzles(new URL(request.url, 'http://localhost').searchParams));
