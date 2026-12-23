'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface RedirectClientProps {
  reindeer: string;
}

export default function RedirectClient({ reindeer }: RedirectClientProps) {
  const router = useRouter();

  useEffect(() => {
    router.replace(`/?result=${reindeer.toUpperCase()}`);
  }, [reindeer, router]);

  // Show loading state while redirecting
  return (
    <main className="screen">
      <p className="loading-text">Loading your result...</p>
    </main>
  );
}

