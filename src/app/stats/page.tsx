import type { Metadata } from 'next';
import '../../styles/stats.css';
import { StatsDashboard } from '@/components/StatsDashboard';

export const metadata: Metadata = {
  title: 'Quiz stats',
  robots: { index: false, follow: false },
};

export default function StatsPage() {
  return <StatsDashboard />;
}
