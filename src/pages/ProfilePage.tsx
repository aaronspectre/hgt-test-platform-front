import type { FC } from 'react';
import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronRightIcon, DocumentCheckIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { useCurrentSession, useMyHistory } from '../api/surveys';
import { handleAuthError } from '../api/auth';
import { certificatePagePath } from '../api/certificate';
import { useSessionsAllAnswersRetrieve, useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { positionOf } from '../utils/user';
import { EmptyBlock, ErrorBlock, Meta, Notice, Page, ScoreMeter } from '../components/ui';
import { useAuthStore } from "../stores/authStore";
import { countOutcomes, outcomeTally } from '../utils/answers';
import { formatDate } from '../utils/format';
import { endNoteKey, pointsOf, VERDICT_TAG, VERDICT_TEXT, verdictOf } from '../utils/score';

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
  const branch = (me as any)?.employee_data?.branch as string | undefined;
  const workplace = [position, branch].filter(Boolean);

  const startButton = (
    <Link to="/surveys/select" className="btn btn-primary btn-lg">
      {t('profile.newTest')}
    </Link>
  );

  return (
    <Page
      eyebrow={workplace.length > 0 ? <Meta parts={workplace} /> : t('profile.title')}
      title={name || t('profile.title')}
      actions={startButton}
    >
      {isTestTerminated && (
        <Notice tone="bad" className="mb-6" onDismiss={() => navigate('/', { replace: true })}>
          {t('faceMonitoring.testTerminatedMessage')}
        </Notice>
      )}

      {myHistory.error ? (
        <ErrorBlock onRetry={() => myHistory.refetch()} />
      ) : (
        <div className={`grid grid-cols-1 items-start gap-6 ${lastCompletedSession ? 'xl:grid-cols-[minmax(0,1fr)_340px]' : ''}`}>
          {/* Results history */}
          <section className="panel order-2 min-w-0 overflow-hidden xl:order-1" aria-labelledby="results-title">
            <div className="panel-head">
              <h2 id="results-title" className="panel-title">{t('profile.results')}</h2>
            </div>

            {myHistory.isLoading ? (
              <div className="space-y-3 p-5" role="status" aria-label={t('loading')}>
                {[0, 1, 2, 3].map((row) => <div key={row} className="skeleton h-10" />)}
              </div>
            ) : surveyHistory.length === 0 ? (
              <EmptyBlock
                title={t('empty.noTestHistory')}
                description={t('empty.noTestHistoryDesc')}
                action={<Link to="/surveys/select" className="btn btn-brand">{t('empty.startFirstTest')}</Link>}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t('history.test')}</th>
                      <th className="hidden sm:table-cell">{t('history.date')}</th>
                      <th className="hidden text-right md:table-cell">{t('history.attempt')}</th>
                      <th className="text-right">{t('session.scorePoints')}</th>
                      <th className="hidden sm:table-cell">{t('history.status')}</th>
                      <th><span className="sr-only">{t('profile.details')}</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {surveyHistory.map((session: Session, index: number) => {
                      const verdict = verdictOf(session);
                      const isCompleted = verdict != null;
                      const status = verdict
                        ? <span className={VERDICT_TAG[verdict]}>{t(`verdict.${verdict}`)}</span>
                        : <span className={STATUS_TAG[session.status] ?? 'tag'}>{t(`status.${session.status}`)}</span>;
                      return (
                        <tr key={session.id} className="cursor-pointer" onClick={() => navigate(`/session/${session.id}`)}>
                          <td>
                            <Link to={`/session/${session.id}`} onClick={(event) => event.stopPropagation()}
                              className="font-medium hover:text-brand hover:underline">
                              {session.survey?.title || t('session.testNumber', { number: index + 1 })}
                            </Link>
                            {/* On phones the date and the status move under the title */}
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 sm:hidden">
                              {status}
                              <span className="text-xs tabular-nums text-ink-3">{formatDate(session.started_at)}</span>
                            </div>
                          </td>
                          <td className="hidden whitespace-nowrap tabular-nums text-ink-2 sm:table-cell">
                            {formatDate(session.started_at)}
                          </td>
                          <td className="hidden text-right tabular-nums text-ink-2 md:table-cell">{session.attempt_number}</td>
                          <td className="whitespace-nowrap text-right tabular-nums">
                            {isCompleted ? (
                              <>
                                <span className="text-[15px] font-medium">{session.score}</span>
                                <span className="text-ink-3"> / {session.total_points ?? 100}</span>
                              </>
                            ) : <span className="text-ink-3">—</span>}
                          </td>
                          <td className="hidden sm:table-cell">{status}</td>
                          <td className="w-px whitespace-nowrap pl-0 text-ink-3">
                            <div className="flex items-center justify-end gap-1">
                              {session.has_certificate && (
                                <Link to={certificatePagePath(session.id)} onClick={(event) => event.stopPropagation()}
                                  className="btn btn-ghost btn-icon btn-sm hover:text-brand"
                                  aria-label={t('certificate.open')} title={t('certificate.open')}>
                                  <DocumentCheckIcon className="h-5 w-5" aria-hidden="true" />
                                </Link>
                              )}
                              <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Last finished test at a glance */}
          {lastCompletedSession && lastVerdict && (
            <aside className="panel order-1 xl:order-2" aria-labelledby="last-result-title">
              <div className="panel-head">
                <h2 id="last-result-title" className="panel-title">{t('profile.lastResult')}</h2>
                <span className="small-label tabular-nums">{formatDate(lastCompletedSession.started_at)}</span>
              </div>
              <div className="panel-body">
                <p className="text-sm text-ink-2">{lastCompletedSession.survey?.title}</p>
                <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                  <span className={`text-[56px] font-semibold leading-none tracking-[-0.03em] ${VERDICT_TEXT[lastVerdict]}`}>{lastSessionScore}</span>
                  <span className="text-ink-3">/ {lastCompletedSession.total_points ?? 100}</span>
                </div>
                <p className={`mt-2 text-sm font-semibold ${VERDICT_TEXT[lastVerdict]}`}>
                  {t(`session.scoreStatus.${lastVerdict}`)}
                </p>
                {lastPoints && (
                  <p className="mt-1 text-sm tabular-nums text-ink-2">{t('result.points', lastPoints)}</p>
                )}
                {lastEndNote && <p className="mt-2 text-xs leading-snug text-ink-3">{t(lastEndNote)}</p>}
                <ScoreMeter score={lastSessionScore} passMark={lastCompletedSession.survey?.passing_score} className="mt-5" />

                {lastTotalQuestions > 0 && (
                  <>
                    <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                      {([
                        // "Partly right" and "no answer" only appear when there is such a question
                        ...outcomeTally(lastCounts, t),
                        [t('session.totalQuestions'), lastTotalQuestions, ''],
                      ] as [string, number, string][]).map(([label, value, marker]) => (
                        <div key={label} className="flex items-center justify-between gap-3">
                          <dt className="flex items-center gap-2 text-ink-2">
                            <span className={`h-2 w-2 rounded-full ${marker || 'border border-line-strong'}`} aria-hidden="true" />
                            {label}
                          </dt>
                          <dd className="tabular-nums font-medium">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )}

                <Link to={`/session/${lastCompletedSession.id}`} className="btn btn-outline mt-5 w-full">
                  {t('profile.scoreDetails')}
                </Link>
              </div>
            </aside>
          )}
        </div>
      )}
    </Page>
  );
};

export default ProfilePage;
