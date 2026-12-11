import type { FC } from 'react';

/**
 * A score out of 100 as an orange bar. The dark tick (light in the dark theme) is the survey's
 * pass mark, so a person sees how far the score was from it. Without a pass mark, no tick.
 */
export const ScoreMeter: FC<{ score: number; passMark?: number | null; className?: string }> = ({
  score,
  passMark,
  className = '',
}) => {
  const value = Math.max(0, Math.min(100, score));
  const marks = passMark != null && passMark > 0 && passMark < 100 ? [passMark] : [];
  return (
    <div className={className} aria-hidden="true">
      <div className="relative h-2.5 rounded-full bg-sunken">
        <div className="fill-progress h-full rounded-full" style={{ width: `${value}%` }} />
        {marks.map((mark) => (
          <span key={mark} className="absolute -bottom-1 -top-1 w-[3px] -translate-x-1/2 rounded-full bg-ink ring-2 ring-surface"
            style={{ left: `${mark}%` }} />
        ))}
      </div>
      <div className="relative mt-2 h-4 text-xs tabular-nums text-ink-3">
        <span className="absolute left-0">0</span>
        {marks.map((mark) => (
          <span key={mark} className="absolute -translate-x-1/2" style={{ left: `${mark}%` }}>{mark}</span>
        ))}
        <span className="absolute right-0">100</span>
      </div>
    </div>
  );
};
