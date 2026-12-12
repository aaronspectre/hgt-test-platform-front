import type { FC, ReactNode } from 'react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDownTrayIcon, ChevronRightIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { fetchCv, useApplication, useDecide, type ApplicationDetail, type Decision } from '../api/hiring';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { ErrorBlock, LoadingBlock, Modal, Notice, Page, Spinner } from '../components/ui';
import { APPLICATION_STATE_TAG, formatSize, isUndelivered } from '../utils/applications';
import { accessHours, type AccessUnit } from '../utils/candidateAccess';
import { formatDate, formatDateTime } from '../utils/format';
import { saveBlob } from '../utils/saveBlob';

const LANGUAGES = { uz: "O'zbekcha", 'uz-cyrl': 'Ўзбекча', ru: 'Русский' };

/** One job application: who, the CV, the decision, and what came of it. */
const AdminApplicationPage: FC = () => {
  const { id } = useParams();
  const { t } = useI18n();
  const query = useApplication(id);
  const decide = useDecide(id);
  const { data: me } = useUsersMeRetrieve();
  const [asking, setAsking] = useState<'approve' | 'refuse' | null>(null);
  const application = query.data;
  const back = { to: '/admin/applications', label: t('hiring.title') };

  if (!application) {
    return <Page title={t('hiring.title')} back={back}>{query.isError ? <ErrorBlock onRetry={() => query.refetch()} /> : <LoadingBlock />}</Page>;
  }

  const send = (decision: Decision) => decide.mutate(decision, { onSettled: () => setAsking(null) });
  const code = (decide.error as { response?: { data?: { code?: string } } } | null)?.response?.data?.code;
  const canDecide = !me?.is_readonly;

  return (
    <Page title={application.name} back={back}
      actions={<span className={APPLICATION_STATE_TAG[application.state]}>{t(`hiring.state.${application.state}`)}</span>}>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <section className="panel">
          <dl className="divide-y divide-line">
            <Row label={t('apply.pinfl')}><span className="tabular-nums">{application.pinfl}</span></Row>
            <Row label={t('hiring.cv')}><CvButton application={application} /></Row>
            <Row label={t('hiring.received')}><span className="tabular-nums">{formatDateTime(application.created_at)}</span></Row>
            <Row label={t('hiring.telegram')}>{application.telegram_name || '—'}</Row>
            <Row label={t('hiring.language')}>{LANGUAGES[application.language]}</Row>
            {application.earlier.length > 0 && (
              <Row label={t('hiring.earlier')}>
                <ul className="space-y-1.5">
                  {application.earlier.map((earlier) => (
                    <li key={earlier.id}>
                      <Link to={`/admin/applications/${earlier.id}`} className="font-medium tabular-nums text-brand hover:underline">{formatDate(earlier.created_at)}</Link>
                      <span className="ml-3 text-ink-2">{t(`hiring.state.${earlier.state}`)}</span>
                    </li>
                  ))}
                </ul>
              </Row>
            )}
          </dl>
        </section>

        <div className="space-y-6">
          <section className="panel">
            <div className="panel-head"><h2 className="panel-title">{t('hiring.decision')}</h2></div>
            <div className="space-y-4 p-5">
              {decide.isError && (
                <Notice tone="bad">
                  {t(code === 'employee' ? 'hiring.isEmployee' : code === 'access_open' ? 'hiring.accessAlreadyOpen'
                    : code && ['decided', 'being_sent', 'access_over'].includes(code) ? `hiring.error.${code}` : 'hiring.error.failed')}
                </Notice>
              )}
              {application.state === 'new'
                ? <Undecided application={application} canDecide={canDecide} onAsk={setAsking} />
                : <Decided application={application} canDecide={canDecide} isSending={decide.isPending} onSendAgain={() => send({ action: 'send-again' })} />}
            </div>
          </section>

          {application.state === 'approved' && <Results application={application} />}
        </div>
      </div>

      {asking === 'approve' && (
        <ApproveModal name={application.name} isSending={decide.isPending} onClose={() => setAsking(null)}
          onApprove={(hours) => send({ action: 'approve', access_hours: hours })} />
      )}
      <ConfirmationModal isOpen={asking === 'refuse'} tone="danger" title={t('hiring.refuseTitle')}
        message={t('hiring.refuseText', { name: application.name })} confirmText={t('hiring.refuse')} cancelText={t('cancel')}
        isLoading={decide.isPending} onClose={() => setAsking(null)} onConfirm={() => send({ action: 'refuse' })} />
    </Page>
  );
};

