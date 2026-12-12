import {
  getModeratorSurveysListQueryKey,
  getModeratorUsersListQueryKey,
  getModeratorUsersRetrieveQueryKey,
  useModeratorUsersRetrieve,
  useModeratorSurveysList,
} from './generated/respondentWebAPI';
import { useQuery } from '@tanstack/react-query';
import { customInstance } from './mutator/custom-instance';
import { useI18n } from '../i18n';

// The server writes test titles and similar texts in the language each request asks for
// (Accept-Language), so the language is part of every key here: switching it fetches them
// again in the new language instead of keeping the old ones (REVIEW.md L19).

/** The prefix of every employees-list key: invalidate it after changing an employee. */
export const MODERATOR_USERS_KEY = getModeratorUsersListQueryKey()[0];

type ModeratorUsersParams = {
  branch?: string;
  position?: string;
  search?: string;
  status?: string;
  survey?: number;
  work_domain?: string;
  level?: string;
  /** Tests started from / to these days ("2026-12-31", Tashkent): the rows are about them */
  date_from?: string;
  date_to?: string;
};

type ModeratorUsersPage = { count: number; next: string | null; results: unknown[]; };

const USERS_PAGE_SIZE = 200; // the most the server allows per request

/** Reads the whole filtered list. The server pages it; the table sorts and pages on the screen. */
async function fetchAllModeratorUsers(params?: ModeratorUsersParams): Promise<{ count: number; results: unknown[]; }> {
  const results: unknown[] = [];
  let count = 0;
  for (let page = 1; page <= 100; page += 1) {
    const data = await customInstance<ModeratorUsersPage | unknown[]>({
      method: 'GET',
      url: '/api/moderator/users/',
      params: { ...params, page, page_size: USERS_PAGE_SIZE },
    });
    if (Array.isArray(data)) return { count: data.length, results: data };
    results.push(...(data.results ?? []));
    count = data.count ?? results.length;
    if (!data.next || results.length >= count) break;
  }
  return { count, results };
}

export function useModeratorUsers(params?: ModeratorUsersParams) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [...getModeratorUsersListQueryKey(params as any), lang],
    queryFn: () => fetchAllModeratorUsers(params),
    // The whole list can be hundreds of requests: it was read again every time the page or the
    // browser tab was opened (REVIEW.md L26). Now it is kept for a few minutes; the pages that
    // change an employee (new candidate, end access, a review) mark it out of date themselves.
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
    retryDelay: 1000
  });
}

export function useModeratorSurveys() {
  const { lang } = useI18n();
  return useModeratorSurveysList({
    query: {
      queryKey: [...getModeratorSurveysListQueryKey(), lang],
      retry: 1,
      retryDelay: 1000
    }
  });
}

export function useModeratorUserDetails(userId?: number) {
  const { lang } = useI18n();
  return useModeratorUsersRetrieve(userId ?? 0, {
    query: {
      queryKey: [...getModeratorUsersRetrieveQueryKey(userId ?? 0), lang],
      enabled: !!userId,
      retry: 1,
      retryDelay: 1000
    }
  });
}

// New API function for session details
export const moderatorUserSessionRetrieve = async (sessionId: string) => {
  return customInstance({
    method: 'GET',
    url: `/api/moderator/users/session/${sessionId}/`,
  });
};

/** `enabled: false` holds the request back, e.g. until the viewer is known to be a moderator */
export function useModeratorUserSessionDetails(sessionId?: string, options: { enabled?: boolean } = {}) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: ['/api/moderator/users/session/', sessionId, lang],
    queryFn: () => moderatorUserSessionRetrieve(sessionId!),
    enabled: !!sessionId && (options.enabled ?? true),
    retry: 1,
    retryDelay: 1000
  });
}
