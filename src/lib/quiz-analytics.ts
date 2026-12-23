import { track } from '@vercel/analytics';
import { QUESTIONS, QuizQuestion, ReindeerId } from './quiz-content';

export const QUIZ_FINISHED_EVENT = 'Quiz finished';

// Vercel drops property values longer than this
const MAX_VALUE_LENGTH = 255;

/**
 * Turns one finished quiz into flat event data: the result, the runner-up and
 * the answer to each question. Answers are recorded by their text because the
 * letters move whenever the options are reordered.
 */
export function buildQuizFinishedData(
  answers: Record<number, string>,
  [result, runnerUp]: ReindeerId[],
  questions: QuizQuestion[] = QUESTIONS
): Record<string, string> {
  const picks = questions.flatMap(({ id, options }) => {
    const option = options.find((o) => o.id === answers[id]);
    return option ? [[`Q${id}`, option.text.slice(0, MAX_VALUE_LENGTH)]] : [];
  });
  return { Result: result, 'Runner-up': runnerUp, ...Object.fromEntries(picks) };
}

/**
 * Sends one anonymous event per finished quiz. Shared result links never get
 * here, so they don't count as results.
 */
export function trackQuizFinished(answers: Record<number, string>, ranking: ReindeerId[]): void {
  try {
    track(QUIZ_FINISHED_EVENT, buildQuizFinishedData(answers, ranking));
  } catch {
    // Counting must never stop someone from seeing their reindeer
  }
}
