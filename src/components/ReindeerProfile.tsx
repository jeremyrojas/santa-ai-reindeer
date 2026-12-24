import type { ReactNode } from 'react';
import Link from 'next/link';
import { LightString } from '@/components/LightString';
import { Mascot } from '@/components/Mascot';
import { ScrollHint } from '@/components/ScrollHint';
import { getPoster } from '@/lib/mascot-posters';
import { QUIZ_CONFIG, RESULTS, splitTitle, type ReindeerId } from '@/lib/quiz-content';
import { reindeerPath } from '@/lib/saved-result';

interface ReindeerProfileProps {
  reindeer: ReindeerId;
  /** "You're" for the visitor's own result, "Meet" for any other. */
  greeting: string;
  runnerUp?: ReindeerId | null;
  /** Buttons under the description. */
  children: ReactNode;
}

/** One reindeer with its personality: the quiz result, and the page people reach by browsing. */
export function ReindeerProfile({ reindeer, greeting, runnerUp, children }: ReindeerProfileProps) {
  const { title, traits, description } = RESULTS[reindeer];
  const { name, role } = splitTitle(title);
  const { totalQuestions } = QUIZ_CONFIG;

  return (
    <>
      <ScrollHint />
      <main className="screen">
        <LightString total={totalQuestions} lit={totalQuestions} label="String of Christmas lights" />
        <div className="showcase">
          <Mascot subject={reindeer} poster={getPoster(reindeer)} alt={`${name} the reindeer`} />
          <div className="showcase-text">
            <h1 className="screen-title result-title">{greeting} {name}</h1>
            <p className="result-role">{role}</p>
            <div className="traits">
              {traits.map(trait => (
                <span key={trait} className="trait">{trait}</span>
              ))}
              {runnerUp && (
                <Link href={reindeerPath(runnerUp)} className="trait trait-runner-up">
                  Runner-up: {splitTitle(RESULTS[runnerUp].title).name} <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
            <p className="result-description">{description}</p>
            {children}
          </div>
        </div>
      </main>
    </>
  );
}
