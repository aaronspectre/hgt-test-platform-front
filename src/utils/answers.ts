/** What became of one question of a session, as the result views show it */
export type AnswerOutcome = 'correct' | 'partial' | 'incorrect' | 'answered' | 'unanswered';

export type QuestionWithAnswer = {
  /** What the question earned; the user API has it on the row, the moderator API too */
  points_earned?: number | null;
  answer?: {
    is_correct?: boolean | null;
    points_earned?: number | null;
    selected_choices?: unknown[] | null;
    text_answer?: string | null;
  } | null;
};

/**
 * A question nobody answered is "unanswered", not "incorrect": a test that was ended
 * early (by the timer or for violations) would otherwise look like a run of wrong answers.
 * A multiple-choice answer that is not right in full but earned some points is "partial".
 * While a test runs the server keeps its verdicts back (is_correct is null): such an answer
 * is "answered", not "incorrect" (REVIEW.md M4). The points are the server's; this only
 * names them.
 */
export const answerOutcome = (question: QuestionWithAnswer): AnswerOutcome => {
  const answer = question.answer;
  if (!answer) return 'unanswered';
  // The moderator API sends an empty, ungraded answer in place of a missing one
  const isPlaceholder = answer.is_correct == null
    && (answer.selected_choices?.length ?? 0) === 0
    && !answer.text_answer?.trim();
  if (isPlaceholder) return 'unanswered';
  if (answer.is_correct == null) return 'answered';
  if (answer.is_correct) return 'correct';
  const earned = question.points_earned ?? answer.points_earned ?? 0;
  return earned > 0 ? 'partial' : 'incorrect';
};

export const countOutcomes = (questions: QuestionWithAnswer[]) => {
  const counts: Record<AnswerOutcome, number> & { total: number } = {
    correct: 0,
    partial: 0,
    incorrect: 0,
    answered: 0,
    unanswered: 0,
    total: questions.length,
  };
  for (const question of questions) counts[answerOutcome(question)] += 1;
  return counts;
};

/** Colour of each outcome in the share bar and the legend next to it */
export const OUTCOME_MARKER: Record<AnswerOutcome, string> = {
  correct: 'bg-ok',
  partial: 'bg-warn',
  incorrect: 'bg-bad',
  answered: 'bg-brand',
  unanswered: 'bg-line-strong',
};

/**
 * The legend rows for a session's questions: right, partly right, wrong and unanswered,
 * the last three only when there is such a question.
 */
export const outcomeTally = (
  counts: ReturnType<typeof countOutcomes>,
  t: (key: string) => string,
): [label: string, value: number, marker: string][] => [
  [t('session.correctAnswers'), counts.correct, OUTCOME_MARKER.correct],
  ...(counts.partial > 0
    ? [[t('session.partialAnswers'), counts.partial, OUTCOME_MARKER.partial] as [string, number, string]]
    : []),
  [t('session.incorrectAnswers'), counts.incorrect, OUTCOME_MARKER.incorrect],
  ...(counts.answered > 0
    ? [[t('session.answeredQuestions'), counts.answered, OUTCOME_MARKER.answered] as [string, number, string]]
    : []),
  ...(counts.unanswered > 0
    ? [[t('session.unansweredQuestions'), counts.unanswered, OUTCOME_MARKER.unanswered] as [string, number, string]]
    : []),
];
