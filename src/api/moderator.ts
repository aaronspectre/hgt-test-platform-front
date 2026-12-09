import { getModeratorUsersListQueryKey, useModeratorUsersRetrieve, useModeratorSurveysList } from './generated/respondentWebAPI';
import { useQuery } from '@tanstack/react-query';
import { customInstance } from './mutator/custom-instance';

type ModeratorUsersParams = {
  branch?: string;
  position?: string;
  search?: string;
  status?: string;
  survey?: number;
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
  return useQuery({
    queryKey: getModeratorUsersListQueryKey(params as any),
    queryFn: () => fetchAllModeratorUsers(params),
    retry: 1,
    retryDelay: 1000
  });
}

export function useModeratorSurveys() {
  return useModeratorSurveysList({
    query: {
      retry: 1,
      retryDelay: 1000
    }
  });
}

export function useModeratorUserDetails(userId?: number) {
  return useModeratorUsersRetrieve(userId ?? 0, {
    query: {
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
  return useQuery({
    queryKey: ['/api/moderator/users/session/', sessionId],
    queryFn: () => moderatorUserSessionRetrieve(sessionId!),
    enabled: !!sessionId && (options.enabled ?? true),
    retry: 1,
    retryDelay: 1000
  });
}
