import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownTrayIcon, ArrowsPointingOutIcon, CheckIcon, UserGroupIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { fetchQuizResultsFile, useHostMove, useHostQuizState, type HostMove, type QuizHostState } from '../api/quiz';
import { LETTERS } from '../components/quiz/letters';
import { QuizCountdown, QuizTimeLeft } from '../components/quiz/QuizTime';
import { QuizBranches, QuizRanking } from '../components/quiz/QuizRanking';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LanguageSelect } from '../components/LanguageSelect';
import { EASE_OUT, ErrorBlock, LoadingBlock, Logo, MotionRoot, Notice, ThemeToggle } from '../components/ui';
import { useServerClock, useTicking } from '../hooks/useServerClock';
import { useWakeLock } from '../hooks/useWakeLock';
import { saveBlob } from '../utils/saveBlob';

/**
 * A live quiz on the projector, with the host's buttons in the bar at the bottom. Sizes follow the
 * screen (clamp, vw): it is read from the back of a hall. Space, Enter and the keys of a
 * presentation remote (Page Down, right arrow) press the main button.
 */
const QuizHostPage: FC = () => {
  const { id } = useParams();
  const { t } = useI18n();
  const query = useHostQuizState(id);
  const move = useHostMove(id);
  const clock = useServerClock();
  const { sync } = clock;
  const state = query.data;
  const [isEnding, setIsEnding] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);

  // Every answer brings the server's time; when it was sent is not known here, so the trip is
  // taken as nothing. The projector may be a moment late against the phones, never early.
  const stamp = state?.now;
  useEffect(() => { if (stamp) sync(stamp, Date.now()); }, [stamp, sync]);

  const running = state?.phase === 'question';
  const time = useTicking(clock.now, running);
  useWakeLock(!!state && state.phase !== 'finished');

  const question = state?.question ?? null;
  const opensIn = question ? Date.parse(question.opens_at) - time : 0;
  const left = question ? Date.parse(question.closes_at) - time : 0;
  const isLast = !!state && state.number >= state.questions;

  // ---- The one thing the host can do now ----
  let main: { move: HostMove; label: string } | null = null;
  if (state?.phase === 'lobby') main = { move: 'next', label: t('quiz.host.start') };
  else if (running && opensIn <= 0 && left > 0) main = { move: 'close', label: t('quiz.host.showAnswer') };
  else if (state?.phase === 'reveal') main = { move: 'next', label: t(isLast ? 'quiz.host.toResults' : 'quiz.host.next') };

  const press = () => {
    if (!main || !state || move.isPending || isEnding) return;
    move.mutate({ move: main.move, number: state.number });
  };
  const pressRef = useRef(press);
  useEffect(() => { pressRef.current = press; });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || !['PageDown', 'ArrowRight', 'Enter', ' '].includes(event.key)) return;
      // Enter and Space on a button press that button
      if ((event.key === 'Enter' || event.key === ' ') && (event.target as HTMLElement).closest('button, a, [role="dialog"]')) return;
      event.preventDefault();
      pressRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!state) {
    return query.isError ? <ErrorBlock onRetry={() => query.refetch()} /> : <LoadingBlock />;
  }

  const download = async () => {
    setDownloadFailed(false);
    try {
      saveBlob(await fetchQuizResultsFile(state.id), `${state.title}.xlsx`);
    } catch {
      setDownloadFailed(true);
    }
  };

  return (
    <MotionRoot>
      <div className="flex min-h-screen flex-col bg-bg">
        <header className="flex items-center justify-between gap-4 border-b border-line bg-surface px-[2.5vw] py-3">
          <div className="flex min-w-0 items-center gap-5">
            <Logo className="h-9 w-auto shrink-0" />
            <span className="truncate font-display text-[clamp(17px,1.5vw,26px)] font-semibold">{state.title}</span>
          </div>
          {/* Latecomers can still join */}
          {state.phase !== 'lobby' && state.phase !== 'finished' && (
            <span className="whitespace-nowrap font-display text-[clamp(17px,1.5vw,26px)] font-semibold tabular-nums">
              <span className="mr-2 font-sans text-sm font-normal text-ink-3">{t('quiz.host.code')}</span>{state.code}
            </span>
          )}
        </header>

        <main className="flex flex-1 flex-col px-[2.5vw] py-[3vh]">
          {query.isError && <Notice tone="warn" className="mb-4">{t('quiz.noConnection')}</Notice>}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${state.phase === 'question' && opensIn > 0 ? 'ready' : state.phase === 'reveal' ? 'question' : state.phase}-${state.number}`}
              className="flex flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {state.phase === 'lobby' && <Lobby state={state} />}
              {running && question && opensIn > 0 && (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <p className="mb-6 text-[clamp(18px,2vw,36px)] text-ink-2">{t('quiz.questionOf', { number: state.number, total: state.questions })}</p>
                  <QuizCountdown milliseconds={opensIn} large />
                </div>
              )}
              {question && (state.phase === 'reveal' || (running && opensIn <= 0)) && <Question state={state} left={left} />}
              {state.phase === 'finished' && <Winners state={state} />}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line bg-surface px-[2.5vw] py-3">
          <LanguageSelect />
          <ThemeToggle />
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => document.documentElement.requestFullscreen?.().catch(() => undefined)}>
            <ArrowsPointingOutIcon className="h-4 w-4" aria-hidden="true" />{t('quiz.host.fullscreen')}
          </button>
          <span className="inline-flex items-center gap-2 text-sm tabular-nums text-ink-2">
            <UserGroupIcon className="h-4 w-4" aria-hidden="true" />{t('quiz.host.players', { n: state.players })}
          </span>
          <div className="ml-auto flex flex-wrap items-center gap-3">
            {move.isError && <span className="text-sm font-medium text-bad" role="alert">{t('quiz.host.moveFailed')}</span>}
            {downloadFailed && <span className="text-sm font-medium text-bad" role="alert">{t('polls.mod.downloadFailed')}</span>}
            {state.phase === 'finished' ? (
              <>
                <Link to="/admin/quiz" className="btn btn-outline">{t('quiz.host.backToList')}</Link>
                <button type="button" className="btn btn-brand" onClick={download}>
                  <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />{t('polls.mod.download')}
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => setIsEnding(true)}>{t('quiz.host.end')}</button>
            )}
            {main && (
              <button type="button" className="btn btn-primary btn-lg min-w-[220px]" disabled={move.isPending} onClick={press}>{main.label}</button>
            )}
          </div>
        </footer>
      </div>

      <ConfirmationModal isOpen={isEnding} tone="danger" title={t('quiz.host.endTitle')} message={t('quiz.host.endText')}
        confirmText={t('quiz.host.end')} cancelText={t('cancel')} isLoading={move.isPending}
        onClose={() => setIsEnding(false)}
        onConfirm={() => move.mutate({ move: 'finish', number: state.number }, { onSettled: () => setIsEnding(false) })} />
    </MotionRoot>
  );
};

/** The QR code, the code for those who type it, and who has joined so far. */
const Lobby: FC<{ state: QuizHostState }> = ({ state }) => {
  const { t } = useI18n();
  const address = state.join_url.replace(/^https?:\/\//, '').replace(/\/\d+$/, '');
  return (
    <div className="grid flex-1 items-center gap-[4vw] lg:grid-cols-[auto_minmax(0,1fr)]">
      <div className="mx-auto text-center">
        {/* Black on white in both themes: a phone has to read it */}
        {state.qr && (
          <svg viewBox={`-3 -3 ${state.qr.size + 6} ${state.qr.size + 6}`} shapeRendering="crispEdges" role="img" aria-label={state.join_url}
            className="h-[min(56vh,40vw)] min-h-[220px] w-auto rounded-panel border border-line bg-white shadow-panel">
            <path d={state.qr.path} fill="black" />
          </svg>
        )}
        <p className="mt-[2vh] text-[clamp(16px,1.6vw,30px)] font-medium">{t('quiz.host.scan')}</p>
      </div>
      <div className="min-w-0">
        <p className="text-[clamp(16px,1.6vw,30px)] text-ink-2">{t('quiz.host.orType', { address })}</p>
        <p className="mt-[1vh] font-display text-[clamp(64px,10vw,190px)] font-semibold leading-none tabular-nums tracking-[0.04em]">{state.code}</p>
        <p className="mt-[2vh] text-[clamp(14px,1.2vw,22px)] text-ink-3">{t('quiz.host.signIn')}</p>
        <h2 className="mt-[5vh] text-[clamp(16px,1.6vw,30px)] font-semibold tabular-nums">
          {state.players > 0 ? t('quiz.host.players', { n: state.players }) : t('quiz.host.nobody')}
        </h2>
        <ul className="mt-[1.5vh] flex max-h-[24vh] flex-wrap gap-2 overflow-hidden">
          <AnimatePresence initial={false}>
            {state.names.map((name, index) => (
              <motion.li key={`${name}-${state.players - index}`} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, ease: EASE_OUT }}
                className="rounded-full border border-line bg-surface px-4 py-1.5 text-[clamp(13px,1.05vw,20px)] font-medium">{name}</motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
};

/** The question with its options; once it has closed, how many chose each, and the ranking. */
const Question: FC<{ state: QuizHostState; left: number }> = ({ state, left }) => {
  const { t } = useI18n();
  const question = state.question!;
  const result = state.phase === 'reveal' ? state.result : null;
  const total = result ? result.counts.reduce((sum, count) => sum + count, 0) : 0;
  return (
    <div className={`grid flex-1 items-start gap-[3vw] ${result ? 'xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]' : ''}`}>
      <div className="flex h-full min-w-0 flex-col">
        <div className="mb-[2vh] flex items-baseline justify-between gap-6 text-[clamp(15px,1.4vw,26px)] text-ink-2">
          <span>{t('quiz.questionOf', { number: state.number, total: state.questions })}</span>
          <span className="tabular-nums">{t('quiz.host.answered', { answered: question.answered, players: state.players })}</span>
        </div>
        {!result && <QuizTimeLeft milliseconds={left} total={question.seconds} large />}
        <h1 className={`mt-[3vh] text-balance font-display font-semibold leading-[1.15] ${result ? 'text-[clamp(24px,2.6vw,52px)]' : 'text-[clamp(28px,3.6vw,72px)]'}`}>{question.text}</h1>
        <ul className={`mt-[4vh] grid gap-[1.6vw] ${result ? '' : 'md:grid-cols-2'}`}>
          {question.options.map((option, index) => {
            const count = result?.counts[index] ?? 0;
            const right = result?.correct === index;
            const percent = total ? Math.round((100 * count) / total) : 0;
            return (
              <motion.li layout key={index} transition={{ duration: 0.4, ease: EASE_OUT }}
                className={`relative isolate flex items-center gap-[1.2vw] overflow-hidden rounded-panel border-2 px-[1.4vw] ${result ? 'py-[1.6vh]' : 'min-h-[13vh] py-[2vh]'} ${right ? 'border-ok bg-ok-soft' : 'border-line bg-surface'}`}>
                {/* The share of the hall that chose it, behind the text */}
                {result && (
                  <motion.span aria-hidden="true" className={`absolute inset-y-0 left-0 -z-10 ${right ? 'bg-ok/25' : 'bg-sunken'}`}
                    initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.2 }} />
                )}
                <span className={`flex aspect-square w-[clamp(40px,3.6vw,72px)] shrink-0 items-center justify-center rounded-full font-display text-[clamp(20px,2vw,40px)] font-semibold ${right ? 'bg-ok text-surface' : result ? 'bg-sunken text-ink-2 ring-1 ring-line' : 'bg-flame text-flame-ink'}`}>
                  {LETTERS[index]}
                </span>
                <span className="min-w-0 flex-1 text-[clamp(18px,1.9vw,38px)] font-medium leading-snug">{option}</span>
                {right && (
                  <motion.span className="shrink-0 text-ok" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 360, damping: 18, delay: 0.3 }}>
                    <CheckIcon className="w-[clamp(28px,2.6vw,52px)]" aria-label={t('quiz.rightAnswer')} />
                  </motion.span>
                )}
                {result && (
                  <span className="shrink-0 text-right font-display text-[clamp(20px,2vw,40px)] font-semibold tabular-nums">
                    {count}
                    <span className="ml-3 inline-block w-[4.2ch] font-sans text-[0.55em] font-normal text-ink-2">{percent}%</span>
                  </span>
                )}
              </motion.li>
            );
          })}
        </ul>
      </div>
      {result && (
        <motion.aside initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.6 }}
          className="panel min-w-0 p-[1.6vw]">
          <h2 className="mb-[2vh] text-[clamp(17px,1.6vw,30px)] font-semibold">{t('quiz.ranking')}</h2>
          <QuizRanking players={state.top} large />
        </motion.aside>
      )}
    </div>
  );
};

const Winners: FC<{ state: QuizHostState }> = ({ state }) => {
  const { t } = useI18n();
  return (
    <div>
      <h1 className="font-display text-[clamp(32px,4vw,80px)] font-semibold leading-tight">{t('quiz.winners')}</h1>
      <div className={`mt-[4vh] grid items-start gap-[3vw] ${state.branches.length > 0 ? 'xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]' : ''}`}>
        <section className="panel p-[2vw]"><QuizRanking players={state.top} large /></section>
        {state.branches.length > 0 && (
          <section className="panel p-[2vw]">
            <h2 className="mb-[2vh] text-[clamp(17px,1.6vw,30px)] font-semibold">{t('quiz.branches')}</h2>
            <QuizBranches branches={state.branches} large />
          </section>
        )}
      </div>
    </div>
  );
};

export default QuizHostPage;
