import { QUIZ_CONFIG } from './quiz-content';

// Social apps keep the picture they first saw at an address, so raise this when the cards are redrawn.
const SHARE_IMAGE_VERSION = '2026';

/** Address of a share card in public/og: `home`, or a reindeer's name in lowercase. */
export function shareImageUrl(card: string): string {
  return `${QUIZ_CONFIG.shareBaseUrl}/og/${encodeURIComponent(card)}.png?v=${SHARE_IMAGE_VERSION}`;
}
