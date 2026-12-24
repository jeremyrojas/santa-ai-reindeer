import { redirect } from 'next/navigation';
import { ReindeerPage } from '@/components/ReindeerPage';
import { RESULTS } from '@/lib/quiz-content';
import { isReindeerId } from '@/lib/saved-result';

interface ResultPageProps {
  params: Promise<{
    reindeer: string;
  }>;
}

// Pre-generate all reindeer result pages for OG images
export function generateStaticParams() {
  return Object.keys(RESULTS).map((reindeer) => ({
    reindeer: reindeer.toLowerCase(),
  }));
}

export default async function ResultPage({ params }: ResultPageProps) {
  const reindeer = (await params).reindeer.toUpperCase();
  if (!isReindeerId(reindeer)) redirect('/');

  return <ReindeerPage reindeer={reindeer} />;
}
