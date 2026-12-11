import type { FC, ReactNode } from 'react';
import { useId } from 'react';
import { motion } from 'motion/react';
import { useI18n } from '../i18n';
import { ScoreRing } from './ui';
import { VERDICT_TAG, type Verdict } from '../utils/score';

interface Props {
  /** What the card is: "Last result", "Result" */
  heading: string;
  /** Next to the heading, e.g. the date */
  aside?: ReactNode;
  testTitle?: string;
  score: number;
  passMark?: number | null;
  verdict: Verdict | null;
  /** Next to the chart: "10 of 10 points" */
  caption?: string;
  /** How it ended, when that is worth saying */
  note?: string | null;
  /** [label, value, marker class] rows from outcomeTally, plus the total */
  tally?: [string, number, string][];
  footer?: ReactNode;
  className?: string;
}

/**
 * A test's result as a report would show it: the ring chart with the score, the verdict as a
 * tag once the arc has drawn, the points and the pass mark, then how the questions went.
 */
export const ResultCard: FC<Props> = ({
  heading, aside, testTitle, score, passMark, verdict, caption, note, tally = [], footer, className = '',
}) => {
  const { t } = useI18n();
  const titleId = useId();
  return (
    <section className={`panel overflow-hidden ${className}`} aria-labelledby={titleId}>
      <div className="panel-head">
        <h2 id={titleId} className="panel-title">{heading}</h2>
        {aside && <span className="text-[13px] tabular-nums text-ink-3">{aside}</span>}
      </div>

      <div className="panel-body">
        {testTitle && <p className="mb-4 font-display text-[19px] font-semibold leading-snug">{testTitle}</p>}
        <div className="flex items-center gap-5">
          <ScoreRing value={score} passMark={passMark} passed={verdict ? verdict === 'passed' : null}
            label={t('gauge.label', { score })} className="w-[148px] shrink-0" />
          <div className="min-w-0 space-y-2">
            {verdict && (
              <motion.span className={`${VERDICT_TAG[verdict]} inline-flex`}
                initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 1.1 }}>
                {t(`verdict.${verdict}`)}
              </motion.span>
            )}
            {caption && <p className="text-[15px] font-medium leading-snug text-ink">{caption}</p>}
            {passMark != null && passMark > 0 && (
              <p className="flex items-center gap-2 text-[13px] tabular-nums text-ink-3">
                <span className="h-3 w-[2.5px] rounded-full bg-ink" aria-hidden="true" />
                {t('gauge.passMark', { mark: passMark })}
              </p>
            )}
          </div>
        </div>
        {note && <p className="mt-4 text-[13px] leading-snug text-ink-2">{note}</p>}
      </div>

      {tally.length > 0 && (
        // Up to four in a row; five make a row of three and a row of two, each row filled
        <dl className="flex flex-wrap gap-px border-t border-line bg-line">
          {tally.map(([label, value, marker]) => (
            <div key={label} className="flex grow flex-col-reverse justify-end gap-1.5 bg-surface px-4 py-3.5"
              style={{ flexBasis: tally.length <= 4 ? `calc(${100 / tally.length}% - 1px)` : 'calc(33.3% - 1px)' }}>
              <dt className="flex items-center gap-1.5 text-[12px] leading-tight text-ink-3">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${marker || 'border border-line-strong'}`} aria-hidden="true" />
                {label}
              </dt>
              <dd className="font-display text-[24px] font-semibold leading-none tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {footer && <div className="border-t border-line p-4">{footer}</div>}
    </section>
  );
};
