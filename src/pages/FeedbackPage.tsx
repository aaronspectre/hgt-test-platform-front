import type { FC, FormEvent } from 'react';
import { useState } from 'react';
import { HandThumbDownIcon, HandThumbUpIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../i18n';
import { FEEDBACK_TEXT_MAX_LENGTH, useFeedbackAllowance, useSendFeedback, type FeedbackKind } from '../api/feedback';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { EmptyBlock, ErrorBlock, LoadingBlock, Notice, Page, Spinner } from '../components/ui';
import { formatDateTime } from '../utils/format';

const KINDS = [
  { kind: 'good', icon: HandThumbUpIcon, chosen: 'border-ok bg-ok-soft text-ok' },
  { kind: 'bad', icon: HandThumbDownIcon, chosen: 'border-bad bg-bad-soft text-bad' },
] as const;

/** A review of the platform: good or bad, and why. Moderators see who wrote it. */
const FeedbackPage: FC = () => {
  const { t } = useI18n();
  const { data: me } = useUsersMeRetrieve();
  const allowance = useFeedbackAllowance();
  const send = useSendFeedback();
  const [kind, setKind] = useState<FeedbackKind | null>(null);
  const [text, setText] = useState('');
  // After a try to send, what is missing is marked
  const [checked, setChecked] = useState(false);

  const textMissing = kind === 'bad' && !text.trim();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setChecked(true);
    if (!kind || textMissing || send.isPending) return;
    send.mutate({ kind, text: text.trim() }, {
      onSuccess: () => { setKind(null); setText(''); setChecked(false); },
    });
  };

  const left = allowance.data?.left ?? 0;
  const limitText = allowance.data?.back_at ? t('feedback.limit', { time: formatDateTime(allowance.data.back_at) }) : undefined;

  const content = () => {
    if (me?.is_readonly) return <div className="panel"><EmptyBlock title={t('feedback.readOnly')} /></div>;
    if (allowance.isLoading) return <div className="panel"><LoadingBlock /></div>;
    if (!allowance.data) return <div className="panel"><ErrorBlock onRetry={() => allowance.refetch()} /></div>;
    if (send.isSuccess) {
      return (
        <div className="panel" role="status">
          <EmptyBlock title={t('feedback.thanks')} description={limitText}
            action={left > 0 && <button type="button" className="btn btn-outline" onClick={() => send.reset()}>{t('feedback.another')}</button>} />
        </div>
      );
    }
    // What was typed when the limit turned out to be reached stays on the page
    if (left === 0 && !text) return <div className="panel"><EmptyBlock title={limitText ?? ''} /></div>;

    return (
      <form className="panel space-y-6 px-5 py-6 md:px-7" noValidate onSubmit={submit}>
        <fieldset>
          <legend className="text-[18px] font-semibold leading-snug">{t('feedback.question')}</legend>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {KINDS.map(({ kind: value, icon: Icon, chosen }) => (
              <label key={value}
                className={`flex h-16 cursor-pointer items-center justify-center gap-3 rounded-control border text-[17px] font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${kind === value
                  ? chosen
                  : 'border-line text-ink-2 hover:border-line-strong hover:bg-sunken/50'}`}>
                <input type="radio" name="feedback-kind" className="sr-only" checked={kind === value} onChange={() => setKind(value)} />
                <Icon className="h-6 w-6" aria-hidden="true" />
                {t(`feedback.${value}`)}
              </label>
            ))}
          </div>
          {checked && !kind && <p className="field-error mt-2" role="alert">{t('feedback.chooseKind')}</p>}
        </fieldset>

        {kind && (
          <div>
            <label htmlFor="feedback-text" className="field-label">{t(kind === 'good' ? 'feedback.textGood' : 'feedback.textBad')}</label>
            <textarea id="feedback-text" className="input min-h-[130px]" rows={5} maxLength={FEEDBACK_TEXT_MAX_LENGTH}
              aria-invalid={checked && textMissing} value={text} onChange={(event) => setText(event.target.value)} />
            {checked && textMissing && <p className="field-error" role="alert">{t('feedback.textNeeded')}</p>}
          </div>
        )}

        {left === 0 ? <Notice tone="warn">{limitText}</Notice>
          : send.isError && <Notice tone="bad">{t('feedback.failed')}</Notice>}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="submit" className="btn btn-primary btn-xl" disabled={send.isPending || left === 0}>
            {send.isPending && <Spinner className="h-4 w-4" />}
            {t(send.isPending ? 'feedback.sending' : 'feedback.send')}
          </button>
          {left > 0 && <span className="text-[13px] tabular-nums text-ink-3">{t('feedback.left', { n: left })}</span>}
        </div>
      </form>
    );
  };

  return (
    <Page hero title={t('feedback.title')} subtitle={t('feedback.named')}>
      <div className="max-w-[720px]">{content()}</div>
    </Page>
  );
};

export default FeedbackPage;
