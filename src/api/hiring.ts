import axios from 'axios';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BASE_URL } from './config';
import { customInstance } from './mutator/custom-instance';
import { useI18n, type LanguageCode } from '../i18n';

// Job applications (apps/hiring in the backend): the form the Telegram bot opens, and the
// recruiters' pages.

export type ApplicationState = 'new' | 'approved' | 'refused';

// ---- The form inside Telegram ----

/** Where the last application of this Telegram account stands; null: nothing stops a new one */
export interface Standing {
  state: ApplicationState | 'tested' | null;
  /** approved: the end of the access; tested, refused: when one can apply again */
  until: string | null;
}

export interface ApplicationForm {
  name: string;
  pinfl: string;
  language: LanguageCode;
  cv: File;
}

export interface ApplyRefusal {
  code: string;
  until?: string | null;
  fields?: Record<string, string>;
}

// Plain axios: nobody is signed in here, and the shared instance would answer a 401 (Telegram's
// data is too old) by going to the sign-in page
const APPLY_URL = `${BASE_URL}/api/apply/`;
const telegram = (initData: string) => ({ 'X-Telegram-Init-Data': initData });

export const fetchStanding = async (initData: string): Promise<Standing> =>
  (await axios.get<Standing>(APPLY_URL, { headers: telegram(initData) })).data;

export const sendApplication = async (initData: string, form: ApplicationForm, onProgress: (share: number) => void): Promise<Standing> => {
  const body = new FormData();
  body.append('name', form.name);
  body.append('pinfl', form.pinfl);
  body.append('language', form.language);
  body.append('consent', 'true');
  body.append('cv', form.cv);
  const answer = await axios.post<Standing>(APPLY_URL, body, {
    headers: telegram(initData),
    onUploadProgress: ({ loaded, total }) => { if (total) onProgress(loaded / total); },
  });
  return answer.data;
};

/** The server's reason, or null when there was no answer from it. */
export const applyRefusal = (error: unknown): ApplyRefusal | null => {
  const data = (error as { response?: { data?: ApplyRefusal } })?.response?.data;
  return data && typeof data === 'object' && typeof data.code === 'string' ? data : null;
};

// ---- The recruiters' pages ----

export interface ApplicationResult {
  id: string;
  title: string;
  status: string;
  score: number | null;
  is_passed: boolean | null;
  started_at: string;
}

/** The message with the decision: '' none yet, blocked: the person closed the chat with the bot */
export type MessageState = '' | 'sending' | 'sent' | 'blocked' | 'failed';

export interface Application {
  id: number;
  name: string;
  pinfl: string;
  state: ApplicationState;
  created_at: string;
  decided_at: string | null;
  decided_by: string | null;
  access_until: string | null;
  message: MessageState;
  /** The tests taken with the access this application opened */
  results: ApplicationResult[];
}

export interface ApplicationDetail extends Application {
  language: LanguageCode;
  telegram_name: string;
  consent_at: string;
  cv_kind: string;
  cv_size: number | null;
  /** The PINFL belongs to an employee's account: it cannot be approved */
  is_employee: boolean;
  /** The candidate can sign in now */
  access_open: boolean;
  earlier: { id: number; state: ApplicationState; created_at: string }[];
}

interface ApplicationsPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: Application[];
}

export const APPLICATIONS_PER_PAGE = 30;
const APPLICATIONS_KEY = '/api/moderator/applications/';

export function useApplications(filters: { state?: ApplicationState; search: string; page: number }) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [APPLICATIONS_KEY, 'list', lang, filters],
    queryFn: () => customInstance<ApplicationsPage>({ method: 'GET', url: APPLICATIONS_KEY, params: {
      state: filters.state, search: filters.search || undefined, page: filters.page,
    } }),
    placeholderData: keepPreviousData,
  });
}

/** How many wait for a decision: the number in the menu. */
export function useNewApplications(enabled: boolean) {
  return useQuery({
    queryKey: [APPLICATIONS_KEY, 'count'],
    queryFn: () => customInstance<{ new: number }>({ method: 'GET', url: `${APPLICATIONS_KEY}count/` }),
    enabled,
    refetchInterval: 2 * 60_000,
  });
}

export function useApplication(id: string | undefined) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [APPLICATIONS_KEY, 'one', lang, id],
    queryFn: () => customInstance<ApplicationDetail>({ method: 'GET', url: `${APPLICATIONS_KEY}${id}/` }),
    enabled: !!id,
    // The message to Telegram is on its way: see it arrive
    refetchInterval: (query) => (query.state.data?.message === 'sending' ? 2000 : false),
  });
}

export type Decision = { action: 'approve'; access_hours: number } | { action: 'refuse' } | { action: 'send-again' };

export function useDecide(id: string | undefined) {
  const { lang } = useI18n();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ action, ...data }: Decision) =>
      customInstance<ApplicationDetail>({ method: 'POST', url: `${APPLICATIONS_KEY}${id}/${action}/`, data }),
    onSuccess: (application) => {
      queryClient.setQueryData([APPLICATIONS_KEY, 'one', lang, id], application);
      queryClient.invalidateQueries({ queryKey: [APPLICATIONS_KEY, 'list'] });
      queryClient.invalidateQueries({ queryKey: [APPLICATIONS_KEY, 'count'] });
    },
    // Somebody else decided first: show what they did
    onError: () => queryClient.invalidateQueries({ queryKey: [APPLICATIONS_KEY, 'one'] }),
  });
}

export const fetchCv = (id: number) =>
  customInstance<Blob>({ method: 'GET', url: `${APPLICATIONS_KEY}${id}/cv/`, responseType: 'blob' });
