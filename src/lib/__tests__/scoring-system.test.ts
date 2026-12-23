import { QUESTIONS, RESULTS, QuizQuestion, ReindeerId } from '../quiz-content';
import { buildBaselines, calculateResult, rankReindeer } from '../scoring-system';

const REINDEER_IDS = Object.keys(RESULTS) as ReindeerId[];
const EVEN_SHARE = 100 / REINDEER_IDS.length;

// Small seeded generator so the simulations are repeatable
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickIndex(random: () => number, weights: number[]): number {
  let roll = random() * weights.reduce((sum, w) => sum + w, 0);
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return i;
  }
  return weights.length - 1;
}

function toShares(counts: Record<string, number>): Record<ReindeerId, number> {
  const total = Object.values(counts).reduce((sum, c) => sum + c, 0);
  return Object.fromEntries(
    REINDEER_IDS.map((id) => [id, (100 * (counts[id] ?? 0)) / total])
  ) as Record<ReindeerId, number>;
}

describe('quiz grid', () => {
  test('every reindeer is primary and secondary on the same number of options', () => {
    const primary: Record<string, number> = {};
    const secondary: Record<string, number> = {};
    QUESTIONS.forEach((q) =>
      q.options.forEach((o) => {
        primary[o.primary] = (primary[o.primary] ?? 0) + 1;
        secondary[o.secondary] = (secondary[o.secondary] ?? 0) + 1;
      })
    );
    const expected = (QUESTIONS.length * 4) / REINDEER_IDS.length;
    REINDEER_IDS.forEach((id) => {
      expect([id, primary[id]]).toEqual([id, expected]);
      expect([id, secondary[id]]).toEqual([id, expected]);
    });
  });

  test('every reindeer sits once behind each letter, so tapping habits favour nobody', () => {
    REINDEER_IDS.forEach((id) => {
      const letters = QUESTIONS.flatMap((q) => q.options.filter((o) => o.primary === id).map((o) => o.id));
      expect([id, letters.sort()]).toEqual([id, ['A', 'B', 'C', 'D']]);
    });
  });

  test('no question offers the same reindeer twice', () => {
    QUESTIONS.forEach((q) => {
      const offered = q.options.flatMap((o) => [o.primary, o.secondary]);
      expect(new Set(offered).size).toBe(offered.length);
    });
  });

  test('question ids run 1..N in order with options A-D', () => {
    QUESTIONS.forEach((q, index) => {
      expect(q.id).toBe(index + 1);
      expect(q.options.map((o) => o.id)).toEqual(['A', 'B', 'C', 'D']);
    });
  });
});

describe('calculateResult', () => {
  test.each(REINDEER_IDS)('%s wins when you always pick its answers', (reindeer) => {
    const answers: Record<number, string> = {};
    QUESTIONS.forEach((q) => {
      const own = q.options.find((o) => o.primary === reindeer);
      const cousin = q.options.find((o) => o.secondary === reindeer);
      const filler = q.options.find((o) => o.primary !== reindeer && o.secondary !== reindeer);
      answers[q.id] = (own ?? cousin ?? filler ?? q.options[0]).id;
    });
    expect(calculateResult(answers)).toBe(reindeer);
  });

  test('a tie goes to the reindeer whose answer was picked most recently', () => {
    const [first, second] = QUESTIONS;
    const early = first.options[0];
    const late = second.options.find(
      (o) => o.primary !== early.primary && o.primary !== early.secondary && o.secondary !== early.primary
    );
    if (!late) throw new Error('grid changed: no independent option in question 2');
    const ranked = rankReindeer({ [first.id]: early.id, [second.id]: late.id });
    expect(ranked.slice(0, 2)).toEqual([late.primary, early.primary]);
  });

  test('ignores answers that are not real options', () => {
    const answers = { 1: 'A', 2: 'Z', 99: 'A' };
    expect(calculateResult(answers)).toBe(QUESTIONS[0].options[0].primary);
  });

  test('runner-up is a different reindeer from the winner', () => {
    const answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, 'A']));
    const [winner, runnerUp] = rankReindeer(answers);
    expect(runnerUp).not.toBe(winner);
  });
});

