import { QUESTIONS, RESULTS, QuizQuestion, ReindeerId } from './quiz-content';

export const PRIMARY_POINTS = 3;
export const SECONDARY_POINTS = 1;

const REINDEER_IDS = Object.keys(RESULTS) as ReindeerId[];

interface Baseline {
  mean: number;
  spread: number;
}

function pointsFor(reindeer: ReindeerId, primary: ReindeerId, secondary: ReindeerId): number {
  if (reindeer === primary) return PRIMARY_POINTS;
  if (reindeer === secondary) return SECONDARY_POINTS;
  return 0;
}

/**
 * What an average quiz taker scores for each reindeer, given how often each
 * option gets picked. Scores are judged against this baseline so a reindeer
 * attached to popular answers doesn't swallow everyone. With a balanced grid
 * and no pickRate data every baseline is identical and this changes nothing.
 */
export function buildBaselines(questions: QuizQuestion[]): Record<ReindeerId, Baseline> {
  const entries = REINDEER_IDS.map((reindeer) => {
    let mean = 0;
    let variance = 0;
    questions.forEach(({ options }) => {
      const unset = options.filter((o) => o.pickRate === undefined).length;
      const claimed = options.reduce((sum, o) => sum + (o.pickRate ?? 0), 0);
      const fallbackRate = unset > 0 ? Math.max(0, 1 - claimed) / unset : 0;
      let questionMean = 0;
      let questionSquares = 0;
      options.forEach((o) => {
        const rate = o.pickRate ?? fallbackRate;
        const points = pointsFor(reindeer, o.primary, o.secondary);
        questionMean += rate * points;
        questionSquares += rate * points * points;
      });
      mean += questionMean;
      variance += questionSquares - questionMean * questionMean;
    });
    return [reindeer, { mean, spread: Math.sqrt(variance) || 1 }] as const;
  });
  return Object.fromEntries(entries) as Record<ReindeerId, Baseline>;
}

const DEFAULT_BASELINES = buildBaselines(QUESTIONS);

/**
 * Ranks every reindeer for a set of answers, best match first.
 * Ties go to the reindeer whose primary answer was picked most recently.
 */
export function rankReindeer(
  answers: Record<number, string>,
  questions: QuizQuestion[] = QUESTIONS
): ReindeerId[] {
  const baselines = questions === QUESTIONS ? DEFAULT_BASELINES : buildBaselines(questions);
  const points = Object.fromEntries(REINDEER_IDS.map((id) => [id, 0])) as Record<ReindeerId, number>;
  const lastPrimaryPick = Object.fromEntries(REINDEER_IDS.map((id) => [id, -1])) as Record<ReindeerId, number>;

  questions.forEach((question, index) => {
    // Unknown or missing answers are ignored rather than trusted
    const option = question.options.find((o) => o.id === answers[question.id]);
    if (!option) return;
    points[option.primary] += PRIMARY_POINTS;
    points[option.secondary] += SECONDARY_POINTS;
    lastPrimaryPick[option.primary] = index;
  });

  const fit = (id: ReindeerId) => (points[id] - baselines[id].mean) / baselines[id].spread;

  return [...REINDEER_IDS].sort((a, b) => {
    const gap = fit(b) - fit(a);
    if (Math.abs(gap) > 1e-9) return gap;
    return lastPrimaryPick[b] - lastPrimaryPick[a];
  });
}

export function calculateResult(answers: Record<number, string>): ReindeerId {
  return rankReindeer(answers)[0];
}
