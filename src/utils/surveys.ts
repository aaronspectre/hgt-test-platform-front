import { ClockIcon, FlagIcon, QueueListIcon } from '@heroicons/react/20/solid';
import type { ViolationRule } from './violations';
import { formatDateTime } from './format';

// A test as the list of tests (`/api/surveys/`) has it, and what the pages before its start
// (the list, the instructions) say about it.

export type Survey = {
  id?: number;
  title?: string;
  description?: string;
  time_limit_minutes?: number;
  questions_count?: number;
  passing_score?: number;
  max_attempts?: number;
  total_questions?: number;
  user_attempts?: number;
  /** A session of this survey is still running: starting continues it */
  has_active_session?: boolean;
  /** False once the attempts are used up (until attempts_back_at) */
  can_start?: boolean;
  attempts_left?: number;
  /** When used-up attempts all come back: 24 hours after the last test, unless a
   *  moderator gives them back sooner; null while some are left, and for a candidate,
   *  whose one test does not come back */
  attempts_back_at?: string | null;
  /** False while the test is not ready for everybody it is for (its bank lacks questions):
   *  start is refused with code not_ready. Set by the server; the test stays in the list */
  is_ready?: boolean;
  /** The same for this person only, such as somebody from natural gas and a test of LPG
   *  questions: code not_enough_questions. A running test continues either way */
  enough_questions?: boolean;
  violation_rules?: ViolationRule[];
  video_recording_enabled?: boolean;
};

type Translate = (key: string, params?: Record<string, string | number>) => string;

/** The tests of the API's answer, which may be a list or a list in a list. */
export const surveysOf = (data: unknown): Survey[] => {
  if (!Array.isArray(data)) return [];
  return (Array.isArray(data[0]) ? data[0] : data) as Survey[];
};

/** The attempts are used up and have not come back yet (by the page's clock) */
export const attemptsLocked = (survey: Survey | undefined, now: number): boolean => {
  if (survey?.can_start !== false) return false;
  const backAt = survey.attempts_back_at ? new Date(survey.attempts_back_at).getTime() : null;
  return backAt === null || backAt > now;
};

/** Nobody can start it yet; a test already running continues */
export const underConstruction = (survey: Survey | undefined): boolean => (
  survey?.is_ready === false && !survey.has_active_session
);

/** "All attempts are used. They come back on 12.12.2026, 14:30, or ..."; a candidate's one
 *  test does not come back: it is running now, or it is done and the access is closed */
export const attemptsNote = (backAt: string | null | undefined, testRunning: boolean, t: Translate): string => (
  backAt ? t('surveySelection.attemptsBackAt', { time: formatDateTime(backAt) })
    : t(testRunning ? 'access.otherRunning' : 'access.closed')
);

/** Why this person cannot start the test now, in words; null when they can. */
export const startObstacle = (survey: Survey, testRunning: boolean, now: number, t: Translate): string | null => {
  if (underConstruction(survey)) return t('surveySelection.underConstruction');
  if (attemptsLocked(survey, now)) return attemptsNote(survey.attempts_back_at, testRunning, t);
  if (survey.enough_questions === false) return t('surveySelection.notEnoughQuestions');
  return null;
};

/** Time, questions and pass mark of a test, for its card and the panel beside it */
export const surveyFacts = (survey: Survey, t: Translate) => [
  survey.time_limit_minutes ? { icon: ClockIcon, label: t('surveySelection.timeLimit'), value: `${survey.time_limit_minutes} ${t('common.minutes')}`, short: String(survey.time_limit_minutes), caption: `${t('surveySelection.timeLimit')}, ${t('common.minutes')}` } : null,
  survey.questions_count ? { icon: QueueListIcon, label: t('surveySelection.questions'), value: String(survey.questions_count), short: String(survey.questions_count), caption: t('surveySelection.questions') } : null,
  survey.passing_score ? { icon: FlagIcon, label: t('surveySelection.passingScore'), value: `${survey.passing_score}%`, short: `${survey.passing_score}%`, caption: t('surveySelection.passingScore') } : null,
].filter((fact): fact is NonNullable<typeof fact> => fact !== null);