const Row: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div className="grid gap-x-4 gap-y-1 px-5 py-3.5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
    <dt className="text-sm text-ink-3">{label}</dt>
    <dd className="min-w-0 break-words text-[15px]">{children}</dd>
  </div>
);

const CvButton: FC<{ application: ApplicationDetail }> = ({ application }) => {
  const { t } = useI18n();
  const [state, setState] = useState<'idle' | 'loading' | 'failed'>('idle');
  if (application.cv_size === null) return <span className="text-bad">{t('hiring.cvMissing')}</span>;
  const download = async () => {
    setState('loading');
    try {
      saveBlob(await fetchCv(application.id), `${application.name}.${application.cv_kind}`);
      setState('idle');
    } catch {
      setState('failed');
    }
  };
  return (
    <>
      <button type="button" className="btn btn-outline btn-sm" disabled={state === 'loading'} onClick={download}>
        {state === 'loading' ? <Spinner className="h-4 w-4" /> : <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />}
        {t('hiring.cvDownload', { kind: application.cv_kind.toUpperCase(), size: formatSize(application.cv_size) })}
      </button>
      {state === 'failed' && <p className="field-error" role="alert">{t('hiring.cvFailed')}</p>}
    </>
  );
};

const Undecided: FC<{ application: ApplicationDetail; canDecide: boolean; onAsk: (what: 'approve' | 'refuse') => void }> = ({ application, canDecide, onAsk }) => {
  const { t } = useI18n();
  const blocked = application.is_employee ? 'hiring.isEmployee' : application.access_open ? 'hiring.accessAlreadyOpen' : null;
  return (
    <>
      {blocked ? <Notice tone="warn">{t(blocked)}</Notice> : <p className="text-[15px] leading-relaxed text-ink-2">{t('hiring.decisionHint')}</p>}
      {canDecide && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-brand" disabled={!!blocked} onClick={() => onAsk('approve')}>{t('hiring.approve')}</button>
          <button type="button" className="btn btn-danger" onClick={() => onAsk('refuse')}>{t('hiring.refuse')}</button>
        </div>
      )}
    </>
  );
};

interface DecidedProps {
  application: ApplicationDetail;
  canDecide: boolean;
  isSending: boolean;
  onSendAgain: () => void;
}

const Decided: FC<DecidedProps> = ({ application, canDecide, isSending, onSendAgain }) => {
  const { t } = useI18n();
  const undelivered = isUndelivered(application.message);
  return (
    <>
      <dl className="space-y-3 text-[15px]">
        <div>
          <dt className="small-label">{t(`hiring.state.${application.state}`)}</dt>
          <dd className="mt-0.5 tabular-nums">{t('hiring.decidedBy', { name: application.decided_by ?? '—', date: formatDateTime(application.decided_at) })}</dd>
        </div>
        {application.access_until && (
          <div>
            <dt className="small-label">{t('hiring.accessUntil')}</dt>
            <dd className="mt-0.5 tabular-nums">
              {formatDateTime(application.access_until)}
              {/* Closed before its time: the end of the candidate's test closes it, or a moderator */}
              {!application.access_open && (
                <span className="ml-2 text-ink-3">
                  {t(new Date(application.access_until).getTime() > Date.now() ? 'hiring.accessClosedEarly' : 'hiring.accessOver')}
                </span>
              )}
            </dd>
          </div>
        )}
        {application.message && (
          <div>
            <dt className="small-label">{t('hiring.message')}</dt>
            <dd className={`mt-0.5 ${undelivered ? 'font-medium text-bad' : ''}`} aria-live="polite">{t(`hiring.message.${application.message}`)}</dd>
          </div>
        )}
      </dl>
      {canDecide && application.state === 'approved' && application.access_open && application.message !== 'sending' && (
        <div>
          <button type="button" className={`btn ${undelivered ? 'btn-brand' : 'btn-outline'}`} disabled={isSending} onClick={onSendAgain}>
            {isSending && <Spinner className="h-4 w-4" />}{t('hiring.sendAgain')}
          </button>
          <p className="field-hint">{t('hiring.sendAgainHint')}</p>
        </div>
      )}
    </>
  );
};

