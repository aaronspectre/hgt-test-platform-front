import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customInstance } from './mutator/custom-instance';

// Reviews of the platform (apps/feedback in the backend): anybody signed in writes them,
// moderators read them. Not anonymous.

export type FeedbackKind = 'good' | 'bad';
export type FeedbackState = 'new' | 'reviewed';

/** How many more this person can send: 3 within any 24 hours */
export interface FeedbackAllowance {
  left: number;
  /** When the next one is taken; null while some are left */
  back_at: string | null;
}

export interface Feedback {
  id: number;
  kind: FeedbackKind;
  /** Empty only in a good one */
  text: string;
  created_at: string;
  author: { id: number; name: string; position: string; branch: string; is_candidate: boolean };
  reviewed_at: string | null;
  /** null as well when that moderator's account is gone */
  reviewed_by: string | null;
}

interface FeedbackPage {
  count: number;
  results: Feedback[];
}

export const FEEDBACK_PER_PAGE = 30;
export const FEEDBACK_TEXT_MAX_LENGTH = 2000;

const MINE = '/api/feedback/';
const ALL = '/api/moderator/feedback/';

export function useFeedbackAllowance() {
  return useQuery({
    queryKey: [MINE],
    queryFn: () => customInstance<FeedbackAllowance>({ method: 'GET', url: MINE }),
  });
}

export function useSendFeedback() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { kind: FeedbackKind; text: string }) =>
      customInstance<FeedbackAllowance>({ method: 'POST', url: MINE, data }),
    onSuccess: (allowance) => {
      queryClient.setQueryData([MINE], allowance);
      // The sender may be a moderator, with the list a click away
      queryClient.invalidateQueries({ queryKey: [ALL] });
    },
    // Sent from another tab in the meantime: the limit may be reached
    onError: () => queryClient.invalidateQueries({ queryKey: [MINE] }),
  });
}

export function useFeedbackList(filters: { state?: FeedbackState; kind?: FeedbackKind; page: number }) {
  return useQuery({
    queryKey: [ALL, 'list', filters],
    queryFn: () => customInstance<FeedbackPage>({ method: 'GET', url: ALL, params: filters }),
    placeholderData: keepPreviousData,
  });
}

/** How many no moderator has read yet: the number in the menu. */
export function useNewFeedback(enabled: boolean) {
  return useQuery({
    queryKey: [ALL, 'count'],
    queryFn: () => customInstance<{ new: number }>({ method: 'GET', url: `${ALL}count/` }),
    enabled,
    refetchInterval: 2 * 60_000,
  });
}

export function useMarkReviewed() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => customInstance<Feedback>({ method: 'POST', url: `${ALL}${id}/review/` }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [ALL] }),
  });
}
