import { RESULTS, type ReindeerId } from './quiz-content';

export interface SavedResult {
  result: ReindeerId;
  runnerUp: ReindeerId;
}

const STORAGE_KEY = 'quiz-result';

export function isReindeerId(value: unknown): value is ReindeerId {
  return typeof value === 'string' && Object.hasOwn(RESULTS, value);
}

/** Address of a reindeer's own page, which is also the link people share. */
export function reindeerPath(reindeer: ReindeerId): string {
  return `/result/${reindeer.toLowerCase()}`;
}

/** The stored text, or null. A string stays equal between reads, so React can compare it. */
export function readSavedResult(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage can be blocked
  }
}

export function parseSavedResult(stored: string | null): SavedResult | null {
  if (!stored) return null;
  const [result, runnerUp] = stored.split(',');
  return isReindeerId(result) && isReindeerId(runnerUp) ? { result, runnerUp } : null;
}

/** Keeps the result for this tab, so it's still there after a look at the other reindeer. */
export function saveResult({ result, runnerUp }: SavedResult): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, `${result},${runnerUp}`);
  } catch {
    // The result still shows, it just won't survive leaving the page
  }
}

export function clearSavedResult(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was saved either
  }
}
