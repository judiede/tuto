export function addition(a: number, b: number) {
  if (![a,b].every(n => Number.isInteger(n) && n >= 1 && n <= 9) || a + b <= 10) {
    throw new RangeError('Zwei einstellige Summanden mit Zehnerübergang erwartet.');
  }
  const gap = 10 - a;
  return Object.freeze({ a, b, gap, rest: b - gap, sum: a + b });
}
export type Problem = ReturnType<typeof addition>;

export function checkAnswer(problem: Exercise, step: number, answer: number) {
  if (!Number.isInteger(step) || step < 0 || step > 2 ||
      !Number.isInteger(answer) || answer < 0 || answer > 20) throw new RangeError('Ungültiger Rechenschritt');
  if ('items' in problem) {
    const item = problem.items[step]!;
    return { correct: answer === (item.op === 'fill' ? 10 - item.left :
      item.op === '+' ? item.left + item.right : item.left - item.right) };
  }
  return { correct: answer === [problem.gap, problem.rest, problem.sum][step] };
}

export const topics = {
  fill: 'Bis 10 ergänzen',
  bridge: 'Über die 10 rechnen',
  mix: 'Plus und minus bis 20'
} as const;
export type Topic = keyof typeof topics;
type Item = { op: 'fill'; left: number } | { op: '+' | '-'; left: number; right: number };
export type Exercise = Problem | { items: readonly [Item, Item, Item] };

// Start with the CLI example, then rotate through every ordered pair.
const pairs: Problem[] = [addition(8, 7)];
for (let a = 9; a >= 2; a--) {
  for (let b = 11 - a; b <= 9; b++) {
    if (a !== 8 || b !== 7) pairs.push(addition(a, b));
  }
}

export function exercise(topic: Topic, round: number): Exercise {
  if (!Number.isSafeInteger(round) || round < 0) throw new RangeError('Ungültige Runde');
  const pair = pairs[round % pairs.length]!;
  if (topic === 'bridge') return pair;
  if (topic === 'fill') {
    const first = 9 - (round % 3) * 3;
    return { items: [{ op: 'fill', left: first }, { op: 'fill', left: first - 1 }, { op: 'fill', left: first - 2 }] };
  }
  if (topic !== 'mix') throw new RangeError('Unbekannte Übung');
  return { items: [
    { op: '+', left: 3 + round % 4, right: 1 + round % 5 },
    { op: '-', left: 20 - round % 10, right: 2 + round % 7 },
    { op: '+', left: pair.a, right: pair.b }
  ] };
}
