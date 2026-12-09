import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { ClockIcon } from '@heroicons/react/24/outline';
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

/** Bar that stays at the top of the screen during a test: what is being taken, time left, progress, finish. */
export const ExamBar: FC<Props> = ({
  title, answered, total, endTime, startTime, timeLimitMinutes, isFinishing, onExpire, onFinishClick,
}) => {
  const { t } = useI18n();
  const { now, left } = useTimeLeft(endTime, onExpire);

  const totalSeconds = left === null ? null : Math.ceil(left / 1000);
  const clock = totalSeconds === null
    ? '--:--'
    : `${twoDigits(Math.floor(totalSeconds / 60))}:${twoDigits(totalSeconds % 60)}`;
  // The last five minutes are shown in the warning colour, the last one in red
  const clockTone = totalSeconds === null ? 'text-ink'
    : totalSeconds <= 60 ? 'text-bad'
      : totalSeconds <= 300 ? 'text-warn' : 'text-ink';

  let elapsedShare = 0;
  if (endTime && endTime > 0) {
    const started = startTime && startTime > 0
      ? startTime
      : timeLimitMinutes ? endTime - timeLimitMinutes * 60_000 : 0;
    if (started && endTime > started) {
      elapsedShare = Math.max(0, Math.min(1, (now - started) / (endTime - started)));
    }
  }

  return (
    <div className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="flex h-16 items-center gap-3 px-4 sm:gap-5 sm:px-6">
        <img src="/favicon-lpg-trade.png" alt="LPG-Trade" className="hidden h-8 w-8 shrink-0 sm:block" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold sm:text-base" title={title}>{title}</div>
        </div>

        <div className="hidden items-baseline gap-1.5 text-sm text-ink-2 md:flex">
          {t('test.answered')}
          <span className="tabular-nums font-medium text-ink">{answered} / {total}</span>
        </div>

        <div className="flex items-center gap-1.5" title={t('exam.timeLeft')}>
          <ClockIcon className={`h-5 w-5 ${clockTone === 'text-ink' ? 'text-ink-3' : clockTone}`} aria-hidden="true" />
          <span className="sr-only">{t('exam.timeLeft')}</span>
          <span role="timer" className={`tabular-nums text-xl font-semibold ${clockTone}`}>{clock}</span>
        </div>

        <button type="button" onClick={onFinishClick} disabled={isFinishing} className="btn btn-outline">
          {isFinishing && <Spinner className="h-4 w-4" />}
          {t('test.finishTest')}
        </button>
      </div>

      {/* Share of the allotted time that has passed */}
      <div className="h-1 bg-sunken" aria-hidden="true">
        <div className={`h-full transition-[width] duration-500 ease-linear motion-reduce:transition-none ${clockTone === 'text-bad' ? 'bg-bad-fill' : 'fill-orange-flame'}`}
          style={{ width: `${elapsedShare * 100}%` }} />
      </div>
    </div>
  );
};
