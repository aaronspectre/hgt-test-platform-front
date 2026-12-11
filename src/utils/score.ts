export type Verdict = 'failed' | 'passed';

/**
 * A test's result as the server gives it. The server alone decides it (points earned out of
 * all the test's points, rounded down, against the survey's pass mark); pages only show it.
 */
export interface ScoredSession {
  score?: number | null;
  is_passed?: boolean | null;
  /** finished | time | violation; empty while running (and "cancelled" or empty on old tests) */
  end_reason?: string | null;
  points_earned?: number | null;
  points_total?: number | null;
}

/** The verdict of a test with a result, or null without one (running, or old cancelled and expired ones). */
export const verdictOf = (session?: ScoredSession | null): Verdict | null => {
  if (session?.score == null || session.is_passed == null) return null;
  return session.is_passed ? 'passed' : 'failed';
};

/** How a test with a result ended, when that is worth saying: its time ran out, or it was stopped. */
export const endNoteKey = (session?: ScoredSession | null): string | null => {
  if (session?.score == null) return null;
  if (session.end_reason === 'time') return 'result.endedByTime';
  if (session.end_reason === 'violation') return 'result.endedForViolations';
  return null;
};

/**
 * Points as Uzbek and Russian write them, with a decimal comma: 4, 2,5, 0,33 (a multiple-choice
 * answer can earn part of its points). Written by hand: browsers disagree on Uzbek (Chromium
 * gives "2.5").
 */
export const formatPoints = (value: number): string => String(Math.round(value * 100) / 100).replace('.', ',');

/** "4,5 of 6 points", or null when the server did not say (tests before the points rework). */
export const pointsOf = (session?: ScoredSession | null): { earned: string; total: string } | null =>
  session?.points_earned != null && session.points_total
    ? { earned: formatPoints(session.points_earned), total: formatPoints(session.points_total) }
    : null;

export const VERDICT_TAG: Record<Verdict, string> = {
  failed: 'tag tag-bad',
  passed: 'tag tag-ok',
};

export const VERDICT_TEXT: Record<Verdict, string> = {
  failed: 'text-bad',
  passed: 'text-ok',
};
