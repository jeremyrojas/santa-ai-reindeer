import { STATS_ENDPOINT } from './quiz-analytics';
import { QUESTIONS } from './quiz-content';

export type Counts = Record<string, number>;

export interface QuestionStats {
  number: number;
  text: string;
  answered: number;
  median_seconds: number;
  options: { text: string; reindeer: string; picks: number }[];
}

/** What the `quiz_get_stats` database function returns. */
export interface QuizStats {
  visits: number;
  starts: number;
  finishes: number;
  retakes: number;
  shares: number;
  median_seconds: number | null;
  results: Counts;
  runner_ups: Counts;
  shared_results: Counts;
  platforms: Counts;
  devices: Counts;
  sources: Counts;
  landings: Counts;
  days: Counts;
  quits: Counts;
  questions: QuestionStats[];
}

export interface Bar {
  label: string;
  value: number;
}

const KEY_STORAGE = 'quiz-stats-key';

/** Reads the key from the private link, remembers it here and takes it out of the address bar. */
export function readStatsKey(): string | null {
  const fromLink = window.location.hash.slice(1);
  try {
    if (!fromLink) return localStorage.getItem(KEY_STORAGE);
    localStorage.setItem(KEY_STORAGE, fromLink);
    window.history.replaceState(null, '', window.location.pathname);
  } catch {
    // Storage is blocked, so the full link is needed each time
  }
  return fromLink || null;
}

/** Null when the key is wrong. */
export async function fetchStats(key: string): Promise<QuizStats | null> {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  const response = await fetch(STATS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify({ stats_key: key, tz: timeZone }),
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Stats request failed: ${response.status}`);
  return response.json();
}

export function percent(part: number, whole: number): string {
  return whole > 0 ? `${Math.round((100 * part) / whole)}%` : '–';
}

export function formatSeconds(seconds: number | null): string {
  if (seconds === null) return '–';
  if (seconds < 60) return `${seconds < 10 ? seconds.toFixed(1) : Math.round(seconds)}s`;
  const rounded = Math.round(seconds);
  return `${Math.floor(rounded / 60)}m ${rounded % 60}s`;
}

export function toBars(counts: Counts, rename: (key: string) => string = (key) => key): Bar[] {
  return Object.entries(counts)
    .map(([key, value]) => ({ label: rename(key), value }))
    .sort((a, b) => b.value - a.value);
}

/** Splits questions into the ones on the quiz now and ones since reworded or removed. */
export function splitQuestions(questions: QuestionStats[]): { current: QuestionStats[]; retired: QuestionStats[] } {
  const live = new Set(QUESTIONS.map((q) => q.text));
  return {
    current: questions.filter((q) => live.has(q.text)),
    retired: questions.filter((q) => !live.has(q.text)),
  };
}
