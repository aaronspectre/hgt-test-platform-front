import type { FC } from 'react';
import { motion } from 'motion/react';
import { useI18n } from '../../i18n';

/** The countdown before a question opens: "get ready" until the last three seconds, then 3, 2, 1. */
export const QuizCountdown: FC<{ milliseconds: number; large?: boolean }> = ({ milliseconds, large = false }) => {
  const { t } = useI18n();
  const seconds = Math.ceil(milliseconds / 1000);
  if (seconds > 3) {
    return <p className={`font-display font-semibold ${large ? 'text-[clamp(36px,6vw,110px)]' : 'text-[34px]'}`}>{t('quiz.getReady')}</p>;
  }
  return (
    <motion.p key={seconds} initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.25 }}
      className={`font-display font-semibold tabular-nums text-brand ${large ? 'text-[clamp(120px,24vw,420px)] leading-none' : 'text-[140px] leading-none'}`}>
      {Math.max(1, seconds)}
    </motion.p>
  );
};

/** The time left to answer: the number, and a bar that empties (red in the last five seconds). */
export const QuizTimeLeft: FC<{ milliseconds: number; total: number; large?: boolean }> = ({ milliseconds, total, large = false }) => {
  const { t } = useI18n();
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const last = seconds <= 5;
  return (
    <div className="flex items-center gap-4">
      <div className={`flex-1 overflow-hidden rounded-full bg-line ${large ? 'h-[1.4vh] min-h-[10px]' : 'h-2.5'}`} aria-hidden="true">
        <div className={`h-full rounded-full transition-[width] duration-100 ease-linear ${last ? 'bg-bad-fill' : 'bg-flame'}`}
          style={{ width: `${Math.max(0, Math.min(100, milliseconds / (total * 10)))}%` }} />
      </div>
      <span role="timer" aria-label={t('quiz.secondsLeft')}
        className={`text-right font-display font-semibold leading-none tabular-nums ${last ? 'text-bad' : ''} ${large ? 'w-[2.4ch] text-[clamp(36px,4.4vw,84px)]' : 'w-[2.2ch] text-[30px]'}`}>
        {seconds}
      </span>
    </div>
  );
};
