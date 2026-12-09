import type { FC, ReactNode } from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../../i18n';

export const Spinner: FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/** Loading placeholder that fills the content area of a page. */
export const LoadingBlock: FC<{ label?: string }> = ({ label }) => {
  const { t } = useI18n();
  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-3 text-ink-2" role="status">
      <Spinner />
      <span className="text-sm font-medium">{label ?? t('loading')}</span>
    </div>
  );
};

interface ErrorBlockProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

/** Shown when the data for a page could not be loaded. */
export const ErrorBlock: FC<ErrorBlockProps> = ({ title, description, onRetry }) => {
  const { t } = useI18n();
  return (
    <div className="mx-auto flex min-h-[40vh] max-w-md flex-col items-start justify-center px-4">
      <ExclamationTriangleIcon className="mb-3 h-7 w-7 text-bad" aria-hidden="true" />
      <h2 className="text-lg font-semibold">{title ?? t('error.connection')}</h2>
      <p className="mt-1 text-sm text-ink-2">{description ?? t('error.connectionDesc')}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-outline mt-4">{t('retry')}</button>
      )}
    </div>
  );
};

interface EmptyBlockProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

/** "Nothing here yet" inside a panel: plain words and, when it helps, the next step. */
export const EmptyBlock: FC<EmptyBlockProps> = ({ title, description, action }) => (
  <div className="px-5 py-10">
    <p className="font-semibold">{title}</p>
    {description && <p className="mt-1 max-w-[52ch] text-sm text-ink-2">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

type NoticeTone = 'info' | 'bad' | 'warn' | 'ok';

interface NoticeProps {
  tone?: NoticeTone;
  children: ReactNode;
  onDismiss?: () => void;
  className?: string;
}

const NOTICE_CLASS: Record<NoticeTone, string> = {
  info: '',
  bad: 'notice-bad',
  warn: 'notice-warn',
  ok: 'notice-ok',
};

export const Notice: FC<NoticeProps> = ({ tone = 'info', children, onDismiss, className = '' }) => {
  const { t } = useI18n();
  return (
    <div className={`notice ${NOTICE_CLASS[tone]} ${className}`} role={tone === 'bad' ? 'alert' : 'status'}>
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="-my-1 shrink-0 text-[13px] font-semibold underline underline-offset-2">
          {t('dismiss')}
        </button>
      )}
    </div>
  );
};
