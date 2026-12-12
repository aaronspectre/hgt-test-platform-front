import type { FC } from 'react';
import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AxiosError } from 'axios';
import { LockClosedIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../i18n';
import { useAnswerPoll, usePoll, type PollAnswer, type PollQuestion } from '../api/polls';
import { EmptyBlock, ErrorBlock, LoadingBlock, Meta, Notice, Page } from '../components/ui';
import { formatDateTime } from '../utils/format';

type Draft = { choices: number[]; number: number | null; text: string };

const EMPTY: Draft = { choices: [], number: null, text: '' };
const SCALE = [1, 2, 3, 4, 5];
const TEXT_MAX_LENGTH = 2000;

const isAnswered = (question: PollQuestion, draft: Draft) => {
  if (question.kind === 'scale') return draft.number !== null;
  if (question.kind === 'text') return draft.text.trim() !== '';
  return draft.choices.length > 0;
};

/** An anonymous survey: what is kept, the questions on one page, Send. Nothing is sent before that. */
const PollPage: FC = () => {
  const { id } = useParams();
  const { t } = useI18n();
  const poll = usePoll(id);
  const answer = useAnswerPoll(id);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  // After a try to send, the questions left out are marked
  const [checked, setChecked] = useState(false);
  const questionRefs = useRef<Record<number, HTMLElement | null>>({});

  const home = <Link to="/" className="btn btn-primary">{t('polls.home')}</Link>;
  const statusOf = (error: unknown) => (error instanceof AxiosError ? error.response?.status : undefined);

  if (poll.isLoading) return <LoadingBlock />;
  if (!poll.data) {
    return (
      <Page hero title={t('polls.invite')}>
        <div className="panel">
          {statusOf(poll.error) === 404
            ? <EmptyBlock title={t('polls.goneTitle')} action={home} />
            : <ErrorBlock onRetry={() => poll.refetch()} />}
        </div>
      </Page>
    );
  }

  const { title, intro, closes_at, questions, split_by_branch, answered } = poll.data;
  const alreadyAnswered = answered || statusOf(answer.error) === 409;
  const closed = statusOf(answer.error) === 404;
  if (answer.isSuccess || alreadyAnswered || closed) {
    const key = answer.isSuccess ? 'polls.thanksTitle' : closed ? 'polls.goneTitle' : 'polls.alreadyTitle';
    return (
      <Page hero title={title}>
        <div className="panel"><EmptyBlock title={t(key)} action={home} /></div>
      </Page>
    );
  }

  const draftOf = (question: PollQuestion) => drafts[question.id] ?? EMPTY;
  const change = (question: PollQuestion, values: Partial<Draft>) =>
    setDrafts((all) => ({ ...all, [question.id]: { ...(all[question.id] ?? EMPTY), ...values } }));
  const missing = questions.filter((question) => question.is_required && !isAnswered(question, draftOf(question)));

  const send = () => {
    setChecked(true);
    if (missing.length > 0) {
      questionRefs.current[missing[0].id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const answers: PollAnswer[] = questions
      .filter((question) => isAnswered(question, draftOf(question)))
      .map((question) => {
        const draft = draftOf(question);
        if (question.kind === 'scale') return { question: question.id, number: draft.number! };
        if (question.kind === 'text') return { question: question.id, text: draft.text.trim() };
        return { question: question.id, choices: draft.choices };
      });
    answer.mutate(answers);
  };

  return (
    <Page hero
      eyebrow={<Meta parts={[t('polls.invite'), t('polls.until', { date: formatDateTime(closes_at) })]} />}
      title={title}
      subtitle={intro ? <span className="whitespace-pre-line">{intro}</span> : undefined}
    >
      <form className="max-w-[820px] space-y-5" noValidate onSubmit={(event) => { event.preventDefault(); send(); }}>
        <section className="panel flex gap-4 px-5 py-5 md:px-7" aria-labelledby="privacy-title">
          <LockClosedIcon className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
          <div>
            <h2 id="privacy-title" className="font-semibold">{t('polls.privacyTitle')}</h2>
            <ul className="mt-1.5 space-y-1 text-sm text-ink-2">
              <li>{t('polls.privacyCounts')}</li>
              {split_by_branch && <li>{t('polls.privacyBranch')}</li>}
              <li>{t('polls.privacyFinal')}</li>
            </ul>
          </div>
        </section>

        {questions.map((question, index) => (
          <Question key={question.id} question={question} number={index + 1} draft={draftOf(question)}
            missing={checked && missing.includes(question)}
            onChange={(values) => change(question, values)}
            ref={(element) => { questionRefs.current[question.id] = element; }} />
        ))}

        {answer.isError && <Notice tone="bad">{t('polls.sendFailed')}</Notice>}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="submit" className="btn btn-primary btn-xl" disabled={answer.isPending}>
            {answer.isPending ? t('polls.sending') : t('polls.send')}
          </button>
          {checked && missing.length > 0 && (
            <span className="text-sm font-medium text-bad" role="alert">{t('polls.missing', { n: missing.length })}</span>
          )}
        </div>
      </form>
    </Page>
  );
};

interface QuestionProps {
  question: PollQuestion;
  number: number;
  draft: Draft;
  missing: boolean;
  onChange: (values: Partial<Draft>) => void;
  ref: (element: HTMLElement | null) => void;
}

const Question: FC<QuestionProps> = ({ question, number, draft, missing, onChange, ref }) => {
  const { t } = useI18n();
  const titleId = `question-${question.id}`;
  const hintId = `${titleId}-hint`;
  const name = `poll-question-${question.id}`;
  const hints = [
    question.kind === 'multiple' && t('polls.several'),
    !question.is_required && t('polls.optional'),
  ].filter(Boolean).join(', ');

  const toggle = (option: number) => {
    if (question.kind === 'single') return onChange({ choices: [option] });
    const chosen = draft.choices.includes(option);
    onChange({ choices: chosen ? draft.choices.filter((one) => one !== option) : [...draft.choices, option] });
  };

  return (
    <section ref={ref} className={`panel px-5 py-6 md:px-7 ${missing ? 'border-bad' : ''}`} aria-labelledby={titleId}>
      <div className="flex items-baseline gap-4">
        <span className="font-display text-[28px] font-semibold leading-none tabular-nums text-brand" aria-hidden="true">{number}</span>
        <div className="min-w-0">
          <h2 id={titleId} className="text-[18px] font-semibold leading-snug">{question.text}</h2>
          {hints && <p id={hintId} className="mt-1 text-[13px] text-ink-3">{hints}</p>}
        </div>
      </div>

      <div className="mt-5">
        {(question.kind === 'single' || question.kind === 'multiple') && (
          <div className="space-y-2" role={question.kind === 'single' ? 'radiogroup' : 'group'} aria-labelledby={titleId}>
            {question.options.map((option, index) => {
              const chosen = draft.choices.includes(index);
              return (
                <label key={index}
                  className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-control border px-4 py-2.5 transition-colors ${chosen
                    ? 'border-flame bg-brand-soft'
                    : 'border-line hover:border-flame/50 hover:bg-sunken/50'}`}>
                  <input type={question.kind === 'single' ? 'radio' : 'checkbox'} name={name} className="h-5 w-5 shrink-0"
                    checked={chosen} onChange={() => toggle(index)} />
                  <span className="leading-snug">{option}</span>
                </label>
              );
            })}
          </div>
        )}

        {question.kind === 'scale' && (
          <div className="max-w-[420px]">
            <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-labelledby={titleId}>
              {SCALE.map((mark) => {
                const chosen = draft.number === mark;
                return (
                  <label key={mark}
                    className={`flex h-14 cursor-pointer items-center justify-center rounded-control border font-display text-[22px] font-semibold tabular-nums transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${chosen
                      ? 'border-flame bg-flame text-flame-ink'
                      : 'border-line hover:border-flame/50 hover:bg-sunken/50'}`}>
                    <input type="radio" name={name} className="sr-only" checked={chosen} onChange={() => onChange({ number: mark })} />
                    {mark}
                  </label>
                );
              })}
            </div>
            <div className="mt-1.5 flex justify-between text-[13px] text-ink-3" aria-hidden="true">
              <span>{t('polls.scaleLow')}</span>
              <span>{t('polls.scaleHigh')}</span>
            </div>
          </div>
        )}

        {question.kind === 'text' && (
          <>
            <textarea className="input min-h-[110px]" rows={4} maxLength={TEXT_MAX_LENGTH} aria-labelledby={titleId}
              value={draft.text} onChange={(event) => onChange({ text: event.target.value })} />
            <p className="field-hint">{t('polls.textHint')}</p>
          </>
        )}
      </div>

      {missing && <p className="field-error mt-3">{t('polls.answerThis')}</p>}
    </section>
  );
};

export default PollPage;
