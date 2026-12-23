import type { ReindeerId } from '@/lib/quiz-content';

export const CREW_POSTER = '/images/3d/santa-and-crew.webp';

/** See-through still of one reindeer, rendered by `npm run mascots`. */
export function getPoster(reindeer: ReindeerId): string {
  return `/images/3d/${reindeer.toLowerCase()}.webp`;
}
