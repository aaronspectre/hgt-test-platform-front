import type { FC } from 'react';
import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronRightIcon, DocumentCheckIcon, PlayIcon } from '@heroicons/react/20/solid';
import { ChatBubbleBottomCenterTextIcon } from '@heroicons/react/24/outline';
import { motion } from 'motion/react';
import { useI18n } from '../i18n';
import { useCurrentSession, useMyHistory } from '../api/surveys';
import { usePolls } from '../api/polls';
import { handleAuthError } from '../api/auth';
import { certificatePagePath } from '../api/certificate';
import { useSessionsAllAnswersRetrieve, useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { positionOf } from '../utils/user';
import { EASE_OUT, EmptyBlock, ErrorBlock, Meta, Notice, Page, Stagger, StaggerItem } from '../components/ui';
import { MySkills } from '../components/MySkills';
import { ResultCard } from '../components/ResultCard';
import { useAuthStore } from "../stores/authStore";
import { countOutcomes, outcomeTally } from '../utils/answers';
import { accessMinutesLeft } from '../utils/candidateAccess';
import { formatDate, formatDateTime } from '../utils/format';
import { endNoteKey, pointsOf, VERDICT_TAG, verdictOf } from '../utils/score';

// Type for session data from the API
interface Session {
  id: string;
  survey: {
    id: number;
    title: string;
    description: string;
    time_limit_minutes: number;
    questions_count: number;
    passing_score: number;
    max_attempts: number;
    total_questions: string;
  };
  status: "started" | "in_progress" | "completed" | "cancelled" | "expired";
  attempt_number: number;
  started_at: string;
  expires_at: string;
  language: string;
  progress: string;
  time_remaining: string;
  current_question: string;
  score: number | null;
  total_points: number | null;
  points_earned?: number | null;
  points_total?: number | null;
  end_reason?: string | null;
  percentage: string | null;
  is_passed: boolean | null;
  /** A passed test: its certificate is at /certificate/<id> */
  has_certificate?: boolean;
}

const STATUS_TAG: Record<string, string> = {
  started: 'tag tag-info',
  in_progress: 'tag tag-info',
  cancelled: 'tag tag-bad',
  expired: 'tag',
};

const ProfilePage: FC = () => {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentSession = useCurrentSession();
  const myHistory = useMyHistory();
  const { user } = useAuthStore();
  const { data: me } = useUsersMeRetrieve();
  const polls = usePolls();

  // The test page sends the user here with ?error=test_terminated when the server ended the test for violations
  const isTestTerminated = searchParams.get('error') === 'test_terminated';

  // Check for active session on component mount
  useEffect(() => {
    if (currentSession.data?.session) {
      const sessionId = currentSession.data.session.id;
      // Check if face verification is completed before auto-navigating
      const isFaceVerificationCompleted = sessionStorage.getItem(`faceVerificationCompleted_${sessionId}`) === 'true';

      if (isFaceVerificationCompleted) {
        // Store the session data and navigate to test page with sessionId param
        localStorage.setItem('currentSurveySession', JSON.stringify(currentSession.data.session));
        navigate(`/test?sessionId=${sessionId}`);
      } else {
        // Face verification not completed - clear session to prevent auto-navigation
        localStorage.removeItem('currentSurveySession');
      }
    }
  }, [currentSession.data, navigate]);

  // Handle authentication errors
  useEffect(() => {
    if (myHistory.error && handleAuthError(myHistory.error)) {
      return; // Already redirected to login
    }
  }, [myHistory.error]);

  // Get session history data
  const historyData = myHistory.data as Session[] | undefined;
  const surveyHistory = historyData || [];

  // Get the last completed session for stats
  // The last test with a result (finished, out of time, or stopped for violations)
  const lastCompletedSession = surveyHistory.find((s: Session) => verdictOf(s) != null);

  // Fetch all answers for the last completed session
  const lastSessionAnswersQuery = useSessionsAllAnswersRetrieve(
    lastCompletedSession?.id ?? '',
    { query: { enabled: !!lastCompletedSession?.id } }
  );

  // Calculate statistics for last completed session
  const lastSessionQuestions = (lastSessionAnswersQuery.data as { questions?: Parameters<typeof countOutcomes>[0] } | undefined)?.questions ?? [];
  // A question without an answer is counted apart from a wrong answer
  const lastCounts = countOutcomes(lastSessionQuestions);
  const lastTotalQuestions = lastCounts.total;
  // The result is the server's, shown as it is
  const lastSessionScore = lastCompletedSession?.score ?? 0;
  const lastVerdict = verdictOf(lastCompletedSession);
  const lastPoints = pointsOf(lastCompletedSession);
  // Why it ended, when that matters: ran out of time, or failed for violations whatever the score
  const lastEndNote = endNoteKey(lastCompletedSession);

  const name = me?.name || user?.name || '';
  const position = positionOf(me, lang);
  const branch = (me as { employee_data?: { branch?: string } } | undefined)?.employee_data?.branch;
  const workplace = [position, branch].filter(Boolean);

  // A candidate's test closes their access: they see the result for 2 more minutes (the
  // server's CANDIDATE_GRACE_AFTER_TEST), then are signed out
  const isDoneCandidate = me?.work_domain === 'candidate' && !!lastCompletedSession
    && accessMinutesLeft(me.candidate_expires_at) === 0;

  const startButton = isDoneCandidate ? undefined : (
    <Link to="/surveys/select" className="btn btn-primary btn-xl">
      <PlayIcon className="h-4 w-4" aria-hidden="true" />
      {t('profile.newTest')}
    </Link>
  );

  const lastTally = lastTotalQuestions > 0
    ? ([...outcomeTally(lastCounts, t), [t('session.totalQuestions'), lastTotalQuestions, '']] as [string, number, string][])
    : [];

  return (
    <Page
      hero
      eyebrow={workplace.length > 0 ? <Meta parts={workplace} /> : t('profile.title')}
      title={name || t('profile.title')}
      actions={startButton}
    >
      {isTestTerminated && (
        <Notice tone="bad" className="mb-6" onDismiss={() => navigate('/', { replace: true })}>
          {t('faceMonitoring.testTerminatedMessage')}
        </Notice>
      )}

      {isDoneCandidate && (
        <Notice tone="warn" className="mb-6">
          {t('access.testDone')}
          {lastCompletedSession.has_certificate && (
            <>
              {' '}
              <Link to={certificatePagePath(lastCompletedSession.id)} className="link font-semibold">{t('access.openCertificate')}</Link>
            </>
          )}
        </Notice>
      )}

      {/* Anonymous surveys open for this person and not answered yet */}
      {polls.data?.filter((poll) => !poll.answered).map((poll) => (
        <section key={poll.id} className="panel mb-6 flex flex-wrap items-center gap-x-5 gap-y-4 px-5 py-5 md:px-7" aria-labelledby={`poll-${poll.id}`}>
          <ChatBubbleBottomCenterTextIcon className="h-7 w-7 shrink-0 text-brand" aria-hidden="true" />
          <div className="min-w-[200px] flex-1">
            <h2 id={`poll-${poll.id}`} className="font-semibold leading-snug">{poll.title}</h2>
            <div className="mt-1 text-[13px] tabular-nums text-ink-3">
              <Meta parts={[
                t('polls.invite'),
                t('polls.questions', { n: poll.questions_count }),
                t('polls.until', { date: formatDateTime(poll.closes_at) }),
              ]} />
            </div>
          </div>
          <Link to={`/polls/${poll.id}`} className="btn btn-brand">{t('polls.open')}</Link>
        </section>
      ))}

      <MySkills />

      {myHistory.error ? (
        <div className="panel"><ErrorBlock onRetry={() => myHistory.refetch()} /></div>
      ) : (
        <div className={`grid grid-cols-1 items-start gap-6 ${lastCompletedSession && lastVerdict ? 'xl:grid-cols-[400px_minmax(0,1fr)]' : ''}`}>
          {/* The last finished test as a chart; before the first test the list below says what to do */}
          {lastCompletedSession && lastVerdict && (
            <ResultCard
              heading={t('profile.lastResult')}
              aside={formatDate(lastCompletedSession.started_at)}
              testTitle={lastCompletedSession.survey?.title}
              score={lastSessionScore}
              passMark={lastCompletedSession.survey?.passing_score}
              verdict={lastVerdict}
              caption={lastPoints ? t('result.points', lastPoints) : t(`session.scoreStatus.${lastVerdict}`)}
              note={lastEndNote ? t(lastEndNote) : null}
              tally={lastTally}
              footer={(
                <div className="space-y-2.5">
                  {lastCompletedSession.has_certificate && (
                    <Link to={certificatePagePath(lastCompletedSession.id)} className="btn btn-brand w-full">
                      <DocumentCheckIcon className="h-5 w-5" aria-hidden="true" />
                      {t('certificate.open')}
                    </Link>
                  )}
                  <Link to={`/session/${lastCompletedSession.id}`} className="btn btn-outline w-full">
                    {t('profile.scoreDetails')}
                  </Link>
                </div>
              )}
            />
          )}

          {/* Every test taken, newest first */}
          <section className="panel min-w-0 overflow-hidden" aria-labelledby="results-title">
            <div className="panel-head">
              <h2 id="results-title" className="panel-title">{t('profile.results')}</h2>
              {surveyHistory.length > 0 && (
                <span className="small-label tabular-nums">{t('home.testsTaken')}: {surveyHistory.length}</span>
              )}
            </div>

            {myHistory.isLoading ? (
              <div className="space-y-3 p-5" role="status" aria-label={t('loading')}>
                {[0, 1, 2, 3].map((row) => <div key={row} className="skeleton h-14" />)}
              </div>
            ) : surveyHistory.length === 0 ? (
              <EmptyBlock
                title={t('empty.noTestHistory')}
                description={t('empty.noTestHistoryDesc')}
                action={<Link to="/surveys/select" className="btn btn-primary">{t('empty.startFirstTest')}</Link>}
              />
            ) : (
              <Stagger as="ul" className="divide-y divide-line" delay={0.2} step={0.06}>
                {surveyHistory.map((session: Session, index: number) => {
                  const verdict = verdictOf(session);
                  const isCompleted = verdict != null;
                  const status = verdict
                    ? <span className={VERDICT_TAG[verdict]}>{t(`verdict.${verdict}`)}</span>
                    : <span className={STATUS_TAG[session.status] ?? 'tag'}>{t(`status.${session.status}`)}</span>;
                  const score = session.score ?? 0;
                  return (
                    <StaggerItem as="li" key={session.id}
                      className="group relative flex items-start gap-4 px-5 py-4 transition-colors hover:bg-sunken/60">
                      <div className="min-w-0 flex-1">
                        {/* The title's link covers the whole row */}
                        <Link to={`/session/${session.id}`}
                          className="font-medium leading-snug after:absolute after:inset-0 after:content-[''] group-hover:text-brand">
                          {session.survey?.title || t('session.testNumber', { number: index + 1 })}
                        </Link>
                        <div className="mt-1 text-[13px] tabular-nums text-ink-3">
                          <Meta parts={[
                            formatDate(session.started_at),
                            session.attempt_number ? t('mod.session.attemptN', { number: session.attempt_number }) : '',
                          ]} />
                        </div>
                        {isCompleted && (
                          <div className="mt-3 max-w-[420px]" aria-hidden="true">
                            <ScoreBar score={score} passMark={session.survey?.passing_score} passed={verdict === 'passed'} delay={0.35 + index * 0.06} />
                          </div>
                        )}
                        {session.has_certificate && (
                          <Link to={certificatePagePath(session.id)}
                            className="link relative z-10 mt-3 inline-flex items-center gap-1.5 text-sm"
                            aria-label={`${t('certificate.open')}: ${session.survey?.title ?? ''}`}>
                            <DocumentCheckIcon className="h-4 w-4" aria-hidden="true" />
                            {t('certificate.title')}
                          </Link>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2 sm:flex-row-reverse sm:items-center sm:gap-4 sm:self-center">
                        <div className="text-right tabular-nums sm:w-[84px]">
                          {isCompleted ? (
                            <span className="whitespace-nowrap">
                              <span className="font-display text-[24px] font-semibold">{session.score}</span>
                              <span className="text-[13px] text-ink-3"> / {session.total_points ?? 100}</span>
                            </span>
                          ) : <span className="text-ink-3">—</span>}
                        </div>
                        {status}
                      </div>

                      <ChevronRightIcon className="hidden h-5 w-5 shrink-0 self-center text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:text-brand sm:block" aria-hidden="true" />
                    </StaggerItem>
                  );
                })}
              </Stagger>
            )}
          </section>
        </div>
      )}
    </Page>
  );
};

/** A score as a thin bar that fills from the left as the row arrives; the dark tick is the pass mark. */
const ScoreBar: FC<{ score: number; passMark?: number | null; passed: boolean; delay: number }> = ({ score, passMark, passed, delay }) => {
  const value = Math.max(0, Math.min(100, score));
  const mark = passMark != null && passMark > 0 && passMark < 100 ? passMark : null;
  return (
    <div className="relative h-1.5 rounded-full bg-line">
      <motion.div
        className={`h-full rounded-full ${passed ? 'bg-ok' : 'bg-bad'}`}
        initial={{ width: 0 }} animate={{ width: `${value}%` }}
        transition={{ duration: 1.1, ease: EASE_OUT, delay }} />
      {mark !== null && (
        <span className="absolute -bottom-1 -top-1 w-[2px] -translate-x-1/2 rounded-full bg-ink" style={{ left: `${mark}%` }} />
      )}
    </div>
  );
};

export default ProfilePage;