/** The tests taken with this access; each opens the session's page (violations, recording). */
const Results: FC<{ application: ApplicationDetail }> = ({ application }) => {
  const { t } = useI18n();
  return (
    <section className="panel overflow-hidden">
      <div className="panel-head"><h2 className="panel-title">{t('hiring.results')}</h2></div>
      {application.results.length === 0 ? <p className="px-5 py-4 text-[15px] text-ink-2">{t('hiring.resultsEmpty')}</p> : (
        <ul className="divide-y divide-line">
          {application.results.map((result) => (
            <li key={result.id} className="group relative flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-sunken/60">
              <div className="min-w-0 flex-1">
                <Link to={`/session/${result.id}`} className="font-medium leading-snug after:absolute after:inset-0 after:content-[''] group-hover:text-brand">{result.title}</Link>
                <p className="mt-0.5 text-[13px] tabular-nums text-ink-3">{formatDateTime(result.started_at)}</p>
              </div>
              {result.score === null ? <span className="tag tag-info">{t('hiring.running')}</span> : (
                <>
                  <span className="font-display text-xl font-semibold tabular-nums">{result.score}%</span>
                  <span className={result.is_passed ? 'tag tag-ok' : 'tag tag-bad'}>{t(result.is_passed ? 'hiring.passed' : 'hiring.notPassed')}</span>
                </>
              )}
              <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink-3 group-hover:text-brand" aria-hidden="true" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const ApproveModal: FC<{ name: string; isSending: boolean; onClose: () => void; onApprove: (hours: number) => void }> = ({ name, isSending, onClose, onApprove }) => {
  const { t } = useI18n();
  const [amount, setAmount] = useState('3');
  const [unit, setUnit] = useState<AccessUnit>('days');
  const hours = accessHours(amount, unit);
  return (
    <Modal isOpen onClose={isSending ? undefined : onClose} title={t('hiring.approveTitle')}
      footer={
        <>
          <button type="button" className="btn btn-outline" disabled={isSending} onClick={onClose}>{t('cancel')}</button>
          <button type="submit" form="approve-form" className="btn btn-brand" disabled={isSending || !hours}>
            {isSending && <Spinner className="h-4 w-4" />}{t('hiring.approve')}
          </button>
        </>
      }>
      <form id="approve-form" onSubmit={(event) => { event.preventDefault(); if (hours) onApprove(hours); }}>
        <p className="mb-4 font-medium">{name}</p>
        <label htmlFor="approve-access" className="field-label">{t('mod.candidate.access')}</label>
        <div className="flex gap-2">
          <input id="approve-access" className="input w-28 tabular-nums" inputMode="numeric" autoComplete="off" autoFocus
            value={amount} onChange={(event) => setAmount(event.target.value)} aria-invalid={!hours} aria-describedby="approve-access-note" />
          <select className="input w-auto" aria-label={t('mod.candidate.access')} value={unit} onChange={(event) => setUnit(event.target.value as AccessUnit)}>
            <option value="hours">{t('mod.candidate.unitHours')}</option>
            <option value="days">{t('mod.candidate.unitDays')}</option>
          </select>
        </div>
        <p id="approve-access-note" className={hours ? 'field-hint' : 'field-error'}>
          {hours ? t('mod.candidate.accessHint', { date: formatDateTime(new Date(Date.now() + hours * 3600_000).toISOString()) }) : t('mod.candidate.accessInvalid')}
        </p>
      </form>
    </Modal>
  );
};

export default AdminApplicationPage;
