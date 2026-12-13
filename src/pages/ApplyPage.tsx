import type { FC, ReactNode } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckIcon, DocumentArrowUpIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../i18n';
import { applyRefusal, fetchStanding, sendApplication, type Standing } from '../api/hiring';
import { ErrorBlock, LoadingBlock, Notice, Rise, Spinner } from '../components/ui';
import { formatDate, formatDateTime } from '../utils/format';
import { canCloseTelegram, closeTelegram, confirmClosing, setUpTelegram, telegramInitData } from '../utils/telegram';

const CV_MAX_BYTES = 10 * 1024 * 1024;
const CV_TYPES = '.pdf,.docx,.jpg,.jpeg,.png,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png';

type Field = 'name' | 'pinfl' | 'cv' | 'consent';

/** The job application. The company's bot opens it inside Telegram, which says who is applying. */
const ApplyPage: FC = () => {
  const { t, setLang } = useI18n();
  const [params] = useSearchParams();
  const asked = params.get('lang');
  const initData = telegramInitData();
  const [standing, setStanding] = useState<Standing | null>(null);
  const [problem, setProblem] = useState<'outside' | 'expired' | 'failed' | null>(initData ? null : 'outside');

  // The bot's button carries the language chosen in the chat
  useEffect(() => { if (asked === 'uz' || asked === 'uz-cyrl' || asked === 'ru') setLang(asked); }, [asked, setLang]);
  useEffect(setUpTelegram, []);

  const load = useCallback(() => {
    if (!initData) return;
    setProblem(null);
    fetchStanding(initData).then(setStanding).catch((error: unknown) => {
      const code = applyRefusal(error)?.code;
      setProblem(code === 'telegram_expired' ? 'expired' : code ? 'outside' : 'failed');
    });
  }, [initData]);
  useEffect(load, [load]);

  let content: ReactNode;
  if (problem === 'outside') content = <Said title={t('apply.outsideTitle')} text={t('apply.outsideText')} />;
  else if (problem === 'expired') content = <Said title={t('apply.title')} text={t('apply.expired')} />;
  else if (problem === 'failed') content = <ErrorBlock onRetry={load} />;
  else if (!standing) content = <LoadingBlock />;
  else if (standing.state === 'new') content = <Said done title={t('apply.newTitle')} text={t('apply.newText')} />;
  else if (standing.state === 'approved') {
    content = <Said done title={t('apply.approvedTitle')} text={t('apply.approvedText', { date: formatDateTime(standing.until) })} />;
  } else if (standing.state === 'tested') {
    content = <Said done title={t('apply.testedTitle')} text={t('apply.testedText', { date: formatDateTime(standing.until) })} />;
  } else content = <Form initData={initData} standing={standing} onStanding={setStanding} onExpired={() => setProblem('expired')} />;

  return <div className="mx-auto w-full max-w-[560px] px-4 pb-12 pt-6 sm:pt-10">{content}</div>;
};

/** A page that only says something. */
const Said: FC<{ title: string; text: string; done?: boolean }> = ({ title, text, done = false }) => {
  const { t } = useI18n();
  return (
    <Rise>
      <div className="panel px-6 py-10 text-center">
        {done && (
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-ok-soft text-ok">
            <CheckIcon className="h-9 w-9" aria-hidden="true" />
          </span>
        )}
        <h1 className="font-display text-[26px] font-semibold leading-tight">{title}</h1>
        <p className="mt-3 leading-relaxed text-ink-2">{text}</p>
        {canCloseTelegram() && (
          <button type="button" className="btn btn-outline mt-7 w-full" onClick={closeTelegram}>{t('apply.close')}</button>
        )}
      </div>
    </Rise>
  );
};

interface FormProps {
  initData: string;
  standing: Standing;
  onStanding: (standing: Standing) => void;
  onExpired: () => void;
}

