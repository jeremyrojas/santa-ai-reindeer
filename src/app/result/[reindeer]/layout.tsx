import { Metadata } from 'next';
import { RESULTS } from '@/lib/quiz-content';

interface ResultLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    reindeer: string;
  }>;
}

export async function generateMetadata({ params }: ResultLayoutProps): Promise<Metadata> {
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

  // Use absolute URL for OG image
  const ogImageUrl = `https://www.aireindeerquiz.com/result/${reindeer.toLowerCase()}/opengraph-image`;

  return {
    title: `I'm ${reindeerData.title}! - Santa's AI Reindeer Quiz`,
    description: reindeerData.shareText,
    metadataBase: new URL('https://www.aireindeerquiz.com'),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `I'm ${reindeerData.title}!`,
      description: reindeerData.shareText,
      url,
      siteName: "Santa's AI Reindeer Quiz",
      type: 'website',
      images: {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${reindeerData.title} - AI Reindeer Quiz Result`,
        type: 'image/png',
      },
    },
    twitter: {
      card: 'summary_large_image',
      title: `I'm ${reindeerData.title}!`,
      description: reindeerData.shareText,
      images: {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${reindeerData.title} - AI Reindeer Quiz Result`,
      },
    },
  };
}

export default function ResultLayout({ children }: ResultLayoutProps) {
  return <>{children}</>;
}

