async function request(path, options) {
  const response = await fetch(path, { signal: AbortSignal.timeout(10000), ...options });
  if (!response.ok) {
    throw Object.assign(new Error(`${path} : ${response.status}`), { status: response.status });
  }
  return response.json();
}

// Une grille à trouver : { id, length, first, tries, sealed }, où sealed est le mot chiffré (voir server/game.js)
export default {
  getDay: () => request('/api/puzzle?mode=day').then(([puzzle]) => puzzle),
  getSuite: () => request('/api/puzzle?mode=daysuite'),
  getInfinite: (length, tries) =>
    request(`/api/puzzle?mode=infinite&length=${length}&tries=${tries}`).then(([puzzle]) => puzzle),

  // Tous les essais depuis le début -> { valid, status, marks, solution }
  checkGuesses: (sealed, guesses) => request('/api/guess', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sealed, guesses }),
  }),
}
