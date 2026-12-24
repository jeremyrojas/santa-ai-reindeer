import { QUESTIONS, ReindeerId } from './quiz-content';

/**
 * Anonymous quiz stats, saved through the `quiz-stats` Supabase function (see
 * supabase/). No names, emails, IP addresses or lasting ids: the visit id is
 * random and forgotten when the page closes or reloads.
 */
export const STATS_ENDPOINT = 'https://PROJECT_REF.supabase.co/functions/v1/quiz-stats';

type EventData = Record<string, string | number | null>;

let visitId: string | null = null;
let playNumber = 0;
let quizStartedAt = 0;
let questionShownAt = 0;

const secondsSince = (start: number) => Math.round((performance.now() - start) / 100) / 10;

export function getDevice(userAgent: string, touchPoints: number): string {
  // iPads introduce themselves as Macs, but Macs have no touch screen
  if (/iPad|Tablet/i.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return 'tablet';
  if (/Android/i.test(userAgent) && !/Mobile/i.test(userAgent)) return 'tablet';
  return /Mobi|iPhone|Android/i.test(userAgent) ? 'phone' : 'computer';
}

/** The site someone came from. Only its name is kept, never the full address. */
export function getSource(referrer: string, ownHost: string): string {
  try {
    const { hostname } = new URL(referrer);
    return hostname === ownHost ? 'this site' : hostname.replace(/^www\./, '');
  } catch {
    return 'direct';
  }
}

function send(event: string, data: EventData = {}): void {
  try {
    if (navigator.webdriver) return; // automated browsers would skew the numbers
    visitId ??= crypto.randomUUID();
    // Sent as plain text so the browser needs no extra permission request, and
    // as a beacon so it still arrives when the page is closing
    navigator.sendBeacon(STATS_ENDPOINT, JSON.stringify({ event, visit_id: visitId, ...data }));
  } catch {
    // Counting must never get in the way of the quiz
  }
}

export function trackView(path: string): void {
  send('view', {
    detail: path,
    device: getDevice(navigator.userAgent, navigator.maxTouchPoints),
    source: getSource(document.referrer, window.location.hostname),
  });
}

export function trackQuizStarted(): void {
  playNumber += 1;
  quizStartedAt = questionShownAt = performance.now();
  send('start', { play_number: playNumber });
}

/** Wording is saved in full because questions, letters and answers change over time. */
export function buildAnswerData(questionId: number, answerId: string): EventData | null {
  const number = QUESTIONS.findIndex((q) => q.id === questionId) + 1;
  const question = QUESTIONS[number - 1];
  const option = question?.options.find((o) => o.id === answerId);
  if (!option) return null;
  return {
    question_number: number,
    question_text: question.text,
    answer_letter: option.id,
    answer_text: option.text,
    answer_reindeer: option.primary,
  };
}

export function trackAnswer(questionId: number, answerId: string): void {
  const answer = buildAnswerData(questionId, answerId);
  if (answer) send('answer', { ...answer, play_number: playNumber, seconds: secondsSince(questionShownAt) });
  questionShownAt = performance.now();
}

export function trackQuizFinished([result, runnerUp]: ReindeerId[]): void {
  send('finish', { result, runner_up: runnerUp, play_number: playNumber, seconds: secondsSince(quizStartedAt) });
}

export function trackRetake(): void {
  send('retake');
}

export function trackShare(platform: string, result: ReindeerId): void {
  send('share', { detail: platform, result });
}
