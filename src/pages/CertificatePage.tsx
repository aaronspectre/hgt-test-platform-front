import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ArrowDownTrayIcon } from '@heroicons/react/20/solid';
import { certificateDownloadUrl, certificateImageUrl, useCertificate } from '../api/certificate';
import { ErrorBlock, LoadingBlock, Notice, Page } from '../components/ui';
import { type LanguageCode, useI18n } from '../i18n';
import { formatLongDate } from '../utils/format';

const LANGUAGES: LanguageCode[] = ['uz', 'uz-cyrl', 'ru'];

/**
 * A passed test's certificate, public: the QR code on it and the link sent to 1C lead here.
 * The server draws it in the page's language; ?lang= in the link picks the language on arrival.
 */
const CertificatePage: FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { t, lang, setLang } = useI18n();
  const query = useCertificate(id, lang);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const requested = searchParams.get('lang') as LanguageCode | null;
    if (requested && LANGUAGES.includes(requested)) setLang(requested);
  }, [searchParams, setLang]);

  // A new language is a new picture
  useEffect(() => setImageFailed(false), [id, lang]);

  if (query.isLoading) return <LoadingBlock />;

  const status = (query.error as { response?: { status?: number } } | null)?.response?.status;
  if (!id || status === 404) {
    return <ErrorBlock title={t('certificate.notFound')} description={t('certificate.notFoundMessage')} />;
  }
  if (query.isError || !query.data) {
    return <ErrorBlock onRetry={() => query.refetch()} />;
  }

  const certificate = query.data;
  const issued = certificate.completed_at ? formatLongDate(certificate.completed_at, lang) : '';

  return (
    <Page
      eyebrow={t('certificate.numbered', { number: certificate.number })}
      title={certificate.user_name}
      subtitle={
        <>
          {t('certificate.passedTest', { test: certificate.survey_title })}
          {issued && <> · {t('certificate.issuedOn', { date: issued })}</>}
        </>
      }
      actions={
        <a href={certificateDownloadUrl(id, lang)} className="btn btn-primary" download>
          <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
          {t('certificate.download')}
        </a>
      }
    >
      {imageFailed ? (
        <Notice tone="bad">{t('certificate.imageError')}</Notice>
      ) : (
        <figure className="overflow-hidden rounded-panel border border-line bg-white shadow-panel">
          {/* A4 landscape: the space is kept while the picture loads */}
          <img
            key={lang}
            src={certificateImageUrl(id, lang)}
            alt={t('certificate.imageAlt', {
              number: certificate.number,
              name: certificate.user_name,
              test: certificate.survey_title,
            })}
            width={1754}
            height={1240}
            className="block aspect-[1754/1240] h-auto w-full"
            onError={() => setImageFailed(true)}
          />
        </figure>
      )}
      <p className="mt-4 max-w-[68ch] text-sm text-ink-2">{t('certificate.publicNote')}</p>
    </Page>
  );
};

export default CertificatePage;