const Form: FC<FormProps> = ({ initData, standing, onStanding, onExpired }) => {
  const { t, lang } = useI18n();
  const [name, setName] = useState('');
  const [pinfl, setPinfl] = useState('');
  const [cv, setCv] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [refusal, setRefusal] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sending = progress !== null;

  useEffect(() => {
    confirmClosing(!!(name || pinfl || cv));
    return () => confirmClosing(false);
  }, [name, pinfl, cv]);

  const clear = (field: Field) => setErrors((now) => ({ ...now, [field]: undefined }));

  const show = (found: Partial<Record<Field, string>>) => {
    setErrors(found);
    const first = (['name', 'pinfl', 'cv', 'consent'] as Field[]).find((field) => found[field]);
    formRef.current?.querySelector<HTMLElement>(`#apply-${first}`)?.focus();
  };

  const submit = async () => {
    const found: Partial<Record<Field, string>> = {};
    if (name.trim().length < 3) found.name = t('apply.nameError');
    if (!/^[0-9]{14}$/.test(pinfl)) found.pinfl = t('apply.pinflError');
    if (!cv) found.cv = t('apply.cvMissing');
    else if (cv.size > CV_MAX_BYTES) found.cv = t('apply.cvTooLarge');
    if (!consent) found.consent = t('apply.consentError');
    setRefusal(null);
    show(found);
    if (!cv || Object.keys(found).length > 0) return;

    setProgress(0);
    try {
      onStanding(await sendApplication(initData, { name: name.trim(), pinfl, language: lang, cv }, setProgress));
    } catch (error) {
      const refused = applyRefusal(error);
      if (refused?.code === 'telegram_expired' || refused?.code === 'telegram_invalid') onExpired();
      // Sent from another window meanwhile, or the access is open: that page says it better
      else if (refused?.code === 'already_new') onStanding({ state: 'new', until: null });
      else if (refused?.code === 'already_approved') onStanding({ state: 'approved', until: refused.until ?? null });
      else if (refused?.code === 'already_tested') onStanding({ state: 'tested', until: refused.until ?? null });
      else if (refused?.code === 'already_refused') setRefusal(t('apply.refusedText', { date: formatDate(refused.until) }));
      else if (refused?.code === 'too_large') show({ cv: t('apply.cvTooLarge') });
      else if (refused?.code === 'invalid') {
        const codes = refused.fields ?? {};
        show({
          name: codes.name && t('apply.nameError'),
          pinfl: codes.pinfl && t('apply.pinflError'),
          cv: codes.cv && t(codes.cv === 'too_large' ? 'apply.cvTooLarge' : 'apply.cvWrongType'),
          consent: codes.consent && t('apply.consentError'),
        });
      } else {
        const known = refused && ['not_now', 'too_many_tries', 'busy'].includes(refused.code);
        setRefusal(t(`apply.error.${known ? refused.code : 'failed'}`));
      }
      setProgress(null);
    }
  };

  const note = (field: Field, hint?: string) => errors[field]
    ? <p id={`apply-${field}-note`} className="field-error">{errors[field]}</p>
    : hint ? <p id={`apply-${field}-note`} className="field-hint">{hint}</p> : null;

  return (
    <Rise>
      <h1 className="display-title">{t('apply.title')}</h1>
      <p className="mt-2 leading-relaxed text-ink-2">{t('apply.lead')}</p>
      {standing.state === 'refused' && (
        <Notice tone="warn" className="mt-5">{t('apply.refusedText', { date: formatDate(standing.until) })}</Notice>
      )}

      <form ref={formRef} noValidate className="panel mt-6 space-y-5 p-5" onSubmit={(event) => { event.preventDefault(); if (!sending) submit(); }}>
        <div>
          <label htmlFor="apply-name" className="field-label">{t('apply.name')}</label>
          <input id="apply-name" className="input" autoComplete="name" maxLength={255} value={name} disabled={sending}
            aria-invalid={!!errors.name} aria-describedby="apply-name-note"
            onChange={(event) => { setName(event.target.value); clear('name'); }} />
          {note('name')}
        </div>

        <div>
          <label htmlFor="apply-pinfl" className="field-label">{t('apply.pinfl')}</label>
          <input id="apply-pinfl" className="input tabular-nums tracking-[0.06em]" inputMode="numeric" autoComplete="off" value={pinfl} disabled={sending}
            aria-invalid={!!errors.pinfl} aria-describedby="apply-pinfl-note"
            onChange={(event) => { setPinfl(event.target.value.replace(/\D/g, '').slice(0, 14)); clear('pinfl'); }} />
          {note('pinfl', t('apply.pinflHint'))}
        </div>

        <div>
          <span className="field-label" id="apply-cv-label">{t('apply.cv')}</span>
          {/* The whole box opens the phone's file list */}
          <label className={`flex cursor-pointer items-center gap-4 rounded-[14px] border-2 border-dashed px-4 py-4 transition-colors focus-within:border-flame ${errors.cv ? 'border-bad' : cv ? 'border-ok/50 bg-ok-soft' : 'border-line-strong hover:border-flame/60'}`}>
            <DocumentArrowUpIcon className={`h-8 w-8 shrink-0 ${cv ? 'text-ok' : 'text-ink-3'}`} aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{cv ? cv.name : t('apply.cvChoose')}</span>
              {cv && <span className="text-[13px] text-ink-2">{t('apply.cvChange')}</span>}
            </span>
            <input id="apply-cv" type="file" className="sr-only" accept={CV_TYPES} disabled={sending}
              aria-labelledby="apply-cv-label" aria-invalid={!!errors.cv} aria-describedby="apply-cv-note"
              onChange={(event) => { const file = event.target.files?.[0]; if (file) { setCv(file); clear('cv'); } }} />
          </label>
          {note('cv', t('apply.cvHint'))}
        </div>

        <div>
          <section aria-labelledby="apply-reminder-title" className="mb-4 rounded-[14px] bg-sunken px-4 py-3.5 text-[13px] leading-relaxed text-ink-2">
            <h2 id="apply-reminder-title" className="font-semibold text-ink">{t('apply.reminderTitle')}</h2>
            <p className="mt-1">{t('apply.reminder')}</p>
          </section>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
            <input id="apply-consent" type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-flame" checked={consent} disabled={sending}
              aria-invalid={!!errors.consent} aria-describedby="apply-consent-note"
              onChange={(event) => { setConsent(event.target.checked); clear('consent'); }} />
            <span>{t('apply.consent')}</span>
          </label>
          {note('consent')}
        </div>

        {refusal && <div role="alert"><Notice tone="bad">{refusal}</Notice></div>}
        <button type="submit" className="btn btn-primary btn-xl w-full" disabled={sending}>
          {sending && <Spinner className="h-5 w-5" />}
          {sending ? t('apply.sending', { n: Math.round(100 * progress) }) : t('apply.send')}
        </button>
      </form>
    </Rise>
  );
};

export default ApplyPage;
