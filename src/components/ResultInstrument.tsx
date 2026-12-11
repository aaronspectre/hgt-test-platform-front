import type { FC, ReactNode } from 'react';
import { useI18n } from '../i18n';
import { Gauge, Stamp } from './ui';
import type { Verdict } from '../utils/score';
import { OUTCOME_MARKER } from '../utils/answers';

// The tally sits on graphite in both themes, so its dots use the dark theme's status colours
const DOT_ON_GRAPHITE: Record<string, string> = {
  [OUTCOME_MARKER.correct]: 'bg-[#4ADE80]',
  [OUTCOME_MARKER.partial]: 'bg-[#FACC15]',
  [OUTCOME_MARKER.incorrect]: 'bg-[#F87171]',
  [OUTCOME_MARKER.answered]: 'bg-[#FB923C]',
  [OUTCOME_MARKER.unanswered]: 'bg-white/35',
};

interface Props {
  /** What the card is: "Last result", "Result" */
  heading: string;
  /** Next to the heading, e.g. the date */
  aside?: ReactNode;
  testTitle?: string;
  score: number;
  passMark?: number | null;
  verdict: Verdict | null;
  /** Under the number: "10 of 10 points" */
  caption?: string;
  /** How it ended, when that is worth saying */
  note?: string | null;
  /** [label, value, marker class] rows from outcomeTally, plus the total */
  tally?: [string, number, string][];
  footer?: ReactNode;
  className?: string;
}

/**
 * A test's result on the graphite instrument card: the gauge with the score, the verdict
 * stamped on once the needle has settled, and how the questions went.
 */
export const ResultInstrument: FC<Props> = ({
  heading, aside, testTitle, score, passMark, verdict, caption, note, tally = [], footer, className = '',
}) => {
  const { t } = useI18n();
  return (
    <section className={`instrument ${className}`} aria-label={heading}>
      <div className="flex items-start justify-between gap-4 px-6 pt-5">
        <div className="min-w-0">
          <h2 className="text-[13px] font-medium text-white/55">{heading}</h2>
          {testTitle && <p className="mt-1 text-[15px] font-semibold leading-snug text-white">{testTitle}</p>}
        </div>
        {aside && <div className="shrink-0 pt-px text-[13px] tabular-nums text-white/55">{aside}</div>}
      </div>

      <div className="relative px-5 pt-2">
        <Gauge value={score} passMark={passMark} passed={verdict ? verdict === 'passed' : null} caption={caption}
          label={t('gauge.label', { score })} className="mx-auto max-w-[340px]" />
        {verdict && (
          <Stamp passed={verdict === 'passed'} text={t(`verdict.${verdict}`)} className="absolute right-6 top-3" />
        )}
      </div>

      {passMark != null && passMark > 0 && (
        <p className="mt-1 text-center text-xs tabular-nums text-white/45">{t('gauge.passMark', { mark: passMark })}</p>
      )}
      {note && <p className="mx-6 mt-3 text-center text-xs leading-snug text-white/60">{note}</p>}

      {tally.length > 0 && (
        // Up to four in a row; five make a row of three and a row of two, each row filled
        <dl className="mx-5 mt-5 flex flex-wrap gap-px overflow-hidden rounded-[12px] bg-white/[0.07]">
          {tally.map(([label, value, marker]) => (
            <div key={label} className="flex grow flex-col-reverse justify-end gap-1.5 bg-charcoal/90 px-3 py-3"
              style={{ flexBasis: tally.length <= 4 ? `calc(${100 / tally.length}% - 1px)` : 'calc(33.3% - 1px)' }}>
              <dt className="flex items-center gap-1.5 text-[12px] leading-tight text-white/55">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_ON_GRAPHITE[marker] ?? 'border border-white/40'}`} aria-hidden="true" />
                {label}
              </dt>
              <dd className="font-display text-[24px] font-bold leading-none tabular-nums text-white">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {footer ? <div className="p-5 pt-4">{footer}</div> : <div className="h-5" />}
    </section>
  );
};
