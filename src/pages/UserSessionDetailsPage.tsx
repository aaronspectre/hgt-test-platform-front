import type { FC } from 'react';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useI18n } from '../i18n';
import { handleAuthError } from '../api/auth';
import {
  useSessionsAllAnswersRetrieve,
  useSessionsRetrieve,
  useUsersMeRetrieve
} from '../api/generated/respondentWebAPI';
import type { SurveySession } from '../api/generated/models';
import type { Column } from "../components/DataTable.tsx";
import { DataTable } from "../components/DataTable.tsx";
import { StatusBadge } from "../components/StatusBadge.tsx";
import { ErrorBlock, LoadingBlock, Notice, Page } from '../components/ui';
import { formatDateTime } from '../utils/format';
import { VERDICT_TAG, VERDICT_TEXT, verdictOf } from '../utils/score';

type QuestionTexts = { text?: string; text_uz?: string; text_uz_cyrl?: string; text_ru?: string };

/** One question of the session with the answer that was given to it */
type AnsweredQuestion = {
  question?: QuestionTexts & { question?: QuestionTexts };
  answer?: { is_correct?: boolean } | null;
};

type AnswerRow = AnsweredQuestion & { order: number; questionText: string };

type SessionData = SurveySession & { terminated_for_violation?: string | null };

// The same masthead photo as SessionDetailsPage, which shows this page to employees:
// the picture does not change while the role of the viewer is being worked out
const PHOTO = 'crew';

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
      <Page photo={PHOTO} title={t('session.testResults')} back={back}>
        <LoadingBlock />
      </Page>
    );
  }

  // Error state
  if (sessionQuery.error || allAnswersQuery.error) {
    return (
      <Page photo={PHOTO} title={t('session.testResults')} back={back}>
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

  // Calculate statistics
  const totalQuestions = questions.length;
  const correctAnswers = questions.filter((q) => q.answer && q.answer.is_correct).length;
  const incorrectAnswers = totalQuestions - correctAnswers;
  const sessionScore = session?.score || correctAnswers;

  // The same rule as on the results list: only a finished test with a score gets a verdict;
  // a cancelled or expired one is shown with its status instead
  const isCompleted = session?.status === 'completed' && session?.score != null;
  const verdict = verdictOf(sessionScore);
  const terminatedFor = session?.terminated_for_violation;
  const terminatedKey = `session.violationType.${(terminatedFor || '').toLowerCase()}`;

  const getAnswerStatus = (question: AnsweredQuestion) => {
    if (!question.answer) return { status: 'incorrect', text: t('session.incorrect') };
    const isCorrect = question.answer.is_correct;
    return {
      status: isCorrect ? 'correct' : 'incorrect',
      text: isCorrect ? t('session.correct') : t('session.incorrect')
    };
  };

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
      className: 'w-px whitespace-nowrap font-mono tabular-nums text-ink-2',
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
              <StatusBadge status={getAnswerStatus(question).status} />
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
      render: (_, question) => {
        const answerStatus = getAnswerStatus(question);
        return <StatusBadge status={answerStatus.status} />;
      }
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
      photo={PHOTO}
      eyebrow={userName || t('session.testResults')}
      title={session?.survey?.title || t('session.testResults')}
      subtitle={session
        ? [
          formatDateTime(session.started_at),
          session.attempt_number ? t('mod.session.attemptN', { number: session.attempt_number }) : '',
        ].filter(Boolean).join(' · ')
        : t('session.testDesc')}
      back={back}
    >
      {terminatedFor && (
        <Notice tone="bad" className="mb-6">
          {t('faceMonitoring.testTerminatedMessage')}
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
            {isCompleted
              ? <span className={VERDICT_TAG[verdict]}>{t(`verdict.${verdict}`)}</span>
              : session?.status && <StatusBadge status={session.status} />}
          </div>
          <div className="panel-body">
            {isCompleted ? (
              <>
                <div className="flex items-baseline gap-2 font-mono tabular-nums">
                  <span className={`text-5xl font-medium leading-none ${VERDICT_TEXT[verdict]}`}>{sessionScore}</span>
                  <span className="text-ink-3">/ {session?.total_points ?? 100}</span>
                </div>
                <p className={`mt-2 text-sm font-semibold ${VERDICT_TEXT[verdict]}`}>
                  {t(`session.scoreStatus.${verdict}`)}
                </p>
              </>
            ) : (
              <p className="text-sm text-ink-2">{t('mod.session.notScored')}</p>
            )}

            {totalQuestions > 0 && (
              <>
                {/* Share of right and wrong answers */}
                <div className="mt-5 flex h-2 overflow-hidden rounded-sm bg-sunken" aria-hidden="true">
                  <div className="bg-ok" style={{ width: `${(correctAnswers / totalQuestions) * 100}%` }} />
                  <div className="bg-bad" style={{ width: `${(incorrectAnswers / totalQuestions) * 100}%` }} />
                </div>
                <dl className="mt-3 space-y-1.5 text-sm">
                  {([
                    [t('session.correctAnswers'), correctAnswers, 'bg-ok'],
                    [t('session.incorrectAnswers'), incorrectAnswers, 'bg-bad'],
                    [t('session.totalQuestions'), totalQuestions, ''],
                  ] as [string, number, string][]).map(([label, value, marker]) => (
                    <div key={label} className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-2 text-ink-2">
                        <span className={`h-2 w-2 rounded-[1px] ${marker || 'border border-line-strong'}`} aria-hidden="true" />
                        {label}
                      </dt>
                      <dd className="font-mono font-medium tabular-nums">{value}</dd>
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
