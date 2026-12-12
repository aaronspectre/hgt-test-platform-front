import type { FC } from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRightIcon, MagnifyingGlassIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { APPLICATIONS_PER_PAGE, useApplications, type Application, type ApplicationState } from '../api/hiring';
import { EmptyBlock, ErrorBlock, LoadingBlock, Meta, Page } from '../components/ui';
import { useDebounce } from '../hooks/useDebounce';
import { APPLICATION_STATE_TAG, isUndelivered } from '../utils/applications';
import { formatDateTime } from '../utils/format';

type Filter = ApplicationState | 'all';
const FILTERS: Filter[] = ['new', 'approved', 'refused', 'all'];

/** Job applications from the Telegram bot: those waiting for a decision first. */
const AdminApplicationsPage: FC = () => {
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>('new');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const applications = useApplications({
    state: filter === 'all' ? undefined : filter,
    search: useDebounce(search.trim(), 400),
    page,
  });
  const pages = Math.max(1, Math.ceil((applications.data?.count ?? 0) / APPLICATIONS_PER_PAGE));

  return (
    <Page title={t('hiring.title')} subtitle={t('hiring.lead')}>
      <section className="panel overflow-hidden">
        <div className="panel-head">
          <div role="group" aria-label={t('hiring.filterLabel')} className="flex flex-wrap gap-1 rounded-control bg-sunken p-1">
            {FILTERS.map((value) => (
              <button key={value} type="button" aria-pressed={filter === value}
                onClick={() => { setFilter(value); setPage(1); }}
                className={`h-8 rounded-[7px] px-2 text-[13px] font-medium transition-colors sm:px-3 sm:text-sm ${filter === value ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink'}`}>
                {t(`hiring.filter.${value}`)}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <input type="search" className="input pl-10" aria-label={t('hiring.search')} placeholder={t('hiring.search')}
              value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
          </div>
        </div>

        {applications.isLoading ? <LoadingBlock />
          : !applications.data ? <ErrorBlock onRetry={() => applications.refetch()} />
          : applications.data.results.length === 0 ? <EmptyBlock title={t(filter === 'new' && !search ? 'hiring.emptyNew' : 'hiring.empty')} />
          : (
            <ul className={`divide-y divide-line transition-opacity ${applications.isPlaceholderData ? 'opacity-60' : ''}`}>
              {applications.data.results.map((application) => (
                <li key={application.id} className="group relative flex items-center gap-4 px-5 py-4 transition-colors hover:bg-sunken/60">
                  <div className="min-w-0 flex-1">
                    {/* The name's link covers the whole row */}
                    <Link to={`/admin/applications/${application.id}`}
                      className="font-medium leading-snug after:absolute after:inset-0 after:content-[''] group-hover:text-brand">
                      {application.name}
                    </Link>
                    <div className="mt-1 text-[13px] tabular-nums text-ink-3">
                      <Meta parts={[application.pinfl, formatDateTime(application.created_at)]} />
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                    <Outcome application={application} />
                    <span className={APPLICATION_STATE_TAG[application.state]}>{t(`hiring.state.${application.state}`)}</span>
                  </div>
                  <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink-3 group-hover:text-brand" aria-hidden="true" />
                </li>
              ))}
            </ul>
          )}

        {pages > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5">
            <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t('hiring.previous')}</button>
            <span className="text-[13px] tabular-nums text-ink-2">{t('hiring.pageOf', { page, pages })}</span>
            <button type="button" className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>{t('hiring.next')}</button>
          </div>
        )}
      </section>
    </Page>
  );
};

/** What has come of an approved application: the last test, or why there is none yet. */
const Outcome: FC<{ application: Application }> = ({ application }) => {
  const { t } = useI18n();
  if (isUndelivered(application.message)) return <span className="text-[13px] font-medium text-bad">{t('hiring.notDelivered')}</span>;
  if (application.state !== 'approved') return null;
  const last = application.results.at(-1);
  if (!last) return <span className="text-[13px] text-ink-3">{t('hiring.noTest')}</span>;
  if (last.score === null) return <span className="text-[13px] text-ink-2">{t('hiring.running')}</span>;
  return (
    <span className={`text-sm font-semibold tabular-nums ${last.is_passed ? 'text-ok' : 'text-bad'}`}>
      {last.score}% <span className="font-medium">{t(last.is_passed ? 'hiring.passed' : 'hiring.notPassed')}</span>
    </span>
  );
};

export default AdminApplicationsPage;
