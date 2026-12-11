import type { FC } from 'react';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DocumentCheckIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { handleAuthError } from '../api/auth';
import { certificatePagePath } from '../api/certificate';
import {
  useSessionsAllAnswersRetrieve,
  useSessionsRetrieve,
  useUsersMeRetrieve
} from '../api/generated/respondentWebAPI';
import type { SurveySession } from '../api/generated/models';
import type { Column } from "../components/DataTable.tsx";
import { DataTable } from "../components/DataTable.tsx";
import { StatusBadge } from "../components/StatusBadge.tsx";
import { ErrorBlock, LoadingBlock, Meta, Notice, Page, ScoreMeter } from '../components/ui';
import { countOutcomes, outcomeTally } from '../utils/answers';
import { OutcomeBadge } from '../components/OutcomeBadge';
import { formatDateTime } from '../utils/format';
import { endNoteKey, pointsOf, VERDICT_TAG, VERDICT_TEXT, verdictOf } from '../utils/score';

type QuestionTexts = { text?: string; text_uz?: string; text_uz_cyrl?: string; text_ru?: string };

/** One question of the session with the answer that was given to it */
type AnsweredQuestion = {
  question?: QuestionTexts & { question?: QuestionTexts };
  answer?: { is_correct?: boolean | null; points_earned?: number | null } | null;
  /** What it earned and was worth (a multiple-choice answer can earn part) */
  points_earned?: number | null;
  max_points?: number | null;
};

type AnswerRow = AnsweredQuestion & { order: number; questionText: string };

type SessionData = SurveySession & {
  terminated_for_violation?: string | null;
  /** finished | time | violation ("cancelled" only on old tests) */
  end_reason?: string | null;
  points_earned?: number | null;
  points_total?: number | null;
  /** A passed test: its certificate is at /certificate/<id> */
  has_certificate?: boolean;
};

