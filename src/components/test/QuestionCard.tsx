import type { FC, ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckIcon } from '@heroicons/react/20/solid';
import { EASE_OUT } from '../ui';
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

const twoDigits = (value: number) => String(value).padStart(2, '0');

/** Moving to a later question slides the new one in from the right; going back, from the left */
const slide = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 36 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.32, ease: EASE_OUT } },
  exit: (direction: number) => ({ opacity: 0, x: direction * -36, transition: { duration: 0.16, ease: 'easeIn' as const } }),
};

/**
 * One question of a test: its number large in the display face, the question, then the choices.
 * A new question slides in from the side the person is moving to; a chosen answer's letter turns
 * into a tick with a small spring.
 */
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
  // Which way the person moved: compared with the question shown before this one
  const previous = useRef(index);
  const direction = index >= previous.current ? 1 : -1;
  useEffect(() => {
    previous.current = index;
  }, [index]);

  return (
    <section className="panel overflow-hidden" aria-labelledby="question-title">
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div key={index} custom={direction} variants={slide} initial="enter" animate="center" exit="exit">
          <div className="px-5 pt-6 md:px-9 md:pt-8">
            <div className="flex items-baseline gap-2.5" aria-label={t('test.questionOf', { current: index, total })}>
              <span className="font-display text-[44px] font-bold leading-none tabular-nums text-flame md:text-[52px]" aria-hidden="true">{twoDigits(index)}</span>
              <span className="font-display text-lg font-semibold tabular-nums text-ink-3" aria-hidden="true">/ {twoDigits(total)}</span>
              {multiple && !isOpen && (
                <span className="ml-auto self-center rounded-full bg-sunken px-3 py-1 text-[13px] font-medium text-ink-2">{t('question.multipleHint')}</span>
              )}
            </div>
            <h2 id="question-title" className="mt-4 max-w-[62ch] text-[20px] font-semibold leading-snug tracking-[-0.01em] md:text-[23px]">{title}</h2>
          </div>

          <div className={`px-5 py-6 md:px-9 md:py-8 ${media ? 'grid gap-6 lg:grid-cols-2 lg:items-start' : ''}`}>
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
              <div className="space-y-3" role={multiple ? 'group' : 'radiogroup'} aria-labelledby="question-title">
                {options.map((opt) => {
                  const checked = selectedKeys.includes(opt.key);
                  return (
                    <label
                      key={opt.key}
                      className={`group flex min-h-[60px] cursor-pointer items-center gap-4 rounded-[14px] border-2 px-4 py-3 transition-[border-color,background-color,transform] duration-200 active:scale-[0.99] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${checked
                        ? 'border-flame bg-brand-soft'
                        : 'border-line bg-surface hover:border-flame/50 hover:bg-sunken/50'}`}
                    >
                      <input
                        type={multiple ? 'checkbox' : 'radio'}
                        name={`q-${index}`}
                        className="sr-only"
                        checked={checked}
                        onChange={() => onToggle(opt.key)}
                      />
                      {/* The letter doubles as the mark: a tick when chosen, square for several answers */}
                      <span aria-hidden="true"
                        className={`relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden font-display text-[15px] font-bold transition-colors duration-200 ${multiple ? 'rounded-[9px]' : 'rounded-full'} ${checked
                          ? 'bg-flame text-flame-ink shadow-[0_4px_14px_-4px_rgb(249_115_22/0.8)]'
                          : 'border-2 border-line-strong/60 bg-surface text-ink-2 group-hover:border-flame/60'}`}>
                        <AnimatePresence mode="popLayout" initial={false}>
                          {checked ? (
                            <motion.span key="tick" initial={{ scale: 0.2, rotate: -45, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }}
                              exit={{ scale: 0.2, opacity: 0 }} transition={{ type: 'spring', stiffness: 700, damping: 24 }}>
                              <CheckIcon className="h-5 w-5" />
                            </motion.span>
                          ) : (
                            <motion.span key="letter" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}
                              transition={{ duration: 0.15 }}>
                              {opt.key}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                      <span className={`flex-1 text-[16px] leading-snug ${checked ? 'font-medium text-ink' : 'text-ink'}`}>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {footer && (
        <div className="flex items-center justify-between gap-3 border-t border-line bg-sunken/40 px-5 py-4 md:px-9">
          {footer}
        </div>
      )}
    </section>
  );
};

export type { Option };
export default QuestionCard
