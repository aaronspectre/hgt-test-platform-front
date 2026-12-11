import type { FC } from 'react';
import { motion } from 'motion/react';
import { useI18n } from '../../i18n';

type Props = {
  total: number;
  currentIndex: number;
  answered: boolean[];
  onSelect: (index: number) => void;
  disabled?: boolean;
};

/**
 * Numbered map of the test: jump to any question and see which ones still have no answer. A cell
 * that gets its answer fills with flame orange and gives a small bounce.
 */
const QuestionNavigator: FC<Props> = ({ total, currentIndex, answered, onSelect, disabled = false }) => {
  const { t } = useI18n();

  return (
    <div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(38px,1fr))] gap-2">
        {Array.from({ length: total }).map((_, i) => {
          const isCurrent = i === currentIndex;
          const isAnswered = answered[i];
          const state = isCurrent ? t('test.current') : isAnswered ? t('test.answered') : t('test.notAnswered');
          return (
            <motion.button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(i)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`${t('question.number')} ${i + 1}: ${state}`}
              initial={false}
              animate={isAnswered ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className={`h-10 rounded-control border font-display tabular-nums text-sm font-bold transition-colors disabled:cursor-not-allowed ${isAnswered
                ? 'border-transparent bg-flame text-flame-ink'
                : 'border-line-strong/70 bg-surface text-ink-2 hover:border-flame hover:text-ink'} ${isCurrent
                ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''}`}
            >
              {i + 1}
            </motion.button>
          );
        })}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-2">
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[4px] bg-flame" aria-hidden="true" />{t('test.answered')}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[4px] border border-line-strong" aria-hidden="true" />{t('test.notAnswered')}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[4px] border border-line-strong ring-2 ring-ink ring-offset-1 ring-offset-surface" aria-hidden="true" />{t('test.current')}
        </li>
      </ul>
    </div>
  );
};

export default QuestionNavigator
