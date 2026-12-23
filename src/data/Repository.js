const API_URL = import.meta.env.VITE_API_URL || 'https://french-words-api.vercel.app';

async function request(path, options) {
  const response = await fetch(API_URL + path, { signal: AbortSignal.timeout(10000), ...options });
  if (!response.ok) {
    throw Object.assign(new Error(`${path} : ${response.status}`), { status: response.status });
  }
  return response.json();
}

// Une grille à trouver : { id, length, first, tries }. L'API ne donne jamais la réponse avant la fin.
export default {
  getDay: () => request('/play/day'),
  getSuite: () => request('/play/suite'),
  getInfinite: (length, tries) => request(`/play/infinite?length=${length}&tries=${tries}`),

  // Tous les essais depuis le début -> { valid, status, marks, solution }
  checkGuesses: (id, guesses) => request('/play/guess', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, guesses }),
  }),
}