const UserSessionDetailsPage: FC = () => {
  const { t, lang } = useI18n();
  const { id } = useParams<{ id: string; }>();

  // Fetch session details for regular users
  const sessionQuery = useSessionsRetrieve(id!);
  const allAnswersQuery = useSessionsAllAnswersRetrieve(id!);
  const userQuery = useUsersMeRetrieve();

  // Handle authentication errors
  useEffect(() => {
    if (sessionQuery.error && handleAuthError(sessionQuery.error)) {
      return; // Already redirected to login
    }
    if (allAnswersQuery.error && handleAuthError(allAnswersQuery.error)) {
      return; // Already redirected to login
    }
  }, [sessionQuery.error, allAnswersQuery.error]);

  const back = { to: '/', label: t('nav.results') };

  // Loading state
  if (sessionQuery.isLoading || allAnswersQuery.isLoading) {
    return (
      <Page title={t('session.testResults')} back={back}>
        <LoadingBlock />
      </Page>
    );
  }

  // Error state
  if (sessionQuery.error || allAnswersQuery.error) {
    return (
      <Page title={t('session.testResults')} back={back}>
        <ErrorBlock
          onRetry={() => {
            sessionQuery.refetch();
            allAnswersQuery.refetch();
          }}
        />
      </Page>
    );
  }

  // Extract session and questions data
  // For sessionsRetrieve, the data is directly on the response, not nested under 'session'
  const session = sessionQuery.data as SessionData | undefined;
  const questions = ((allAnswersQuery.data?.questions || []) as AnsweredQuestion[]);
  const userName = userQuery.data?.name;

  // Calculate statistics: a question without an answer is counted apart from a wrong answer
  const counts = countOutcomes(questions);
  const totalQuestions = counts.total;
  // The result is the server's: the score out of 100 and passed or not come from it as they are
  const sessionScore = session?.score ?? 0;
  const verdict = verdictOf(session);
  const points = pointsOf(session);
  const endNote = endNoteKey(session);
  const passMark = (session?.survey as { passing_score?: number } | undefined)?.passing_score;
  const terminatedFor = session?.terminated_for_violation;
  const terminatedKey = `session.violationType.${(terminatedFor || '').toLowerCase()}`;

  const getLocalizedText = (entity: AnsweredQuestion['question']): string => {
    if (!entity) return '';
    const byLang: Record<string, string | undefined> = {
      uz: entity?.question?.text_uz,
      'uz-cyrl': entity?.question?.text_uz_cyrl,
      ru: entity?.question?.text_ru,
    };

    const candidate = byLang[lang];
    return (
      (typeof candidate === 'string' && candidate.trim().length > 0 ? candidate : undefined) ||
      (typeof entity.text === 'string' && entity.text.trim().length > 0 ? entity.text : undefined) ||
      entity.text_ru || entity.text_uz || entity.text_uz_cyrl || ''
    );
  };

  // Define table columns
  const columns: Column<AnswerRow>[] = [
    {
      key: 'order',
      title: '№',
      className: 'w-px whitespace-nowrap tabular-nums text-ink-2',
      sortable: true
    },
    {
      key: 'questionText',
      title: t('mod.session.question'),
      render: (_, question) => {
        const q = question?.question;
        const text = q ? getLocalizedText(q) : t('mod.session.questionN', { number: question.order });
        return (
          <>
            <div className="max-w-[70ch] leading-snug">{text}</div>
            {/* On phones the status moves under the question */}
            <div className="mt-2 sm:hidden">
              <OutcomeBadge question={question} maxPoints={question.max_points} />
            </div>
          </>
        );
      }
    },
    {
      key: 'answerStatus',
      title: t('history.status'),
      className: 'hidden w-px whitespace-nowrap sm:table-cell',
      headerClassName: 'hidden sm:table-cell',
      render: (_, question) => <OutcomeBadge question={question} maxPoints={question.max_points} />
    },
  ];

  // Prepare data for the table
  const tableData: AnswerRow[] = questions.map((question, index) => ({
    ...question,
    order: index + 1,
    questionText: question.question?.question?.text || t('mod.session.questionN', { number: index + 1 }),
  }));

  return (
    <Page
      eyebrow={userName || t('session.testResults')}
      title={session?.survey?.title || t('session.testResults')}
      subtitle={session
        ? <Meta parts={[
          formatDateTime(session.started_at),
          session.attempt_number ? t('mod.session.attemptN', { number: session.attempt_number }) : '',
        ]} />
        : t('session.testDesc')}
      back={back}
      actions={session?.has_certificate && id ? (
        <Link to={certificatePagePath(id)} className="btn btn-primary">
          <DocumentCheckIcon className="h-4 w-4" aria-hidden="true" />
          {t('certificate.open')}
        </Link>
      ) : undefined}
    >
      {endNote === 'result.endedByTime' && (
        <Notice tone="warn" className="mb-6">{t(endNote)}</Notice>
      )}
      {terminatedFor && (
        <Notice tone="bad" className="mb-6">
          {/* With a result (since the points rework): it was scored, and failed */}
          {t(endNote === 'result.endedForViolations' ? endNote : 'faceMonitoring.testTerminatedMessage')}
          {/* The kind of violation is added when there is a name for it */}
          {t(terminatedKey) !== terminatedKey
            && ` ${t('mod.session.violation', { type: t(terminatedKey).toLocaleLowerCase() })}`}
        </Notice>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Every question with a mark: answered right or not */}
        <section className="panel order-2 min-w-0 overflow-hidden lg:order-1" aria-labelledby="session-answers-title">
          <div className="panel-head">
            <h2 id="session-answers-title" className="panel-title">{t('mod.session.answers')}</h2>
          </div>
          <DataTable
            className="rounded-none border-0"
            data={tableData}
            columns={columns}
            itemsPerPage={10}
            showPagination={true}
            emptyMessage={t('session.noQuestions')}
          />
        </section>

        {/* The result at a glance */}
        <aside className="panel order-1 lg:order-2" aria-labelledby="session-result-title">
          <div className="panel-head">
            <h2 id="session-result-title" className="panel-title">{t('mod.session.result')}</h2>
            {verdict
              ? <span className={VERDICT_TAG[verdict]}>{t(`verdict.${verdict}`)}</span>
              : session?.status && <StatusBadge status={session.status} />}
          </div>
          <div className="panel-body">
            {verdict ? (
              <>
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className={`text-[56px] font-semibold leading-none tracking-[-0.03em] ${VERDICT_TEXT[verdict]}`}>{sessionScore}</span>
                  <span className="text-ink-3">/ {session?.total_points ?? 100}</span>
                </div>
                <p className={`mt-2 text-sm font-semibold ${VERDICT_TEXT[verdict]}`}>
                  {t(`session.scoreStatus.${verdict}`)}
                </p>
                {points && (
                  <p className="mt-1 text-sm tabular-nums text-ink-2">{t('result.points', points)}</p>
                )}
                <ScoreMeter score={sessionScore} passMark={passMark} className="mt-5" />
                {passMark != null && (
                  <p className="mt-1 text-xs tabular-nums text-ink-3">{t('result.passMark', { mark: passMark })}</p>
                )}
              </>
            ) : (
              <p className="text-sm text-ink-2">{t('mod.session.notScored')}</p>
            )}

            {totalQuestions > 0 && (
              <>
                <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                  {([
                    // "Partly right" and "no answer" only appear when there is such a question
                    ...outcomeTally(counts, t),
                    [t('session.totalQuestions'), totalQuestions, ''],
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
          </div>
        </aside>
      </div>
    </Page>
  );
};

export default UserSessionDetailsPage;
