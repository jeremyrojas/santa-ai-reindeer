import { RESULTS } from '@/lib/quiz-content';
import RedirectClient from './RedirectClient';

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
  const { reindeer } = await params;
  
  // Client-side redirect (bots won't execute JS, so they'll see the meta tags)
  return <RedirectClient reindeer={reindeer} />;
}
