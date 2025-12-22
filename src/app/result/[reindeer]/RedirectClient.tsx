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
        ❄️ Loading your result... ❄️
      </div>
    </div>
  );
}

