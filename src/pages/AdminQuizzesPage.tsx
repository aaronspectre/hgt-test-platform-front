import type { FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRightIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { useModeratorQuizzes, useOpenQuiz } from '../api/quiz';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { EmptyBlock, ErrorBlock, LoadingBlock, Meta, Notice, Page } from '../components/ui';
import { formatDateTime } from '../utils/format';

/** The live quizzes that are ready, each with a button that opens it and the games played. */
const AdminQuizzesPage: FC = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const quizzes = useModeratorQuizzes();
  const open = useOpenQuiz();
  const { data: me } = useUsersMeRetrieve();
  const isReadOnly = !!(me as { is_readonly?: boolean } | undefined)?.is_readonly;

  return (
    <Page title={t('quiz.mod.title')} subtitle={t('quiz.mod.lead')}>
      {open.isError && <Notice tone="bad" className="mb-5">{t('quiz.mod.openFailed')}</Notice>}
      {quizzes.isLoading ? <LoadingBlock />
        : !quizzes.data ? <ErrorBlock onRetry={() => quizzes.refetch()} />
        : quizzes.data.length === 0 ? (
          <section className="panel"><EmptyBlock title={t('quiz.mod.empty')} description={t('quiz.mod.emptyText')} /></section>
        ) : (
          <div className="space-y-6">
            {quizzes.data.map((quiz) => (
              <section key={quiz.id} className="panel overflow-hidden" aria-labelledby={`quiz-${quiz.id}`}>
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
                  <div className="min-w-0">
                    <h2 id={`quiz-${quiz.id}`} className="font-semibold leading-snug">{quiz.title}</h2>
                    <p className="mt-0.5 text-[13px] text-ink-3">{t('quiz.mod.questions', { n: quiz.questions })}</p>
                  </div>
                  {!isReadOnly && (
                    <button type="button" className="btn btn-brand" disabled={open.isPending}
                      onClick={() => open.mutate(quiz.id, { onSuccess: ({ id }) => navigate(`/admin/quiz/games/${id}`) })}>
                      {t('quiz.mod.open')}
                    </button>
                  )}
                </div>
                {quiz.games.length > 0 && (
                  <ul className="divide-y divide-line border-t border-line" aria-label={t('quiz.mod.games')}>
                    {quiz.games.map((game) => (
                      <li key={game.id} className="group relative flex items-center gap-4 px-5 py-3 transition-colors hover:bg-sunken/60">
                        <div className="min-w-0 flex-1 text-sm">
                          {/* The date's link covers the whole row */}
                          <Link to={`/admin/quiz/games/${game.id}`} className="font-medium tabular-nums after:absolute after:inset-0 after:content-[''] group-hover:text-brand">
                            {formatDateTime(game.created_at)}
                          </Link>
                          <div className="mt-0.5 text-[13px] text-ink-3"><Meta parts={[game.host, t('quiz.host.players', { n: game.players })]} /></div>
                        </div>
                        <span className={game.finished ? 'tag' : 'tag tag-ok'}>{t(game.finished ? 'quiz.mod.finished' : 'quiz.mod.running')}</span>
                        <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink-3 group-hover:text-brand" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}
    </Page>
  );
};

export default AdminQuizzesPage;
