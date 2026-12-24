'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { StatsBars } from '@/components/StatsBars';
import { RESULTS, splitTitle } from '@/lib/quiz-content';
import {
  fetchStats, formatSeconds, percent, readStatsKey, splitQuestions, toBars,
  type QuestionStats, type QuizStats,
} from '@/lib/quiz-stats';
import { isReindeerId } from '@/lib/saved-result';

type Status = 'loading' | 'ready' | 'locked' | 'failed';

const MESSAGES: Record<Exclude<Status, 'ready'>, string> = {
  loading: 'Loading the numbers...',
  locked: 'This page is private. Open it with the full private link.',
  failed: "Couldn't load the numbers. Try again in a moment.",
};

const PLATFORM_NAMES: Record<string, string> = {
  twitter: 'X/Twitter', facebook: 'Facebook', whatsapp: 'WhatsApp', copy: 'Copied link',
};

const reindeerName = (id: string) => (isReindeerId(id) ? splitTitle(RESULTS[id].title).name : id);
const landingName = (path: string) => {
  if (path === '/') return 'Home page';
  if (path === '/reindeer') return 'Meet all reindeer';
  return path.startsWith('/result/') ? `${reindeerName(path.slice(8).toUpperCase())}'s page (shared link)` : path;
};

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="stats-section">
      <h2>{title}</h2>
      {note && <p className="stats-note">{note}</p>}
      {children}
    </section>
  );
}

function QuestionCard({ question }: { question: QuestionStats }) {
  return (
    <Section
      title={`${question.number}. ${question.text}`}
      note={`${question.answered.toLocaleString()} answers, typically in ${formatSeconds(question.median_seconds)}`}
    >
      <StatsBars bars={question.options.map((o) => ({ label: `${o.text} (${reindeerName(o.reindeer)})`, value: o.picks }))} />
    </Section>
  );
}

function StatsReport({ stats }: { stats: QuizStats }) {
  const { current, retired } = splitQuestions(stats.questions);
  const tiles = [
    { label: 'Visits', value: stats.visits.toLocaleString() },
    { label: 'Started the quiz', value: stats.starts.toLocaleString() },
    { label: 'Finished, of those who started', value: percent(stats.finishes, stats.starts) },
    { label: 'Typical time to finish', value: formatSeconds(stats.median_seconds) },
    { label: 'Shares', value: stats.shares.toLocaleString() },
    { label: 'Played again', value: stats.retakes.toLocaleString() },
  ];
  const allResults = Object.fromEntries(Object.keys(RESULTS).map((id) => [id, stats.results[id] ?? 0]));
  const days = Object.entries(stats.days).sort().reverse().map(([label, value]) => ({ label, value }));
  const quits = Object.entries(stats.quits)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([number, value]) => ({ label: `On question ${number}`, value }));
  const slowest = [...current]
    .sort((a, b) => b.median_seconds - a.median_seconds)
    .map((q) => ({ label: `${q.number}. ${q.text}`, value: q.median_seconds }));

  return (
    <>
      <p className="stats-hero"><strong>{stats.finishes.toLocaleString()}</strong> finished quizzes</p>
      <dl className="stats-tiles">
        {tiles.map(({ label, value }) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>

      <Section title="Which reindeer people get" note="A perfectly even quiz would give each one 11%.">
        <StatsBars bars={toBars(allResults, reindeerName)} />
      </Section>
      <Section title="Questions that take the longest" note="Half of people were faster than this, half slower.">
        <StatsBars bars={slowest} format={formatSeconds} />
      </Section>
      <Section title="Where people quit" note="Share of everyone who started. Counted after 30 minutes without finishing.">
        <StatsBars bars={quits} total={stats.starts} />
      </Section>

      <h2 className="stats-heading">What people pick</h2>
      {current.map((q) => <QuestionCard key={q.text} question={q} />)}

      <h2 className="stats-heading">Sharing and visitors</h2>
      <Section title="Which reindeer gets shared"><StatsBars bars={toBars(stats.shared_results, reindeerName)} /></Section>
      <Section title="How they share"><StatsBars bars={toBars(stats.platforms, (id) => PLATFORM_NAMES[id] ?? id)} /></Section>
      <Section title="Where visitors come from" note="Many apps hide this, and those count as direct."><StatsBars bars={toBars(stats.sources)} /></Section>
      <Section title="First page they see"><StatsBars bars={toBars(stats.landings, landingName)} /></Section>
      <Section title="Phone or computer"><StatsBars bars={toBars(stats.devices)} /></Section>
      <Section title="Finished quizzes by day"><StatsBars bars={days} /></Section>

      {retired.length > 0 && (
        <details className="stats-retired">
          <summary>Older question wording ({retired.length})</summary>
          {retired.map((q) => <QuestionCard key={q.text} question={q} />)}
        </details>
      )}
    </>
  );
}

export function StatsDashboard() {
  const [status, setStatus] = useState<Status>('loading');
  const [stats, setStats] = useState<QuizStats | null>(null);

  const handleRefresh = useCallback(async () => {
    setStatus('loading');
    const key = readStatsKey();
    if (!key) return setStatus('locked');
    try {
      const latest = await fetchStats(key);
      setStats(latest);
      setStatus(latest ? 'ready' : 'locked');
    } catch {
      setStatus('failed');
    }
  }, []);

  useEffect(() => { handleRefresh(); }, [handleRefresh]);

  return (
    <main className="stats">
      <header className="stats-header">
        <h1 className="screen-title">Quiz stats</h1>
        <button type="button" className="text-button" onClick={handleRefresh}>Refresh</button>
      </header>
      {status !== 'ready' && <p role="status">{MESSAGES[status]}</p>}
      {stats && <StatsReport stats={stats} />}
    </main>
  );
}
