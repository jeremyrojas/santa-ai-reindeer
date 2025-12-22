import { Metadata } from 'next';
import { RESULTS } from '@/lib/quiz-content';
import { redirect } from 'next/navigation';

interface ResultPageProps {
  params: Promise<{
    reindeer: string;
  }>;
}

export async function generateMetadata({ params }: ResultPageProps): Promise<Metadata> {
  const { reindeer } = await params;
  const reindeerKey = reindeer.toUpperCase() as keyof typeof RESULTS;
  const reindeerData = RESULTS[reindeerKey];

  if (!reindeerData) {
    return {
      title: "Santa's AI Reindeer Quiz",
      description: 'Find out which of Santa\'s Reindeer matches your AI Coding style!',
    };
  }

  const url = `https://www.aireindeerquiz.com/result/${reindeer.toLowerCase()}`;

  return {
    title: `I'm ${reindeerData.title}! - Santa's AI Reindeer Quiz`,
    description: reindeerData.shareText,
    openGraph: {
      title: `I'm ${reindeerData.title}!`,
      description: reindeerData.shareText,
      url,
      images: [
        {
          url: `${url}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: reindeerData.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `I'm ${reindeerData.title}!`,
      description: reindeerData.shareText,
      images: [`${url}/opengraph-image`],
    },
  };
}

export default async function ResultPage({ params }: ResultPageProps) {
  const { reindeer } = await params;
  // Redirect to homepage with result
  redirect(`/?result=${reindeer.toUpperCase()}`);
}
