import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../i18n';
import { useDisconnectTelegram, useTelegram, useTelegramAddress } from '../api/telegram';
import { Notice, QrCode, Spinner } from './ui';

/**
 * The person's Telegram, in the profile drawer. Connecting: the server gives an address of the
 * bot with a code, the person opens it (on the phone by the QR code) and presses Start, and
 * this asks the server every few seconds whether they have.
 */
export const ConnectTelegram: FC<{ canChange: boolean }> = ({ canChange }) => {
  const { t, lang } = useI18n();
  const address = useTelegramAddress();
  const disconnect = useDisconnectTelegram();
  const [isExpired, setIsExpired] = useState(false);
  const isWaiting = !!address.data && !isExpired;
  const { data: telegram } = useTelegram(isWaiting);
  const isLinked = !!telegram?.linked;

  const expiresAt = address.data?.expires_at;
  useEffect(() => {
    if (!expiresAt) return;
    const timer = setTimeout(() => setIsExpired(true), new Date(expiresAt).getTime() - Date.now());
    return () => clearTimeout(timer);
  }, [expiresAt]);

  // Connected: the code is used
  const { reset } = address;
  useEffect(() => {
    if (isLinked) reset();
  }, [isLinked, reset]);

  if (!telegram?.available || (!isLinked && !canChange)) return null;

  const connect = () => {
    setIsExpired(false);
    address.mutate(lang);
  };

  const content = () => {
    if (isLinked) {
      return (
        <>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="tag tag-ok shrink-0">{t('telegram.connected')}</span>
              <span className="min-w-0 break-words text-sm">{telegram.name}</span>
            </div>
            {canChange && (
              <button type="button" className="btn btn-outline btn-sm" disabled={disconnect.isPending} onClick={() => disconnect.mutate()}>
                {t('telegram.disconnect')}
              </button>
            )}
          </div>
          {disconnect.isError && <Notice tone="bad" className="mt-3">{t('telegram.disconnectFailed')}</Notice>}
        </>
      );
    }
    if (isWaiting && address.data) {
      return (
        <div className="mt-4">
          <QrCode qr={address.data.qr} label={t('telegram.qr')} className="mx-auto w-44" />
          <p className="mt-4 text-sm text-ink-2">{t('telegram.scan')}</p>
          <a href={address.data.url} target="_blank" rel="noopener noreferrer" className="btn btn-brand mt-4 w-full">
            <PaperAirplaneIcon className="h-4 w-4" aria-hidden="true" />{t('telegram.open')}
          </a>
          <p className="mt-3 flex items-center justify-center gap-2 text-[13px] text-ink-3" role="status">
            <Spinner className="h-4 w-4" />{t('telegram.waiting')}
          </p>
        </div>
      );
    }
    return (
      <>
        {isExpired && <Notice tone="warn" className="mt-3">{t('telegram.expired')}</Notice>}
        {address.isError && <Notice tone="bad" className="mt-3">{t('telegram.failed')}</Notice>}
        <button type="button" className="btn btn-outline mt-4 w-full" disabled={address.isPending} onClick={connect}>
          {address.isPending ? <Spinner className="h-4 w-4" /> : <PaperAirplaneIcon className="h-4 w-4" aria-hidden="true" />}
          {t('telegram.connect')}
        </button>
      </>
    );
  };

  return (
    <section className="pt-5" aria-labelledby="telegram-title">
      <h3 id="telegram-title" className="text-[15px] font-semibold">Telegram</h3>
      <p className="mt-1 text-sm text-ink-2">{t('telegram.about')}</p>
      {content()}
    </section>
  );
};
