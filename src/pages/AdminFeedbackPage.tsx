import type { FC } from 'react';
import { useState } from 'react';
import { CheckIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { FEEDBACK_PER_PAGE, useFeedbackList, useMarkReviewed, type Feedback, type FeedbackKind, type FeedbackState } from '../api/feedback';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { EmptyBlock, ErrorBlock, LoadingBlock, Meta, Notice, Page } from '../components/ui';
import { formatDateTime } from '../utils/format';

type StateFilter = FeedbackState | 'all';
type KindFilter = FeedbackKind | 'all';

/** Reviews of the platform: the ones nobody has read come first. */
const AdminFeedbackPage: FC = () => {
  const { t } = useI18n();
  const { data: me } = useUsersMeRetrieve();
  const [state, setState] = useState<StateFilter>('new');
  const [kind, setKind] = useState<KindFilter>('all');
  const [page, setPage] = useState(1);
  const reviews = useFeedbackList({
    state: state === 'all' ? undefined : state,
    kind: kind === 'all' ? undefined : kind,
    page,
  });
  const mark = useMarkReviewed();
  const pages = Math.max(1, Math.ceil((reviews.data?.count ?? 0) / FEEDBACK_PER_PAGE));

  const markReviewed = (review: Feedback) => mark.mutate(review.id, {
    onSuccess: () => {
      // The last one of a page of new ones leaves the page empty
      if (state === 'new' && page > 1 && reviews.data?.results.length === 1) setPage(page - 1);
    },
  });

  return (
    <Page title={t('feedback.listTitle')} subtitle={t('feedback.listLead')}>
      {mark.isError && <Notice tone="bad" className="mb-5" onDismiss={() => mark.reset()}>{t('feedback.markFailed')}</Notice>}
      <section className="panel overflow-hidden">
        <div className="panel-head">
          <Switch label={t('feedback.stateLabel')} value={state} onChange={(value) => { setState(value); setPage(1); }}
            options={[['new', t('feedback.state.new')], ['reviewed', t('feedback.state.reviewed')], ['all', t('feedback.all')]]} />
          <Switch label={t('feedback.kindLabel')} value={kind} onChange={(value) => { setKind(value); setPage(1); }}
            options={[['all', t('feedback.all')], ['good', t('feedback.good')], ['bad', t('feedback.bad')]]} />
        </div>

        {reviews.isLoading ? <LoadingBlock />
          : !reviews.data ? <ErrorBlock onRetry={() => reviews.refetch()} />
          : reviews.data.results.length === 0 ? <EmptyBlock title={t(state === 'new' && kind === 'all' ? 'feedback.emptyNew' : 'feedback.empty')} />
          : (
            <ul className={`divide-y divide-line transition-opacity ${reviews.isPlaceholderData ? 'opacity-60' : ''}`}>
              {reviews.data.results.map((review) => (
                <li key={review.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:gap-5">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className={`tag ${review.kind === 'good' ? 'tag-ok' : 'tag-bad'}`}>{t(`feedback.${review.kind}`)}</span>
                      <span className="font-medium leading-snug">{review.author.name}</span>
                    </div>
                    <div className="mt-1 text-[13px] tabular-nums text-ink-3">
                      <Meta parts={[
                        formatDateTime(review.created_at),
                        review.author.is_candidate ? t('feedback.candidate') : review.author.position,
                        review.author.branch,
                      ]} />
                    </div>
                    {review.text
                      ? <p className="mt-2.5 max-w-[80ch] whitespace-pre-line break-words text-[15px] leading-relaxed">{review.text}</p>
                      : <p className="mt-2.5 text-sm text-ink-3">{t('feedback.noText')}</p>}
                    {review.reviewed_at && (
                      <p className="mt-2 text-[13px] tabular-nums text-ink-3">
                        {review.reviewed_by
                          ? t('feedback.reviewedBy', { name: review.reviewed_by, date: formatDateTime(review.reviewed_at) })
                          : t('feedback.reviewedOn', { date: formatDateTime(review.reviewed_at) })}
                      </p>
                    )}
                  </div>
                  {!review.reviewed_at && !me?.is_readonly && (
                    <button type="button" className="btn btn-outline btn-sm shrink-0 self-start"
                      disabled={mark.isPending} onClick={() => markReviewed(review)}>
                      <CheckIcon className="h-4 w-4" aria-hidden="true" />
                      {t('feedback.markReviewed')}
                    </button>
                  )}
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

interface SwitchProps<Value extends string> {
  label: string;
  value: Value;
  options: [Value, string][];
  onChange: (value: Value) => void;
}

const Switch = <Value extends string>({ label, value, options, onChange }: SwitchProps<Value>) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-1 rounded-control bg-sunken p-1">
    {options.map(([option, text]) => (
      <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}
        className={`h-8 rounded-[7px] px-2 text-[13px] font-medium transition-colors sm:px-3 sm:text-sm ${value === option ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink'}`}>
        {text}
      </button>
    ))}
  </div>
);

export default AdminFeedbackPage;
