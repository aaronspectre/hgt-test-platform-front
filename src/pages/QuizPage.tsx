import type { FC, ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CheckIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import {
  answerQuiz, fetchOwnQuizState, joinQuiz, refusalCode, useQuizState,
  type QuizJoined, type QuizOwnState, type QuizState,
} from '../api/quiz';
import { LETTERS } from '../components/quiz/letters';
import { QuizCountdown, QuizTimeLeft } from '../components/quiz/QuizTime';
import { QuizBranches, QuizRanking } from '../components/quiz/QuizRanking';
import { EASE_OUT, ErrorBlock, LoadingBlock, Notice, Rise } from '../components/ui';
import { useServerClock, useTicking } from '../hooks/useServerClock';
import { useWakeLock } from '../hooks/useWakeLock';

const NARROW = 'mx-auto w-full max-w-[560px] px-4 pb-12 pt-6 sm:pt-10';

/** A live quiz on a player's phone: the code, then the questions as the host shows them. */
const QuizPage: FC = () => {
  const { code } = useParams();
  return code ? <Player key={code} code={code} /> : <CodeForm />;
};

const CodeForm: FC<{ refusal?: string }> = ({ refusal }) => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  return (
    <div className={NARROW}>
      <h1 className="display-title">{t('quiz.title')}</h1>
      {refusal && <Notice tone="bad" className="mt-5">{refusal}</Notice>}
      <form className="panel mt-6 p-5" onSubmit={(event) => { event.preventDefault(); if (value.length === 6) navigate(`/quiz/${value}`); }}>
        <label htmlFor="quiz-code" className="field-label">{t('quiz.codeLabel')}</label>
        <input id="quiz-code" className="input h-16 text-center font-display text-[32px] font-semibold tabular-nums tracking-[0.2em]"
          inputMode="numeric" autoComplete="off" maxLength={6} autoFocus aria-describedby="quiz-code-hint"
          value={value} onChange={(event) => setValue(event.target.value.replace(/\D/g, '').slice(0, 6))} />
        <p id="quiz-code-hint" className="field-hint">{t('quiz.codeHint')}</p>
        <button type="submit" className="btn btn-primary btn-xl mt-5 w-full" disabled={value.length !== 6}>{t('quiz.join')}</button>
      </form>
    </div>
  );
};

const Player: FC<{ code: string }> = ({ code }) => {
  const { t } = useI18n();
  const clock = useServerClock();
  const { sync } = clock;
  const [joined, setJoined] = useState<QuizJoined | null>(null);
  const [refused, setRefused] = useState<{ code: string | null } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    const sentAt = Date.now();
    setRefused(null);
    joinQuiz(code).then((answer) => {
      if (!current) return;
      sync(answer.now, sentAt);
      setJoined(answer);
    }).catch((error: unknown) => { if (current) setRefused({ code: refusalCode(error) ?? String((error as { response?: { status?: number } }).response?.status ?? '') }); });
    return () => { current = false; };
  }, [code, attempt, sync]);

  if (refused) {
    if (refused.code === 'no_such_game') return <CodeForm refusal={t('quiz.noSuchGame')} />;
    if (refused.code === 'employees_only') return <CodeForm refusal={t('quiz.employeesOnly')} />;
    if (refused.code === '403') return <CodeForm refusal={t('quiz.readOnly')} />;
    return <div className={NARROW}><ErrorBlock onRetry={() => setAttempt((n) => n + 1)} /></div>;
  }
  if (!joined) return <LoadingBlock />;
  return <Game joined={joined} clock={clock} />;
};

