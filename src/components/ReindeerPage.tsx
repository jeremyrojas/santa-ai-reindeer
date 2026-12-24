'use client';

import Link from 'next/link';
import { QuizLink } from '@/components/QuizLink';
import { ReindeerProfile } from '@/components/ReindeerProfile';
import { useSavedResult } from '@/components/useSavedResult';
import { BROWSE_TEXT, type ReindeerId } from '@/lib/quiz-content';

interface ReindeerPageProps {
  reindeer: ReindeerId;
}

/** A reindeer's page for someone browsing or opening a friend's link. */
export function ReindeerPage({ reindeer }: ReindeerPageProps) {
  const isOwnResult = useSavedResult()?.result === reindeer;

  return (
    <ReindeerProfile reindeer={reindeer} greeting={isOwnResult ? "You're" : 'Meet'}>
      <QuizLink />
      <Link href="/reindeer" className="text-button">{BROWSE_TEXT.meetAllLink}</Link>
    </ReindeerProfile>
  );
}
