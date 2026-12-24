import type { Bar } from '@/lib/quiz-stats';
import { percent } from '@/lib/quiz-stats';

interface StatsBarsProps {
  bars: Bar[];
  /** What 100% means. Defaults to the sum of the bars. */
  total?: number;
  /** Shown in place of the share, for values that aren't counts. */
  format?: (value: number) => string;
}

/** Horizontal bars with the wording above each one, so long answers fit on a phone. */
export function StatsBars({ bars, total, format }: StatsBarsProps) {
  if (bars.length === 0) return <p className="stats-empty">Nothing yet</p>;

  const whole = total ?? bars.reduce((sum, bar) => sum + bar.value, 0);
  const longest = Math.max(...bars.map((bar) => bar.value), 1e-9);

  return (
    <ul className="stats-bars">
      {bars.map(({ label, value }) => (
        <li key={label}>
          <span className="stats-bar-label">{label}</span>
          <span className="stats-bar-value">
            {format ? format(value) : <>{percent(value, whole)} <small>{value.toLocaleString()}</small></>}
          </span>
          <span className="stats-bar" style={{ width: `${(100 * value) / longest}%` }} aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}
