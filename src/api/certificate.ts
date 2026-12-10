import { useQuery } from '@tanstack/react-query';
import { BASE_URL } from './config';
import { customInstance } from './mutator/custom-instance';
import type { LanguageCode } from '../i18n';

/**
 * A passed test's certificate. The server draws it (picture and PDF) and it is public:
 * its address is the test session's id, which the QR code on it and the link sent to 1C carry.
 */
export interface CertificateData {
  id: string;
  /** "0042" */
  number: string;
  user_name: string;
  position: string;
  survey_title: string;
  completed_at: string;
  /** This page's public address */
  url: string;
}

const certificatePath = (sessionId: string) => `/api/certificate/${encodeURIComponent(sessionId)}/`;

export const certificateImageUrl = (sessionId: string, lang: LanguageCode) =>
  `${BASE_URL}${certificatePath(sessionId)}image/?lang=${lang}`;

export const certificateDownloadUrl = (sessionId: string, lang: LanguageCode) =>
  `${BASE_URL}${certificatePath(sessionId)}download/?lang=${lang}`;

/** The certificate page of a session (only a passed test has one: check has_certificate). */
export const certificatePagePath = (sessionId: string) => `/certificate/${sessionId}`;

export function useCertificate(sessionId: string | undefined, lang: LanguageCode) {
  return useQuery({
    queryKey: ['certificate', sessionId, lang],
    queryFn: () =>
      customInstance<CertificateData>({
        method: 'GET',
        url: certificatePath(sessionId ?? ''),
        params: { lang },
      }),
    enabled: Boolean(sessionId),
    // 404 means there is no such certificate: asking again will not change that
    retry: (count, error) =>
      (error as { response?: { status?: number } })?.response?.status !== 404 && count < 2,
    staleTime: 5 * 60 * 1000,
  });
}
