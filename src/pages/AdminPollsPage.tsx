import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRightIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { useModeratorPolls } from '../api/polls';
import { EmptyBlock, ErrorBlock, LoadingBlock, Meta, Page } from '../components/ui';
import { POLL_STATUS_TAG } from '../utils/polls';
import { formatDate } from '../utils/format';

/** The anonymous surveys, newest first, with how many people answered. */
const AdminPollsPage: FC = () => {
  const { t } = useI18n();
  const polls = useModeratorPolls();

  return (
    <Page title={t('polls.mod.title')} subtitle={t('polls.mod.lead')}>
      <section className="panel overflow-hidden">
        {polls.isLoading ? <LoadingBlock />
          : !polls.data ? <ErrorBlock onRetry={() => polls.refetch()} />
          : polls.data.length === 0 ? <EmptyBlock title={t('polls.mod.empty')} />
          : (
            <ul className="divide-y divide-line">
              {polls.data.map((poll) => (
                <li key={poll.id} className="group relative flex items-center gap-4 px-5 py-4 transition-colors hover:bg-sunken/60">
                  <div className="min-w-0 flex-1">
                    {/* The title's link covers the whole row */}
                    <Link to={`/admin/polls/${poll.id}`}
                      className="font-medium leading-snug after:absolute after:inset-0 after:content-[''] group-hover:text-brand">
                      {poll.title}
                    </Link>
                    <div className="mt-1 text-[13px] tabular-nums text-ink-3">
                      <Meta parts={[
                        `${formatDate(poll.opens_at)} – ${formatDate(poll.closes_at)}`,
                        t('polls.mod.answeredOf', { answered: poll.answered, people: poll.people }),
                      ]} />
                    </div>
                  </div>
                  <span className={POLL_STATUS_TAG[poll.status]}>{t(`polls.mod.status.${poll.status}`)}</span>
                  <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink-3 group-hover:text-brand" aria-hidden="true" />
                </li>
              ))}
            </ul>
          )}
      </section>
    </Page>
  );
};

export default AdminPollsPage;
