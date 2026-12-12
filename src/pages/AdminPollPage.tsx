import type { FC } from 'react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowDownTrayIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { fetchPollResultsFile, useModeratorPoll, type ModeratorPollDetail, type PollGroup, type PollQuestionResult } from '../api/polls';
import { EmptyBlock, ErrorBlock, LoadingBlock, Meta, Notice, Page } from '../components/ui';
import { formatDateTime } from '../utils/format';
import { POLL_STATUS_TAG, share } from '../utils/polls';
import { saveBlob } from '../utils/saveBlob';

const useGroupName = () => {
  const { t } = useI18n();
  return (group: PollGroup) => (group.other ? t('polls.mod.otherBranches') : group.branch || t('polls.mod.noBranch'));
};

/** One anonymous survey: how many answered; once it has closed, the answers summed up. */
const AdminPollPage: FC = () => {
  const { id } = useParams();
  const { t } = useI18n();
  const poll = useModeratorPoll(id);
  const [downloading, setDownloading] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);

  if (poll.isLoading) return <LoadingBlock />;
  if (!poll.data) return <ErrorBlock onRetry={() => poll.refetch()} />;
  const { title, intro, status, opens_at, closes_at, participation, results } = poll.data;

  const download = async () => {
    setDownloading(true);
    setDownloadFailed(false);
    try {
      saveBlob(await fetchPollResultsFile(String(id)), `${title}.xlsx`);
    } catch {
      setDownloadFailed(true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Page
      title={title}
      back={{ to: '/admin/polls', label: t('polls.mod.title') }}
      subtitle={intro ? <span className="whitespace-pre-line">{intro}</span> : undefined}
      eyebrow={<Meta parts={[`${formatDateTime(opens_at)} – ${formatDateTime(closes_at)}`]} />}
      actions={(
        <>
          <span className={POLL_STATUS_TAG[status]}>{t(`polls.mod.status.${status}`)}</span>
          {results && !results.too_few && (
            <button type="button" className="btn btn-outline" onClick={download} disabled={downloading}>
              <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
              {t('polls.mod.download')}
            </button>
          )}
        </>
      )}
    >
      <div className="space-y-6">
        {downloadFailed && <Notice tone="bad" onDismiss={() => setDownloadFailed(false)}>{t('polls.mod.downloadFailed')}</Notice>}
        <Participation participation={participation} />

        {!results ? (
          <div className="panel">
            <EmptyBlock title={t('polls.mod.waitTitle', { date: formatDateTime(closes_at) })} description={t('polls.mod.waitText')} />
          </div>
        ) : results.too_few ? (
          <div className="panel"><EmptyBlock title={t('polls.mod.tooFewTitle')} description={t('polls.mod.tooFewText')} /></div>
        ) : results.questions.map((question, index) => (
          <QuestionResult key={question.id} question={question} number={index + 1} groups={results.groups} />
        ))}
      </div>
    </Page>
  );
};

const Participation: FC<{ participation: ModeratorPollDetail['participation'] }> = ({ participation }) => {
  const { t } = useI18n();
  const groupName = useGroupName();
  const { answered, people, branches } = participation;
  return (
    <section className="panel overflow-hidden" aria-labelledby="participation-title">
      <div className="panel-head">
        <h2 id="participation-title" className="panel-title">{t('polls.mod.participation')}</h2>
        <span className="small-label tabular-nums">{t('polls.mod.answeredOf', { answered, people })}</span>
      </div>
      {branches.length > 0 && (
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('polls.mod.branch')}</th>
                <th className="!text-right">{t('polls.mod.answered')}</th>
                <th className="!text-right">{t('polls.mod.people')}</th>
                <th className="!text-right">%</th>
              </tr>
            </thead>
            <tbody>
              {branches.map((row) => (
                <tr key={`${row.other}-${row.branch}`}>
                  <td>{groupName(row)}</td>
                  <td className="text-right tabular-nums">{row.answered}</td>
                  <td className="text-right tabular-nums">{row.people}</td>
                  <td className="text-right tabular-nums">{share(row.answered, row.people) ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

const QuestionResult: FC<{ question: PollQuestionResult; number: number; groups: PollGroup[] }> = ({ question, number, groups }) => {
  const { t } = useI18n();
  const titleId = `result-${question.id}`;
  return (
    <section className="panel overflow-hidden" aria-labelledby={titleId}>
      <div className="panel-head">
        <h2 id={titleId} className="panel-title min-w-0">{number}. {question.text}</h2>
        <span className="small-label shrink-0 tabular-nums">{t('polls.mod.answers', { n: question.answered })}</span>
      </div>

      {question.kind === 'text' ? (
        question.texts.length === 0 ? <p className="px-5 py-6 text-sm text-ink-3">{t('polls.mod.noTexts')}</p> : (
          <ul className="max-h-[480px] divide-y divide-line overflow-y-auto">
            {question.texts.map((text, index) => (
              <li key={index} className="whitespace-pre-line break-words px-5 py-3 text-[15px]">{text}</li>
            ))}
          </ul>
        )
      ) : (
        <div className="space-y-6 px-5 py-5">
          {question.average !== null && (
            <p className="flex items-baseline gap-3">
              <span className="font-display text-[34px] font-semibold leading-none tabular-nums">{question.average.toFixed(1)}</span>
              <span className="text-sm text-ink-2">{t('polls.mod.average')}</span>
            </p>
          )}
          <OptionBars question={question} />
          {question.kind === 'multiple' && <p className="text-[13px] text-ink-3">{t('polls.mod.severalNote')}</p>}
          {/* No split when fewer than 5 people of some branch answered the question */}
          {!!question.group_answered?.length && <BranchTable question={question} groups={groups} />}
        </div>
      )}
    </section>
  );
};

/** The share of people who chose each option: one measure, so one colour, with the numbers written out. */
const OptionBars: FC<{ question: PollQuestionResult }> = ({ question }) => (
  <ul className="space-y-3.5">
    {question.options.map((option, index) => {
      const percent = share(option.count, question.answered) ?? 0;
      return (
        <li key={index} className={question.kind === 'scale' ? 'flex items-center gap-4' : ''}>
          <div className={question.kind === 'scale' ? 'w-4 shrink-0 text-right font-medium tabular-nums' : 'mb-1.5 text-[15px] leading-snug'}>
            {option.text}
          </div>
          <div className="flex flex-1 items-center gap-4">
            <div className="h-2.5 flex-1 rounded-r bg-sunken" aria-hidden="true">
              <div className="h-full rounded-r bg-brand" style={{ width: `${percent}%` }} />
            </div>
            <div className="w-[92px] shrink-0 whitespace-nowrap text-right text-sm tabular-nums">
              <span className="font-semibold">{percent}%</span>
              <span className="text-ink-3"> ({option.count})</span>
            </div>
          </div>
        </li>
      );
    })}
  </ul>
);

const BranchTable: FC<{ question: PollQuestionResult; groups: PollGroup[] }> = ({ question, groups }) => {
  const { t } = useI18n();
  const groupName = useGroupName();
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">{t('polls.mod.byBranch')}, %</h3>
      <div className="overflow-x-auto rounded-control border border-line">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t('polls.mod.option')}</th>
              {groups.map((group, index) => (
                <th key={index} className="!whitespace-normal !text-right">
                  {groupName(group)} <span className="font-normal text-ink-3">({question.group_answered?.[index] ?? 0})</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {question.options.map((option, row) => (
              <tr key={row}>
                <td>{option.text}</td>
                {option.groups.map((count, index) => (
                  <td key={index} className="text-right tabular-nums">{share(count, question.group_answered?.[index] ?? 0) ?? '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPollPage;
