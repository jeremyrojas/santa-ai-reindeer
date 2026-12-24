'use client';

import { useEffect } from 'react';
import { trackView } from '@/lib/quiz-analytics';

const COUNTED_KEY = 'quiz-visit-counted';

/** True the first time it's asked in a tab, so refreshing the page isn't a new visit. */
function claimFirstView(): boolean {
  try {
    if (sessionStorage.getItem(COUNTED_KEY)) return false;
    sessionStorage.setItem(COUNTED_KEY, '1');
  } catch {
    // Storage is blocked, so a refresh counts again
  }
  return true;
}

/** Counts the page someone lands on, once per tab. */
export function VisitTracker() {
  useEffect(() => {
    const { pathname } = window.location;
    if (!pathname.startsWith('/stats') && claimFirstView()) trackView(pathname);
  }, []);

  return null;
}
