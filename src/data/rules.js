export const normalize = (key) => key.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// found : bien placée, exist : mal placée (jamais plus de fois que le mot ne contient la lettre), absent
export function markGuess(guess, answer) {
  const left = {};
  [...answer].forEach((letter, i) => {
    if (guess[i] !== letter) left[letter] = (left[letter] ?? 0) + 1;
  });
  return [...guess].map((letter, i) => {
    if (letter === answer[i]) return 'found';
    if (!left[letter]) return 'absent';
    left[letter]--;
    return 'exist';
  });
}

// Meilleur indice connu pour chaque lettre, pour colorer le clavier
export function letterMarks(guesses, marks) {
  const rank = { absent: 1, exist: 2, found: 3 };
  const letters = {};
  marks.forEach((row, i) => row.forEach((mark, j) => {
    const letter = guesses[i][j];
    if (rank[mark] > (rank[letters[letter]] ?? 0)) letters[letter] = mark;
  }));
  return letters;
}

// Mode difficile : renvoie l'indice oublié par le joueur, ou null
export function missingHint(guess, guesses, marks) {
  for (const [i, row] of marks.entries()) {
    const required = {};
    for (const [j, mark] of row.entries()) {
      const letter = guesses[i][j];
      if (mark === 'found' && guess[j] !== letter) return `${letter.toUpperCase()} doit rester en position ${j + 1}`;
      if (mark !== 'absent') required[letter] = (required[letter] ?? 0) + 1;
    }
    for (const [letter, count] of Object.entries(required)) {
      if (guess.split(letter).length - 1 < count) return `Le mot doit contenir ${count > 1 ? `${count} ` : ''}${letter.toUpperCase()}`;
    }
  }
  return null;
}

// 🟧 bien placée, 🔴 mal placée : les mêmes symboles que dans les règles
export const toEmojis = (marks) =>
  marks.map(row => row.map(mark => ({ found: '🟧', exist: '🔴', absent: '⬜' })[mark]).join('')).join('\n');

// La série continue si la dernière victoire date de la veille
export function addDayResult(stats, date, won) {
  if (stats.last === date) return stats;
  const yesterday = new Date(Date.parse(date) - 86400000).toISOString().slice(0, 10);
  const streak = !won ? 0 : (stats.last === yesterday ? stats.streak ?? 0 : 0) + 1;
  return {
    last: date,
    played: (stats.played ?? 0) + 1,
    won: (stats.won ?? 0) + (won ? 1 : 0),
    streak,
    best: Math.max(stats.best ?? 0, streak),
  };
}
