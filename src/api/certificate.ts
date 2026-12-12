import { useQuery } from '@tanstack/react-query';
import { BASE_URL } from './config';
import { customInstance } from './mutator/custom-instance';
import type { LanguageCode } from '../i18n';

/**
 * A passed test's certificate. It is public: its address is the test session's id, which
 * the QR code on it and the link sent to 1C carry. The server's certificates worker draws
 * a picture and a PDF per language; until they are there, `ready` is false.
 */
export interface CertificateData {
  id: string;
  /** "0042" */
  number: string;
  user_name: string;
  position: string;
  survey_title: string;
  completed_at: string;
  /** The last day it counts (YYYY-MM-DD); null for tests from before 2026-12-12 */
  valid_until: string | null;
  expired: boolean;
  /** This page's public address */
  url: string;
  /** The files are drawn. False: they are being drawn, ask again in a moment */
  ready: boolean;
  /** The picture (JPEG, 1754 x 1240) in the asked language; null until ready */
  image: string | null;
  /** The PDF (A4) in the asked language; null until ready */
  pdf: string | null;
}

const certificatePath = (sessionId: string) => `/api/certificate/${encodeURIComponent(sessionId)}/`;

/** The server gives the files' addresses from its root (/media/...) */
export const certificateFileUrl = (path: string) => (path.startsWith('http') ? path : `${BASE_URL}${path}`);

/** While a certificate is being drawn it is asked for again: every 2 s, after 30 times every 10 s */
const pollDelay = (polls: number) => (polls < 30 ? 2000 : 10000);
/** Drawing that takes longer than this is unusual: the page says so (and goes on asking) */
export const SLOW_AFTER_MS = 60 * 1000;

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
    refetchInterval: (query) =>
      query.state.data && !query.state.data.ready ? pollDelay(query.state.dataUpdateCount) : false,
  });
}
