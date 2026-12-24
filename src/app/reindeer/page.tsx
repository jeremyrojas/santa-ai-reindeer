import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { LightString } from '@/components/LightString';
import { QuizLink } from '@/components/QuizLink';
import { getPoster } from '@/lib/mascot-posters';
import { BROWSE_TEXT, QUIZ_CONFIG, RESULTS, splitTitle } from '@/lib/quiz-content';
import { reindeerPath } from '@/lib/saved-result';
import { shareImageUrl } from '@/lib/share-image';

const { herdTitle, herdDescription } = BROWSE_TEXT;
const images = [{ url: shareImageUrl('home'), width: 1200, height: 630, alt: 'Santa and his nine AI reindeer' }];

export const metadata: Metadata = {
  title: `${herdTitle} - Santa's AI Reindeer Quiz`,
  description: herdDescription,
  alternates: { canonical: '/reindeer' },
  openGraph: { type: 'website', title: herdTitle, description: herdDescription, url: '/reindeer', images },
  twitter: { card: 'summary_large_image', title: herdTitle, description: herdDescription, images },
};

/** The whole herd. Stills only: nine live 3D scenes at once would be too much for a phone. */
export default function HerdPage() {
  const { totalQuestions } = QUIZ_CONFIG;

  return (
    <main className="screen">
      <LightString total={totalQuestions} lit={totalQuestions} label="String of Christmas lights" />
      <div className="herd">
        <h1 className="screen-title herd-title">{herdTitle}</h1>
        <p className="herd-description">{herdDescription}</p>
        <ul className="herd-grid">
          {Object.values(RESULTS).map(({ id, title }) => {
            const { name, role } = splitTitle(title);
            return (
              <li key={id}>
                <Link href={reindeerPath(id)} className={`herd-card mascot-${id.toLowerCase()}`}>
                  <Image src={getPoster(id)} alt="" width={660} height={660} sizes="(min-width: 900px) 300px, 33vw" />
                  <span className="herd-name">{name}</span>
                  <span className="herd-role">{role}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <QuizLink />
      </div>
    </main>
  );
}
