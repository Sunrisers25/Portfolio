export const normalize = (value: string) => value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z0-9+#]+/g, ' ').trim();

export function searchScore(query: string, candidate: string, fuzzy = false): number {
  const terms = normalize(query).split(' ').filter(Boolean);
  const text = normalize(candidate);
  let score = 0;
  for (const term of terms) {
    if (text.startsWith(term)) { score += 4; continue; }
    if (text.includes(term)) { score += 2; continue; }
    if (!fuzzy) return -1;
    let position = 0;
    for (const letter of term) {
      position = text.indexOf(letter, position) + 1;
      if (!position) return -1;
    }
    score++;
  }
  return score;
}
