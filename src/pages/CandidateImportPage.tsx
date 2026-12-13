import type { FC, FormEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDownTrayIcon, DocumentArrowUpIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../i18n';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { MODERATOR_USERS_KEY } from '../api/moderator';
import {
  fetchCandidateSample,
  fetchLeftOutRows,
  importErrors,
  importRunning,
  sendCandidateFile,
  useCandidateImport,
  useCandidateImports,
  type CandidateImport,
  type ImportKind,
} from '../api/candidateImports';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { EmptyBlock, ErrorBlock, LoadingBlock, Notice, Page, Spinner } from '../components/ui';
import { accessHours, type AccessUnit } from '../utils/candidateAccess';
import { formatDateTime } from '../utils/format';
import { saveBlob } from '../utils/saveBlob';

// Candidates from an Excel file (owner, 2026-12-13): open the access of up to 50 000 people
// at once, all with the password and the time chosen here, or end it for every PINFL of a file.
// The server reads the file when it arrives and refuses one it cannot import at all; the rows
// are applied in the background, and rows it could not apply are listed at the end.

const MAX_ROWS = 50_000;
const KINDS: ImportKind[] = ['open', 'end'];

/** "50 000": the site's languages group digits with a space */
const count = (n: number) => n.toLocaleString('ru-RU');

type Errors = Partial<Record<'file' | 'password' | 'access' | 'root', string>>;

const CandidateImportPage: FC = () => {
  const { t } = useI18n();
  const { data: me } = useUsersMeRetrieve();
  const [jobId, setJobId] = useState<number | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const show = (id: number | null) => {
    setJobId(id);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (me?.is_readonly) {
    return (
      <Page title={t('imp.title')} back={{ to: '/admin/employees', label: t('nav.employees') }}>
        <Notice tone="info">{t('mod.readOnlyHint')}</Notice>
      </Page>
    );
  }

  return (
    <Page
      title={t('imp.title')}
      subtitle={t('imp.subtitle', { limit: count(MAX_ROWS) })}
      back={{ to: '/admin/employees', label: t('nav.employees') }}
    >
      <div ref={top} className="scroll-mt-24 space-y-6">
        {jobId === null
          ? <ImportForm onSent={(job) => show(job.id)} />
          : <ImportResult id={jobId} onAnother={() => show(null)} />}
        <RecentImports current={jobId} onOpen={show} />
      </div>
    </Page>
  );
};

// ---- The form

const ImportForm: FC<{ onSent: (job: CandidateImport) => void }> = ({ onSent }) => {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const ids = useId();
  const [kind, setKind] = useState<ImportKind>('open');
  const [file, setFile] = useState<File | null>(null);
  const [accessAmount, setAccessAmount] = useState('1');
  const [accessUnit, setAccessUnit] = useState<AccessUnit>('days');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [uploaded, setUploaded] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [sampleBusy, setSampleBusy] = useState(false);

  const opening = kind === 'open';
  const hours = accessHours(accessAmount, accessUnit);
  const accessEnd = hours ? formatDateTime(new Date(Date.now() + hours * 3600_000).toISOString()) : null;
  const clear = (field: keyof Errors) => setErrors((now) => ({ ...now, [field]: undefined, root: undefined }));

  const check = (): boolean => {
    const found: Errors = {};
    if (!file) found.file = t('imp.fileRequired');
    if (opening && hours === null) found.access = t('mod.candidate.accessInvalid');
    if (opening && !password.trim()) found.password = t('auth.passwordRequired');
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const send = async () => {
    if (!file) return;
    setConfirming(false);
    setSending(true);
    setUploaded(0);
    try {
      const job = await sendCandidateFile(
        { kind, file, password: password.trim(), accessHours: hours ?? undefined },
        setUploaded,
      );
      queryClient.invalidateQueries({ queryKey: ['candidate-imports', 'list'] });
      onSent(job);
    } catch (error) {
      const reasons = importErrors(error);
      if (reasons?.file || reasons?.password || reasons?.access_hours) {
        setErrors({ file: reasons.file, password: reasons.password, access: reasons.access_hours });
      } else {
        setErrors({ root: reasons?.detail ?? reasons?.kind ?? t('imp.sendFailed') });
      }
    } finally {
      setSending(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!check()) return;
    // Ending is asked once more: everybody in the file is signed out
    if (opening) void send();
    else setConfirming(true);
  };

  const downloadSample = async () => {
    setSampleBusy(true);
    try {
      saveBlob(await fetchCandidateSample(kind), opening ? 'candidates_sample.xlsx' : 'candidates_end_access_sample.xlsx');
    } catch {
      setErrors((now) => ({ ...now, root: t('imp.sampleFailed') }));
    } finally {
      setSampleBusy(false);
    }
  };

  const fieldNote = (field: keyof Errors, id: string, hint?: string) => (errors[field]
    ? <p id={id} className="field-error">{errors[field]}</p>
    : hint ? <p id={id} className="field-hint">{hint}</p> : null);

  return (
    <form onSubmit={submit} noValidate autoComplete="off" className="panel max-w-[720px]">
      <div className="panel-head">
        <div role="group" aria-label={t('imp.kindLabel')} className="flex flex-wrap gap-1 rounded-control bg-sunken p-1">
          {KINDS.map((value) => (
            <button key={value} type="button" aria-pressed={kind === value} disabled={sending}
              onClick={() => { setKind(value); setErrors({}); }}
              className={`h-8 rounded-[7px] px-3 text-sm font-medium transition-colors ${kind === value ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink'}`}>
              {t(`imp.kind.${value}`)}
            </button>
          ))}
        </div>
        <button type="button" onClick={downloadSample} disabled={sampleBusy} className="btn btn-outline h-9 text-sm">
          {sampleBusy ? <Spinner className="h-4 w-4" /> : <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />}
          {t('imp.sample')}
        </button>
      </div>

      <div className="panel-body space-y-5">
        {errors.root && <Notice tone="bad">{errors.root}</Notice>}

        <div>
          <span className="field-label" id={`${ids}-file-label`}>{t('imp.file')}</span>
          <label className={`flex cursor-pointer items-center gap-4 rounded-[14px] border-2 border-dashed px-4 py-4 transition-colors focus-within:border-flame ${errors.file ? 'border-bad' : file ? 'border-ok/50 bg-ok-soft' : 'border-line-strong hover:border-flame/60'}`}>
            <DocumentArrowUpIcon className={`h-8 w-8 shrink-0 ${file ? 'text-ok' : 'text-ink-3'}`} aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{file ? file.name : t('imp.fileChoose')}</span>
              <span className="text-[13px] text-ink-2">{file ? t('imp.fileChange') : t('imp.fileColumns', { columns: opening ? 'pinfl, name' : 'pinfl' })}</span>
            </span>
            <input type="file" className="sr-only" disabled={sending}
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              aria-labelledby={`${ids}-file-label`} aria-invalid={!!errors.file} aria-describedby={`${ids}-file-note`}
              onChange={(event) => { const chosen = event.target.files?.[0]; if (chosen) { setFile(chosen); clear('file'); } event.target.value = ''; }} />
          </label>
          {fieldNote('file', `${ids}-file-note`, t(opening ? 'imp.fileHintOpen' : 'imp.fileHintEnd', { limit: count(MAX_ROWS) }))}
        </div>

        {opening && (
          <>
            <div>
              <label htmlFor={`${ids}-access`} className="field-label">{t('mod.candidate.access')}</label>
              <div className="flex gap-2">
                <input id={`${ids}-access`} type="text" inputMode="numeric" className="input w-28 tabular-nums" disabled={sending}
                  value={accessAmount} aria-invalid={!!errors.access} aria-describedby={`${ids}-access-note`}
                  onChange={(event) => { setAccessAmount(event.target.value); clear('access'); }} />
                <select value={accessUnit} aria-label={t('mod.candidate.access')} className="input w-auto" disabled={sending}
                  onChange={(event) => { setAccessUnit(event.target.value as AccessUnit); clear('access'); }}>
                  <option value="hours">{t('mod.candidate.unitHours')}</option>
                  <option value="days">{t('mod.candidate.unitDays')}</option>
                </select>
              </div>
              {fieldNote('access', `${ids}-access-note`, accessEnd ? t('imp.accessHint', { date: accessEnd }) : t('mod.candidate.accessInvalid'))}
            </div>

            <div>
              <label htmlFor={`${ids}-password`} className="field-label">{t('imp.password')}</label>
              <div className="relative">
                <input id={`${ids}-password`} type={showPassword ? 'text' : 'password'} className="input pr-11" disabled={sending}
                  autoComplete="new-password" spellCheck={false} maxLength={128}
                  value={password} aria-invalid={!!errors.password} aria-describedby={`${ids}-password-note`}
                  onChange={(event) => { setPassword(event.target.value); clear('password'); }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')} aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-3 hover:text-ink">
                  {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
              {fieldNote('password', `${ids}-password-note`, t('imp.passwordHint'))}
            </div>
          </>
        )}

        <Notice tone="warn">{t(opening ? 'imp.noteOpen' : 'imp.noteEnd')}</Notice>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-3.5">
        <button type="submit" disabled={sending} className={`btn min-w-[9rem] ${opening ? 'btn-primary' : 'btn-danger-solid'}`}>
          {sending && <Spinner className="h-4 w-4" />}
          {sending ? t('imp.sending') : t(opening ? 'imp.submitOpen' : 'imp.submitEnd')}
        </button>
        {sending && (
          <span className="text-sm text-ink-2 tabular-nums" role="status">
            {uploaded < 1 ? t('imp.uploading', { percent: Math.round(uploaded * 100) }) : t('imp.reading')}
          </span>
        )}
      </div>

      <ConfirmationModal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void send()}
        title={t('imp.confirmEndTitle')}
        message={t('imp.confirmEndMessage', { file: file?.name ?? '' })}
        confirmText={t('imp.submitEnd')}
        cancelText={t('cancel')}
        tone="danger"
      />
    </form>
  );
};

// ---- How it went

const ImportResult: FC<{ id: number; onAnother: () => void }> = ({ id, onAnother }) => {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { data: job, isLoading, refetch } = useCandidateImport(id);
  const [downloading, setDownloading] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const running = importRunning(job);

  // Once it is over, the employees list and the list below show what it did
  useEffect(() => {
    if (job && !running) {
      queryClient.invalidateQueries({ queryKey: [MODERATOR_USERS_KEY] });
      queryClient.invalidateQueries({ queryKey: ['candidate-imports', 'list'] });
    }
  }, [job, running, queryClient]);

  if (isLoading) return <section className="panel"><LoadingBlock /></section>;
  if (!job) return <section className="panel"><ErrorBlock onRetry={() => refetch()} /></section>;

  const opening = job.kind === 'open';
  const leftOut = job.left_out ?? [];
  const share = job.rows_to_apply ? job.rows_applied / job.rows_to_apply : 0;
  const stats: [string, number, string?][] = opening
    ? [[t('imp.created'), job.created, 'text-ok'], [t('imp.reopened'), job.reopened], [t('imp.leftOut'), job.left_out_count, job.left_out_count ? 'text-bad' : undefined]]
    : [[t('imp.ended'), job.ended, 'text-ok'], [t('imp.alreadyEnded'), job.already_ended], [t('imp.leftOut'), job.left_out_count, job.left_out_count ? 'text-bad' : undefined]];

  const download = async () => {
    setDownloading(true);
    setDownloadFailed(false);
    try {
      saveBlob(await fetchLeftOutRows(job.id), `candidates_left_out_${job.id}.xlsx`);
    } catch {
      setDownloadFailed(true);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="panel overflow-hidden" aria-labelledby="import-result-title" aria-busy={running}>
      <div className="panel-head">
        <div className="min-w-0">
          <h2 id="import-result-title" className="panel-title">{t(`imp.kind.${job.kind}`)}: <span className="break-all font-normal">{job.file_name}</span></h2>
          <p className="mt-0.5 text-[13px] text-ink-2">
            {t('imp.by', { name: job.created_by_name || '—', date: formatDateTime(job.created_at) })}
          </p>
        </div>
        <span className="small-label tabular-nums">{t('imp.rowsRead', { n: count(job.rows_read) })}</span>
      </div>

      <div className="panel-body space-y-5">
        {running ? (
          <div role="status">
            <p className="text-sm font-medium">
              {job.state === 'queued'
                ? t('imp.queued')
                : t('imp.applying', { done: count(job.rows_applied), total: count(job.rows_to_apply) })}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-sunken" role="progressbar"
              aria-label={t('imp.progress')} aria-valuemin={0} aria-valuemax={job.rows_to_apply} aria-valuenow={job.rows_applied}>
              <div className="h-full rounded-full bg-flame transition-[width] duration-500 ease-out" style={{ width: `${Math.max(2, share * 100)}%` }} />
            </div>
            <p className="mt-2 text-[13px] text-ink-2">{t('imp.canLeave')}</p>
          </div>
        ) : (
          <>
            {job.failed && (
              <Notice tone="bad">
                {t('imp.failed', { done: count(job.rows_applied), total: count(job.rows_to_apply) })}
              </Notice>
            )}
            <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-control border border-line bg-line">
              {stats.map(([label, value, tone]) => (
                <div key={label} className="flex flex-col justify-between bg-surface px-4 py-3.5">
                  <dt className="text-[13px] text-ink-2">{label}</dt>
                  <dd className={`mt-1 font-display text-2xl font-semibold tabular-nums sm:text-[28px] ${tone ?? ''}`}>{count(value)}</dd>
                </div>
              ))}
            </dl>
            {opening && job.access_until && (job.created > 0 || job.reopened > 0) && (
              <p className="text-sm">{t('imp.accessUntil', { date: formatDateTime(job.access_until) })}</p>
            )}
          </>
        )}
      </div>

      {!running && job.left_out_count > 0 && (
        <div className="border-t border-line">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
            <div className="min-w-0">
              <h3 className="font-semibold">{t('imp.leftOutTitle')}</h3>
              <p className="mt-0.5 text-[13px] text-ink-2">{t('imp.leftOutHint')}</p>
            </div>
            <button type="button" onClick={download} disabled={downloading} className="btn btn-outline h-9 text-sm">
              {downloading ? <Spinner className="h-4 w-4" /> : <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />}
              {t('imp.leftOutDownload')}
            </button>
          </div>
          {downloadFailed && <div className="px-5 pb-3"><Notice tone="bad">{t('imp.downloadFailed')}</Notice></div>}
          <div className="max-h-[28rem] overflow-auto border-t border-line">
            <table className="data-table">
              <thead className="sticky top-0 bg-surface">
                <tr>
                  <th className="!text-right">{t('imp.col.row')}</th>
                  <th>{t('auth.pinfl')}</th>
                  <th>{t('auth.fullName')}</th>
                  <th>{t('imp.col.why')}</th>
                </tr>
              </thead>
              <tbody>
                {leftOut.map((row) => (
                  <tr key={row.row}>
                    <td className="text-right tabular-nums text-ink-2">{row.row}</td>
                    <td className="whitespace-nowrap tabular-nums">{row.pinfl || '—'}</td>
                    <td className="max-w-[16rem] truncate" title={row.name}>{row.name || '—'}</td>
                    <td className="min-w-[14rem] text-ink-2">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {job.left_out_count > leftOut.length && (
            <p className="border-t border-line px-5 py-3 text-[13px] text-ink-2">
              {t('imp.leftOutMore', { shown: count(leftOut.length), total: count(job.left_out_count) })}
            </p>
          )}
        </div>
      )}

      {!running && (
        <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3.5">
          <button type="button" onClick={onAnother} className="btn btn-primary">{t('imp.another')}</button>
        </div>
      )}
    </section>
  );
};

// ---- The last imports

const RecentImports: FC<{ current: number | null; onOpen: (id: number) => void }> = ({ current, onOpen }) => {
  const { t } = useI18n();
  const { data, isLoading, refetch } = useCandidateImports();

  const summary = (job: CandidateImport) => {
    if (job.state === 'queued') return t('imp.queued');
    if (job.state === 'running') return t('imp.applying', { done: count(job.rows_applied), total: count(job.rows_to_apply) });
    const left = count(job.left_out_count);
    const text = job.kind === 'open'
      ? t('imp.sumOpen', { created: count(job.created), reopened: count(job.reopened), left })
      : t('imp.sumEnd', { ended: count(job.ended), already: count(job.already_ended), left });
    return job.failed ? `${t('imp.stopped')}. ${text}` : text;
  };

  return (
    <section className="panel overflow-hidden" aria-labelledby="recent-imports-title">
      <div className="panel-head">
        <h2 id="recent-imports-title" className="panel-title">{t('imp.recent')}</h2>
        <span className="small-label">{t('imp.recentKept')}</span>
      </div>
      {isLoading ? <LoadingBlock />
        : !data ? <ErrorBlock onRetry={() => refetch()} />
        : data.length === 0 ? <EmptyBlock title={t('imp.recentEmpty')} />
        : (
          <ul className="divide-y divide-line">
            {data.map((job) => (
              <li key={job.id} className={`flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-4 ${job.id === current ? 'bg-sunken/70' : ''}`}>
                <div className="min-w-0 sm:flex-1">
                  <p className="font-medium">
                    <span className={job.kind === 'open' ? 'text-ok' : 'text-bad'}>{t(`imp.kind.${job.kind}`)}</span>
                    <span className="text-ink-3"> / </span>
                    <span className="break-all">{job.file_name}</span>
                  </p>
                  <p className={`text-[13px] tabular-nums ${job.failed ? 'text-bad' : 'text-ink-2'}`}>{summary(job)}</p>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[13px] text-ink-2">
                    {t('imp.by', { name: job.created_by_name || '—', date: formatDateTime(job.created_at) })}
                  </p>
                  <button type="button" onClick={() => onOpen(job.id)} aria-current={job.id === current ? 'true' : undefined}
                    className="btn btn-outline h-8 shrink-0 text-[13px]">
                    {t('imp.open')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
};

export default CandidateImportPage;
