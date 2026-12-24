'use client';

import Link from 'next/link';
import { useSavedResult } from '@/components/useSavedResult';
import { BROWSE_TEXT } from '@/lib/quiz-content';

/** Leads to the quiz, or back to the visitor's result if they already have one. */
export function QuizLink() {
  const savedResult = useSavedResult();

  return (
    <Link href="/" className="primary-button">
      {savedResult ? BROWSE_TEXT.backButton : BROWSE_TEXT.quizButton}
    </Link>
  );
}
