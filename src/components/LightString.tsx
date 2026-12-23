interface LightStringProps {
  total: number;
  /** How many bulbs are on, counted from the left. */
  lit: number;
  label: string;
}

/** A string of Christmas lights across the top of the page. It doubles as the quiz progress bar. */
export function LightString({ total, lit, label }: LightStringProps) {
  const bulbs = Array.from({ length: total }, (_, index) => index + 1);

  return (
    <div className="light-string" role="img" aria-label={label}>
      {bulbs.map(bulb => {
        const state = bulb > lit ? '' : bulb === lit ? 'light-on light-newest' : 'light-on';
        return (
          <span key={bulb} className={`light ${state}`}>
            <svg className="light-wire" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 3 Q50 27 100 3" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="light-bulb" />
          </span>
        );
      })}
    </div>
  );
}
