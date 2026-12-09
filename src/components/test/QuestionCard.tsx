import type { FC, ReactNode } from 'react';
import { useI18n } from "../../i18n";

type Option = { key: string; label: string; };

type Props = {
  index: number;
  total: number;
  title: string;
  options: Option[];
  selectedKeys: string[];
  multiple?: boolean;
  isOpen?: boolean;
  textAnswer?: string;
  onToggle: (key: string) => void;
  onTextChange?: (value: string) => void;
  media?: ReactNode;
  /** Previous / next buttons */
  footer?: ReactNode;
};

const QuestionCard: FC<Props> = ({
  index,
  total,
  title,
  options,
  selectedKeys,
  multiple = false,
  isOpen = false,
  textAnswer = '',
  onToggle,
  onTextChange,
  media,
  footer,
}) => {
  const { t } = useI18n();

  return (
    <section className="panel" aria-labelledby="question-title">
      <div className="px-5 pt-5 md:px-8 md:pt-7">
        <div className="caps tabular-nums">{t('test.questionOf', { current: index, total })}</div>
        <h2 id="question-title" className="mt-2 text-xl font-semibold leading-snug md:text-[22px]">{title}</h2>
        {multiple && !isOpen && <p className="mt-2 text-sm text-ink-3">{t('question.multipleHint')}</p>}
      </div>

      <div className={`px-5 py-5 md:px-8 md:py-7 ${media ? 'grid gap-6 lg:grid-cols-2 lg:items-start' : ''}`}>
        {media}

        {isOpen ? (
          <textarea
            value={textAnswer}
            onChange={(e) => onTextChange?.(e.target.value)}
            placeholder={t('question.typeAnswer')}
            aria-labelledby="question-title"
            className="input"
          />
        ) : (
          <div className="space-y-2.5" role={multiple ? 'group' : 'radiogroup'} aria-labelledby="question-title">
            {options.map((opt) => {
              const checked = selectedKeys.includes(opt.key);
              return (
                <label
                  key={opt.key}
                  className={`flex cursor-pointer items-stretch overflow-hidden rounded border transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${checked
                    ? 'border-brand bg-brand-soft/60'
                    : 'border-line-strong bg-surface hover:border-brand'}`}
                >
                  <span aria-hidden="true"
                    className={`flex w-11 shrink-0 items-center justify-center border-r font-mono text-[15px] font-medium ${checked
                      ? 'border-brand bg-brand text-brand-ink'
                      : 'border-line-strong bg-sunken text-ink-2'}`}>
                    {opt.key}
                  </span>
                  <span className="flex-1 px-4 py-3 text-[15px] leading-snug">{opt.label}</span>
                  <span className="flex items-center pr-4">
                    <input
                      type={multiple ? 'checkbox' : 'radio'}
                      name={`q-${index}`}
                      className="h-[18px] w-[18px] focus:ring-0 focus:ring-offset-0"
                      checked={checked}
                      onChange={() => onToggle(opt.key)}
                    />
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {footer && (
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5 md:px-8">
          {footer}
        </div>
      )}
    </section>
  );
};

export type { Option };
export default QuestionCard
