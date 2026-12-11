import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n';
import { Spinner } from '../ui';

interface Props {
  title: string;
  answered: number;
  total: number;
  /** When the test ends (Unix ms) */
  endTime?: number;
  /** When it started (Unix ms); worked out from the time limit if the API did not say */
  startTime?: number;
  timeLimitMinutes?: number;
  isFinishing: boolean;
  /** Called once, when the time runs out */
  onExpire: () => void;
  onFinishClick: () => void;
}

/** Time left in ms, re-read from the clock twice a second so a sleeping tab cannot make it drift. */
function useTimeLeft(endTime: number | undefined, onExpire: () => void) {
  const [now, setNow] = useState(() => Date.now());
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (!endTime || endTime <= 0) return;
    let expired = false;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current >= endTime && !expired) {
        expired = true;
        onExpireRef.current();
      }
    };
    tick();
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [endTime]);

  return { now, left: endTime && endTime > 0 ? Math.max(0, endTime - now) : null };
}

const twoDigits = (value: number) => String(value).padStart(2, '0');

/**
 * Bar that stays at the top of the screen during a test: what is being taken, time left, progress,
 * finish. In the page's colours. Under it, the share of the time that has passed fills from pipe
 * yellow to flame orange, with stripes flowing through it; in the last minute it turns red and
 * the clock's dot pulses.
 */
export const ExamBar: FC<Props> = ({
  title, answered, total, endTime, startTime, timeLimitMinutes, isFinishing, onExpire, onFinishClick,
}) => {
  const { t } = useI18n();
  const { now, left } = useTimeLeft(endTime, onExpire);

  const totalSeconds = left === null ? null : Math.ceil(left / 1000);
  const clock = totalSeconds === null
    ? '--:--'
    : `${twoDigits(Math.floor(totalSeconds / 60))}:${twoDigits(totalSeconds % 60)}`;
  // The last five minutes are shown in amber, the last one in red
  const urgency: 'calm' | 'soon' | 'last' = totalSeconds === null ? 'calm'
    : totalSeconds <= 60 ? 'last'
      : totalSeconds <= 300 ? 'soon' : 'calm';
  const clockColour = { calm: 'text-ink', soon: 'text-warn', last: 'text-bad' }[urgency];

  let elapsedShare = 0;
  if (endTime && endTime > 0) {
    const started = startTime && startTime > 0
      ? startTime
      : timeLimitMinutes ? endTime - timeLimitMinutes * 60_000 : 0;
    if (started && endTime > started) {
      elapsedShare = Math.max(0, Math.min(1, (now - started) / (endTime - started)));
    }
  }
  const answeredShare = total > 0 ? answered / total : 0;

  return (
    <div className="sticky top-0 z-30 border-b border-line bg-surface/95 shadow-panel backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:gap-5 sm:px-6">
        <img src="/favicon-lpg-trade.png" alt="LPG-Trade" className="hidden h-8 w-8 shrink-0 sm:block" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold sm:text-base" title={title}>{title}</div>
          {/* How much is answered, as a short bar under the title */}
          <div className="mt-1.5 hidden max-w-[240px] items-center gap-2.5 text-xs text-ink-3 md:flex">
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-sunken">
              <span className="block h-full rounded-full bg-brand transition-[width] duration-500 ease-out"
                style={{ width: `${answeredShare * 100}%` }} />
            </span>
            <span className="tabular-nums">{t('test.answered')} {answered} / {total}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5" title={t('exam.timeLeft')}>
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            {urgency === 'last' && <span className="absolute inset-0 animate-beacon rounded-full bg-bad" />}
            <span className={`relative h-2.5 w-2.5 rounded-full ${urgency === 'last' ? 'bg-bad' : urgency === 'soon' ? 'bg-warn' : 'bg-ok'}`} />
          </span>
          <span className="sr-only">{t('exam.timeLeft')}</span>
          <span role="timer" className={`text-[24px] font-semibold tracking-[-0.01em] tabular-nums ${clockColour}`}>{clock}</span>
        </div>

        <button type="button" onClick={onFinishClick} disabled={isFinishing} className="btn btn-outline">
          {isFinishing && <Spinner className="h-4 w-4" />}
          {t('test.finishTest')}
        </button>
      </div>

      {/* Share of the allotted time that has passed */}
      <div className="h-[3px] bg-sunken" aria-hidden="true">
        <div className={`flow-stripes h-full transition-[width] duration-500 ease-linear motion-reduce:transition-none ${urgency === 'last' ? 'bg-bad-fill' : 'fill-time'}`}
          style={{ width: `${elapsedShare * 100}%` }} />
      </div>
    </div>
  );
};