describe('result spread (the reason this scoring exists)', () => {
  test('every reindeer gets a fair share across all possible answer combos', () => {
    const counts: Record<string, number> = {};
    const total = 4 ** QUESTIONS.length;
    for (let combo = 0; combo < total; combo++) {
      const answers: Record<number, string> = {};
      let rest = combo;
      QUESTIONS.forEach((q) => {
        answers[q.id] = q.options[rest & 3].id;
        rest >>= 2;
      });
      const result = calculateResult(answers);
      counts[result] = (counts[result] ?? 0) + 1;
    }
    const shares = toShares(counts);
    REINDEER_IDS.forEach((id) => {
      expect(shares[id]).toBeGreaterThan(EVEN_SHARE - 3);
      expect(shares[id]).toBeLessThan(EVEN_SHARE + 3);
    });
  });

  test.each([
    ['first', [0.4, 0.25, 0.2, 0.15]],
    ['last', [0.15, 0.2, 0.25, 0.4]]
  ])('stays fair when people lean towards the %s answer', (_label, weights) => {
    const random = createRandom(7);
    const counts: Record<string, number> = {};
    for (let taker = 0; taker < 20000; taker++) {
      const answers: Record<number, string> = {};
      QUESTIONS.forEach((q) => {
        answers[q.id] = q.options[pickIndex(random, weights)].id;
      });
      const result = calculateResult(answers);
      counts[result] = (counts[result] ?? 0) + 1;
    }
    Object.values(toShares(counts)).forEach((share) => {
      expect(share).toBeGreaterThan(EVEN_SHARE - 3);
      expect(share).toBeLessThan(EVEN_SHARE + 3);
    });
  });

  test('stays balanced when some answers are far more popular, once pick rates are known', () => {
    const random = createRandom(2026);
    // Give each option a random popularity, as real audiences do
    const skewed: QuizQuestion[] = QUESTIONS.map((q) => {
      const weights = q.options.map(() => Math.exp(1.4 * (random() - 0.5) * 2));
      const sum = weights.reduce((a, b) => a + b, 0);
      return { ...q, options: q.options.map((o, i) => ({ ...o, pickRate: weights[i] / sum })) };
    });
    const unaware = skewed.map((q) => ({
      ...q,
      options: q.options.map((o) => ({ ...o, pickRate: undefined }))
    }));

    const counts = { calibrated: {} as Record<string, number>, raw: {} as Record<string, number> };
    for (let taker = 0; taker < 20000; taker++) {
      const answers: Record<number, string> = {};
      skewed.forEach((q) => {
        answers[q.id] = q.options[pickIndex(random, q.options.map((o) => o.pickRate ?? 0))].id;
      });
      const calibrated = rankReindeer(answers, skewed)[0];
      const raw = rankReindeer(answers, unaware)[0];
      counts.calibrated[calibrated] = (counts.calibrated[calibrated] ?? 0) + 1;
      counts.raw[raw] = (counts.raw[raw] ?? 0) + 1;
    }

    const calibratedShares = Object.values(toShares(counts.calibrated));
    const rawShares = Object.values(toShares(counts.raw));
    const range = (shares: number[]) => Math.max(...shares) - Math.min(...shares);
    expect(Math.min(...calibratedShares)).toBeGreaterThan(EVEN_SHARE - 4);
    expect(Math.max(...calibratedShares)).toBeLessThan(EVEN_SHARE + 4);
    expect(range(calibratedShares)).toBeLessThan(range(rawShares));
  });

  test('baselines are identical for every reindeer until pick rates are set', () => {
    const baselines = Object.values(buildBaselines(QUESTIONS));
    baselines.forEach((b) => {
      expect(b.mean).toBeCloseTo(baselines[0].mean);
      expect(b.spread).toBeCloseTo(baselines[0].spread);
    });
  });
});
