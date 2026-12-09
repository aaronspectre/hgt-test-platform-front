import type { FC } from 'react';
import { useI18n } from '../../i18n';

type Props = {
  total: number;
  currentIndex: number;
  answered: boolean[];
  onSelect: (index: number) => void;
  disabled?: boolean;
};

/** Numbered map of the test: jump to any question and see which ones still have no answer. */
const QuestionNavigator: FC<Props> = ({ total, currentIndex, answered, onSelect, disabled = false }) => {
  const { t } = useI18n();

  return (
    <div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(36px,1fr))] gap-1.5">
        {Array.from({ length: total }).map((_, i) => {
          const isCurrent = i === currentIndex;
          const isAnswered = answered[i];
          const state = isCurrent ? t('test.current') : isAnswered ? t('test.answered') : t('test.notAnswered');
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(i)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`${t('question.number')} ${i + 1}: ${state}`}
              className={`h-9 rounded-sm border font-mono text-sm font-medium tabular-nums transition-colors disabled:cursor-not-allowed ${isAnswered
                ? 'border-ink bg-ink text-surface'
                : 'border-line-strong bg-surface text-ink hover:border-brand'} ${isCurrent
                ? 'outline outline-2 outline-offset-2 outline-flame' : ''}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-ink-2">
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[1px] bg-ink" aria-hidden="true" />{t('test.answered')}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[1px] border border-line-strong" aria-hidden="true" />{t('test.notAnswered')}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[1px] border border-line-strong outline outline-2 outline-offset-1 outline-flame" aria-hidden="true" />{t('test.current')}
        </li>
      </ul>
    </div>
  );
};

export default QuestionNavigator
