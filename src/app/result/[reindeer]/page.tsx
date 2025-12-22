'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface ResultPageProps {
  params: Promise<{
    reindeer: string;
  }>;
}

export default function ResultPage({ params }: ResultPageProps) {
  const router = useRouter();

  useEffect(() => {
    // Unwrap params and redirect on client side
    params.then(({ reindeer }) => {
      router.replace(`/?result=${reindeer.toUpperCase()}`);
    });
  }, [params, router]);

  // Show loading state while redirecting
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(180deg, #4AA9FF 0%, #87CEFA 50%, #B7E4FF 100%)',
    }}>
      <div style={{
        textAlign: 'center',
        color: 'white',
        fontSize: '24px',
        fontWeight: '600',
      }}>
        Loading your result...
      </div>
    </div>
  );
}
