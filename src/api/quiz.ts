import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { customInstance } from './mutator/custom-instance';
import { useI18n } from '../i18n';
import type { Qr } from '../components/ui/QrCode';

// Live quizzes. The rules (who may answer when, points, places) are the server's:
// apps/quiz/game.py in the backend.

export type QuizPhase = 'lobby' | 'question' | 'reveal' | 'finished';

export interface QuizQuestion {
  number: number;
  text: string;
  options: string[];
  seconds: number;
  opens_at: string;
  closes_at: string;
  answered: number;
}

export interface QuizTopPlayer {
  name: string;
  branch: string;
  points: number;
  place: number;
}

export interface QuizTopBranch {
  branch: string;
  players: number;
  average: number;
  place: number;
}

/** The same for everybody in the game; the right option comes only after the question has closed */
export interface QuizState {
  phase: QuizPhase;
  title: string;
  questions: number;
  players: number;
  question: QuizQuestion | null;
  result: { correct: number; counts: number[] } | null;
  top: QuizTopPlayer[];
  branches: QuizTopBranch[];
}

export interface QuizHostState extends QuizState {
  id: string;
  number: number;
  code: string;
  join_url: string;
  qr: Qr | null;
  names: string[];
  now: string;
}

export interface QuizJoined {
  game: string;
  title: string;
  name: string;
  now: string;
}

export interface QuizOwnState {
  number: number;
  choice: number | null;
  is_correct: boolean | null;
  points_earned: number | null;
  points: number;
  correct: number;
  place: number | null;
  players: number;
  now: string;
}

export interface ModeratorQuiz {
  id: number;
  title: string;
  questions: number;
  games: { id: string; code: string; host: string; created_at: string; finished: boolean; players: number }[];
}

const POLL_MS = 1000;
const QUIZZES_KEY = '/api/moderator/quizzes/';
const GAMES_URL = '/api/moderator/quiz-games/';

/** The server's word for why it refused ("too_late", "no_such_game" …), or null */
export const refusalCode = (error: unknown): string | null =>
  (error instanceof AxiosError && (error.response?.data as { code?: string } | undefined)?.code) || null;

// ---- Players ----

export const joinQuiz = (code: string) =>
  customInstance<QuizJoined>({ method: 'POST', url: '/api/quiz/join/', data: { code } });

export const fetchOwnQuizState = (game: string) =>
  customInstance<QuizOwnState>({ method: 'GET', url: `/api/quiz/${game}/me/` });

export const answerQuiz = (game: string, number: number, choice: number) =>
  customInstance<void>({ method: 'POST', url: `/api/quiz/${game}/answer/`, data: { number, choice } });

/** Asked once a second by everybody; nginx keeps the answer for a second, so it costs little. */
export function useQuizState(game: string | undefined) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: ['/api/quiz/state/', game, lang],
    queryFn: () => customInstance<QuizState>({ method: 'GET', url: `/api/quiz/state/${game}/${lang}/` }),
    enabled: !!game,
    refetchInterval: (query) => (query.state.data?.phase === 'finished' ? false : POLL_MS),
    // The old text stays until the new language has come
    placeholderData: (previous) => previous,
    retry: false,
  });
}

// ---- The host ----

export function useModeratorQuizzes() {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [QUIZZES_KEY, lang],
    queryFn: () => customInstance<ModeratorQuiz[]>({ method: 'GET', url: QUIZZES_KEY }),
  });
}

export function useOpenQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (quiz: number) => customInstance<{ id: string }>({ method: 'POST', url: `${QUIZZES_KEY}${quiz}/open/` }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [QUIZZES_KEY] }),
  });
}

const hostKey = (game: string | undefined, lang: string) => [GAMES_URL, game, lang];

export function useHostQuizState(game: string | undefined) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: hostKey(game, lang),
    queryFn: () => customInstance<QuizHostState>({ method: 'GET', url: `${GAMES_URL}${game}/` }),
    enabled: !!game,
    refetchInterval: (query) => (query.state.data?.phase === 'finished' ? false : POLL_MS),
    refetchIntervalInBackground: true,
    placeholderData: (previous) => previous,
    retry: false,
  });
}

export type HostMove = 'next' | 'close' | 'finish';

export function useHostMove(game: string | undefined) {
  const { lang } = useI18n();
  const queryClient = useQueryClient();
  return useMutation({
    // `number`: the question on the screen, so a second press changes nothing
    mutationFn: ({ move, number }: { move: HostMove; number: number }) =>
      customInstance<QuizHostState>({ method: 'POST', url: `${GAMES_URL}${game}/${move}/`, data: { number } }),
    onSuccess: async (state) => {
      await queryClient.cancelQueries({ queryKey: hostKey(game, lang) });
      queryClient.setQueryData(hostKey(game, lang), state);
      if (state.phase === 'finished') queryClient.invalidateQueries({ queryKey: [QUIZZES_KEY] });
    },
  });
}

export const fetchQuizResultsFile = (game: string) =>
  customInstance<Blob>({ method: 'GET', url: `${GAMES_URL}${game}/export/`, responseType: 'blob' });
