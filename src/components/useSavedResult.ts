'use client';

import { useSyncExternalStore } from 'react';
import { parseSavedResult, readSavedResult, type SavedResult } from '@/lib/saved-result';

const subscribe = () => () => {}; // it only changes on the quiz page
const readOnServer = () => null;

/** The visitor's own quiz result from this tab, or null while they're just browsing. */
export function useSavedResult(): SavedResult | null {
  return parseSavedResult(useSyncExternalStore(subscribe, readSavedResult, readOnServer));
}