const Game: FC<{ joined: QuizJoined; clock: ReturnType<typeof useServerClock> }> = ({ joined, clock }) => {
  const { t } = useI18n();
  const { game } = joined;
  const { sync, now } = clock;
  const query = useQuizState(game);
  const state = query.data;
  const number = state?.question?.number ?? 0;

  const time = useTicking(now, state?.phase === 'question');
  useWakeLock(!!state && state.phase !== 'finished');

  // ---- The answer to the question on the screen ----
  const [answer, setAnswer] = useState<{ number: number; choice: number; status: 'sending' | 'taken' | 'late' | 'failed' } | null>(null);
  const given = answer?.number === number ? answer : null;

  const choose = async (choice: number) => {
    if (given && given.status !== 'failed') return;
    setAnswer({ number, choice, status: 'sending' });
    try {
      await answerQuiz(game, number, choice);
      setAnswer({ number, choice, status: 'taken' });
    } catch (error) {
      const why = refusalCode(error);
      if (why === 'already_answered') refreshOwn(null); // an earlier try did arrive
      else setAnswer({ number, choice, status: why === 'too_late' || why === 'another_question' ? 'late' : 'failed' });
    }
  };

  // ---- This player's own result: after each question, and once on (re)opening the page ----
  // `after`: which result was on the screen when it was asked for; before one, right or wrong is not told
  const [own, setOwn] = useState<(QuizOwnState & { after: string | null }) | null>(null);
  const refreshOwn = useCallback(async (after: string | null) => {
    const sentAt = Date.now();
    try {
      const mine = await fetchOwnQuizState(game);
      sync(mine.now, sentAt);
      setOwn({ ...mine, after });
      if (mine.choice !== null) setAnswer({ number: mine.number, choice: mine.choice, status: 'taken' });
    } catch {
      // Asked again after the next question
    }
  }, [game, sync]);
  useEffect(() => { refreshOwn(null); }, [refreshOwn]);

  const shown = state?.phase === 'reveal' || state?.phase === 'finished' ? `${state.phase}-${number}` : null;
  const firstShown = useRef(true);
  useEffect(() => {
    if (!shown) { firstShown.current = false; return undefined; }
    // Everybody's phone gets here in the same second: ask over two seconds, not all at once
    const timer = window.setTimeout(() => refreshOwn(shown), firstShown.current ? 0 : Math.random() * 2000);
    firstShown.current = false;
    return () => window.clearTimeout(timer);
  }, [shown, refreshOwn]);

  if (!state) {
    return query.isError
      ? <div className={NARROW}><ErrorBlock onRetry={() => query.refetch()} /></div>
      : <LoadingBlock />;
  }

  const question = state.question;
  const opensIn = question ? Date.parse(question.opens_at) - time : 0;
  const left = question ? Date.parse(question.closes_at) - time : 0;

  let screen: ReactNode;
  let key: string;
  if (state.phase === 'lobby') {
    key = 'lobby';
    screen = (
      <div className="panel px-6 py-10 text-center">
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ok-soft text-ok">
          <CheckIcon className="h-9 w-9" aria-hidden="true" />
        </motion.span>
        <p className="mt-5 font-display text-[28px] font-semibold leading-tight">{t('quiz.youAreIn')}</p>
        <p className="mt-2 font-medium">{joined.name}</p>
        <p className="mt-4 text-ink-2">{t('quiz.waitForStart')}</p>
      </div>
    );
  } else if (state.phase === 'question' && question && opensIn > 0) {
    key = `ready-${number}`;
    screen = (
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <p className="mb-4 text-ink-2">{t('quiz.questionOf', { number, total: state.questions })}</p>
        <QuizCountdown milliseconds={opensIn} />
      </div>
    );
  } else if (state.phase === 'question' && question) {
    key = `question-${number}`;
    const open = left > 0;
    const locked = !open || (!!given && given.status !== 'failed');
    screen = (
      <div>
        <p className="mb-2 text-sm text-ink-2">{t('quiz.questionOf', { number, total: state.questions })}</p>
        <QuizTimeLeft milliseconds={left} total={question.seconds} />
        <h1 className="mt-5 text-[22px] font-semibold leading-snug">{question.text}</h1>
        <div className="mt-5 space-y-3" role="group" aria-label={question.text}>
          {question.options.map((option, index) => {
            const chosen = given?.choice === index && given.status !== 'failed';
            return (
              <button key={index} type="button" disabled={locked} aria-pressed={chosen} onClick={() => choose(index)}
                className={`flex min-h-[68px] w-full items-center gap-4 rounded-[14px] border-2 px-4 py-3 text-left transition-[border-color,background-color,opacity,transform] duration-150 enabled:active:scale-[0.98] ${chosen
                  ? 'border-flame bg-brand-soft'
                  : locked ? 'border-line bg-surface opacity-50' : 'border-line bg-surface [@media(hover:hover)]:hover:border-flame/60'}`}>
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-xl font-semibold ${chosen ? 'bg-flame text-flame-ink' : 'bg-sunken text-ink'}`}>{LETTERS[index]}</span>
                <span className="text-[17px] font-medium leading-snug">{option}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-5 min-h-[24px] text-center font-medium" role="status">
          {given?.status === 'late' ? <span className="text-bad">{t('quiz.tooLate')}</span>
            : given?.status === 'failed' && open ? <span className="text-bad">{t('quiz.sendAgain')}</span>
            : given?.status === 'taken' ? <span className="text-ink-2">{t('quiz.answerTaken')}</span>
            : !open ? <span className="text-ink-2">{t('quiz.timeIsUp')}</span> : null}
        </p>
      </div>
    );
  } else if (state.phase === 'reveal' && question && state.result) {
    key = `result-${number}`;
    screen = <Result state={state} own={own?.after === shown ? own : null} />;
  } else {
    key = 'finished';
    screen = <Finished state={state} own={own} />;
  }

  return (
    <div className={NARROW}>
      {/* A failed request says nothing while the next one works; only a lasting break is worth a word */}
      {query.failureCount > 0 && query.isError && <Notice tone="warn" className="mb-4">{t('quiz.noConnection')}</Notice>}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={key} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}>
          {screen}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/** After a question: right or wrong, the points, the place. */
const Result: FC<{ state: QuizState; own: QuizOwnState | null }> = ({ state, own }) => {
  const { t } = useI18n();
  const right = state.result!.correct;
  return (
    <div className="space-y-5">
      <section className={`panel px-6 py-8 text-center ${own?.is_correct ? 'border-ok/40 bg-ok-soft' : ''}`} aria-live="polite">
        {!own ? <div className="skeleton mx-auto h-[132px] w-40" /> : (
          <>
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${own.is_correct ? 'bg-ok text-surface' : 'bg-sunken text-ink-3'}`}>
              {own.is_correct ? <CheckIcon className="h-10 w-10" aria-hidden="true" /> : <XMarkIcon className="h-10 w-10" aria-hidden="true" />}
            </motion.span>
            <p className="mt-4 font-display text-[28px] font-semibold leading-tight">
              {own.choice === null ? t('quiz.noAnswer') : own.is_correct ? t('quiz.right') : t('quiz.wrong')}
            </p>
            {own.is_correct && <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-ok">+{own.points_earned}</p>}
          </>
        )}
      </section>
      <p className="text-center">
        <span className="text-ink-3">{t('quiz.rightAnswer')}: </span>
        <span className="font-semibold">{LETTERS[right]}. {state.question!.options[right]}</span>
      </p>
      <Totals own={own} />
    </div>
  );
};

const Totals: FC<{ own: QuizOwnState | null }> = ({ own }) => {
  const { t } = useI18n();
  return (
    <section className="panel grid grid-cols-2 divide-x divide-line">
      <div className="px-5 py-4 text-center">
        <p className="small-label">{t('quiz.yourPlace')}</p>
        <p className="mt-1 font-display text-[34px] font-semibold leading-none tabular-nums">{own?.place ?? '—'}</p>
        <p className="mt-1.5 text-[13px] text-ink-3">{own ? t('quiz.placeOf', { players: own.players }) : ' '}</p>
      </div>
      <div className="px-5 py-4 text-center">
        <p className="small-label">{t('quiz.points')}</p>
        <p className="mt-1 font-display text-[34px] font-semibold leading-none tabular-nums">{own?.points ?? '—'}</p>
        <p className="mt-1.5 text-[13px] text-ink-3">{own ? `${t('quiz.rightAnswers')}: ${own.correct}` : ' '}</p>
      </div>
    </section>
  );
};

const Finished: FC<{ state: QuizState; own: QuizOwnState | null }> = ({ state, own }) => {
  const { t } = useI18n();
  return (
    <div className="space-y-5">
      <div className="text-center">
        <p className="text-ink-2">{state.title}</p>
        <h1 className="display-title mt-1">{t('quiz.over')}</h1>
      </div>
      <Totals own={own} />
      <Rise delay={0.15}>
        <section className="panel">
          <div className="panel-head"><h2 className="panel-title">{t('quiz.winners')}</h2></div>
          <div className="panel-body"><QuizRanking players={state.top} /></div>
        </section>
      </Rise>
      {state.branches.length > 0 && (
        <Rise delay={0.25}>
          <section className="panel">
            <div className="panel-head"><h2 className="panel-title">{t('quiz.branches')}</h2></div>
            <div className="panel-body"><QuizBranches branches={state.branches} /></div>
          </section>
        </Rise>
      )}
      <Link to="/" className="btn btn-outline w-full">{t('polls.home')}</Link>
    </div>
  );
};

export default QuizPage;
