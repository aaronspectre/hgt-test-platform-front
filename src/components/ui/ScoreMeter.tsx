import type { FC } from 'react';

// Where the verdict changes (see utils/score.ts): up to 55 not passed, up to 85 conditional, above that passed
const THRESHOLDS = [55, 85];

/**
 * A score out of 100 as a bar in the blue of the logo flame. The orange ticks are the two marks
 * where the verdict changes, so a person sees how far the score was from the next one.
 */
export const ScoreMeter: FC<{ score: number; className?: string }> = ({ score, className = '' }) => {
  const value = Math.max(0, Math.min(100, score));
  return (
    <div className={className} aria-hidden="true">
      <div className="relative h-2.5 rounded-full bg-sunken">
        <div className="fill-brand-flame h-full rounded-full" style={{ width: `${value}%` }} />
        {THRESHOLDS.map((mark) => (
          <span key={mark} className="absolute -bottom-1 -top-1 w-[3px] -translate-x-1/2 rounded-full bg-flame ring-2 ring-surface"
            style={{ left: `${mark}%` }} />
        ))}
      </div>
      <div className="relative mt-2 h-4 text-xs tabular-nums text-ink-3">
        <span className="absolute left-0">0</span>
        {THRESHOLDS.map((mark) => (
          <span key={mark} className="absolute -translate-x-1/2" style={{ left: `${mark}%` }}>{mark}</span>
        ))}
        <span className="absolute right-0">100</span>
      </div>
    </div>
  );
};
