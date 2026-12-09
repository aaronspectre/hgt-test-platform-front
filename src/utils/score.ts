export type Verdict = 'failed' | 'conditional' | 'passed';

/**
 * How a finished test is judged everywhere in the interface (score is out of 100):
 * up to 55 not passed, 56 to 85 passed conditionally, above 85 passed.
 */
export const verdictOf = (score: number): Verdict =>
  score <= 55 ? 'failed' : score <= 85 ? 'conditional' : 'passed';

export const VERDICT_TAG: Record<Verdict, string> = {
  failed: 'tag tag-bad',
  conditional: 'tag tag-warn',
  passed: 'tag tag-ok',
};

export const VERDICT_TEXT: Record<Verdict, string> = {
  failed: 'text-bad',
  conditional: 'text-warn',
  passed: 'text-ok',
};
