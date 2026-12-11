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
import { ErrorBlock, LoadingBlock, Meta, Notice, Page } from '../components/ui';
import { ResultInstrument } from '../components/ResultInstrument';
import { countOutcomes, outcomeTally } from '../utils/answers';
import { OutcomeBadge } from '../components/OutcomeBadge';
import { formatDateTime } from '../utils/format';
import { endNoteKey, pointsOf, verdictOf } from '../utils/score';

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
      <Page hero title={t('session.testResults')} back={back}>
        <div className="panel"><LoadingBlock /></div>
      </Page>
    );
  }

  // Error state
  if (sessionQuery.error || allAnswersQuery.error) {
    return (
      <Page hero title={t('session.testResults')} back={back}>
        <div className="panel"><ErrorBlock
          onRetry={() => {
            sessionQuery.refetch();
            allAnswersQuery.refetch();
          }}
        /></div>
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

  const tally = totalQuestions > 0
    // "Partly right" and "no answer" only appear when there is such a question
    ? ([...outcomeTally(counts, t), [t('session.totalQuestions'), totalQuestions, '']] as [string, number, string][])
    : [];

  return (
    <Page
      hero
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
        <Link to={certificatePagePath(id)} className="btn btn-primary btn-xl">
          <DocumentCheckIcon className="h-5 w-5" aria-hidden="true" />
          {t('certificate.open')}
        </Link>
      ) : undefined}
    >
      {terminatedFor && (
        <Notice tone="bad" className="mb-6">
          {/* With a result (since the points rework): it was scored, and failed */}
          {t(endNote === 'result.endedForViolations' ? endNote : 'faceMonitoring.testTerminatedMessage')}
          {/* The kind of violation is added when there is a name for it */}
          {t(terminatedKey) !== terminatedKey
            && ` ${t('mod.session.violation', { type: t(terminatedKey).toLocaleLowerCase() })}`}
        </Notice>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[400px_minmax(0,1fr)]">
        {/* The result: the gauge, the verdict and how the questions went */}
        {verdict ? (
          <ResultInstrument
            className="xl:sticky xl:top-6"
            heading={t('mod.session.result')}
            score={sessionScore}
            passMark={passMark}
            verdict={verdict}
            caption={points ? t('result.points', points) : t(`session.scoreStatus.${verdict}`)}
            note={endNote === 'result.endedByTime' ? t(endNote) : null}
            tally={tally}
          />
        ) : (
          <aside className="panel" aria-labelledby="session-result-title">
            <div className="panel-head">
              <h2 id="session-result-title" className="panel-title">{t('mod.session.result')}</h2>
              {session?.status && <StatusBadge status={session.status} />}
            </div>
            <p className="panel-body text-sm text-ink-2">{t('mod.session.notScored')}</p>
          </aside>
        )}

        {/* Every question with a mark: answered right or not */}
        <section className="panel min-w-0 overflow-hidden" aria-labelledby="session-answers-title">
          <div className="panel-head">
            <h2 id="session-answers-title" className="panel-title">{t('mod.session.answers')}</h2>
            {totalQuestions > 0 && <span className="text-[13px] tabular-nums text-ink-3">{totalQuestions}</span>}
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
      </div>
    </Page>
  );
};

export default UserSessionDetailsPage;
