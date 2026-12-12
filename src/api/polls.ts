import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customInstance } from './mutator/custom-instance';
import { useI18n } from '../i18n';

// Anonymous surveys. "Survey" already means a test in the API, so these are polls there.

export type PollKind = 'single' | 'multiple' | 'scale' | 'text';

export interface PollListItem {
  id: number;
  title: string;
  closes_at: string;
  questions_count: number;
  answered: boolean;
}

export interface PollQuestion {
  id: number;
  kind: PollKind;
  is_required: boolean;
  text: string;
  options: string[];
}

export interface PollDetail extends PollListItem {
  intro: string;
  /** The person's branch is stored with the answers: the page has to say so */
  split_by_branch: boolean;
  questions: PollQuestion[];
}

export interface PollAnswer {
  question: number;
  /** Numbers of the chosen options, from 0 */
  choices?: number[];
  /** A mark, 1 to 5 */
  number?: number;
  text?: string;
}

export type PollStatus = 'planned' | 'open' | 'closed';

export interface ModeratorPoll {
  id: number;
  title: string;
  status: PollStatus;
  opens_at: string;
  closes_at: string;
  answered: number;
  people: number;
}

export interface PollGroup {
  /** Empty: nobody knows the branch, or `other`: the small branches together */
  branch: string;
  other: boolean;
  answered: number;
}

export interface PollQuestionResult {
  id: number;
  text: string;
  kind: PollKind;
  answered: number;
  /** How many of each group answered this question, in the order of `groups`; empty: not split */
  group_answered?: number[];
  options: { text: string; count: number; groups: number[] }[];
  average: number | null;
  texts: string[];
}

export interface ModeratorPollDetail extends Omit<ModeratorPoll, 'answered' | 'people'> {
  intro: string;
  split_by_branch: boolean;
  participation: {
    answered: number;
    people: number;
    branches: (PollGroup & { people: number })[];
  };
  /** null until the survey has closed */
  results: {
    answered: number;
    too_few: boolean;
    groups: PollGroup[];
    questions: PollQuestionResult[];
  } | null;
}

const POLLS_KEY = '/api/polls/';
const MODERATOR_POLLS_KEY = '/api/moderator/polls/';

// The server sends texts in the language of the request, so the language is part of the keys

export function usePolls() {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [POLLS_KEY, lang],
    queryFn: () => customInstance<PollListItem[]>({ method: 'GET', url: POLLS_KEY }),
  });
}

export function usePoll(id: string | undefined) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [POLLS_KEY, lang, id],
    queryFn: () => customInstance<PollDetail>({ method: 'GET', url: `${POLLS_KEY}${id}/` }),
    enabled: !!id,
    // Not asked again while someone is answering
    staleTime: Infinity,
    retry: false,
  });
}

export function useAnswerPoll(id: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (answers: PollAnswer[]) =>
      customInstance<void>({ method: 'POST', url: `${POLLS_KEY}${id}/answer/`, data: { answers } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [POLLS_KEY] }),
  });
}

export function useModeratorPolls() {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [MODERATOR_POLLS_KEY, lang],
    queryFn: () => customInstance<ModeratorPoll[]>({ method: 'GET', url: MODERATOR_POLLS_KEY }),
  });
}

export function useModeratorPoll(id: string | undefined) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [MODERATOR_POLLS_KEY, lang, id],
    queryFn: () => customInstance<ModeratorPollDetail>({ method: 'GET', url: `${MODERATOR_POLLS_KEY}${id}/` }),
    enabled: !!id,
  });
}

export const fetchPollResultsFile = (id: string) =>
  customInstance<Blob>({ method: 'GET', url: `${MODERATOR_POLLS_KEY}${id}/export/`, responseType: 'blob' });
