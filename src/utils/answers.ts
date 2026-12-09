/** What became of one question of a session, as the result views show it */
export type AnswerOutcome = 'correct' | 'incorrect' | 'unanswered';

type QuestionWithAnswer = {
  answer?: { is_correct?: boolean | null; selected_choices?: unknown[] | null; text_answer?: string | null } | null;
};

/**
 * A question nobody answered is "unanswered", not "incorrect": a test that was ended
 * early (by the timer or for violations) would otherwise look like a run of wrong answers.
 * The score still counts it as not correct; that is the server's rule.
 */
export const answerOutcome = (question: QuestionWithAnswer): AnswerOutcome => {
  const answer = question.answer;
  if (!answer) return 'unanswered';
  // The moderator API sends an empty, ungraded answer in place of a missing one
  const isPlaceholder = answer.is_correct == null
    && (answer.selected_choices?.length ?? 0) === 0
    && !answer.text_answer?.trim();
  if (isPlaceholder) return 'unanswered';
  return answer.is_correct ? 'correct' : 'incorrect';
};

export const countOutcomes = (questions: QuestionWithAnswer[]) => {
  const counts: Record<AnswerOutcome, number> & { total: number } = {
    correct: 0,
    incorrect: 0,
    unanswered: 0,
    total: questions.length,
  };
  for (const question of questions) counts[answerOutcome(question)] += 1;
  return counts;
};

/** Colour of each outcome in the share bar and the legend next to it */
export const OUTCOME_MARKER: Record<AnswerOutcome, string> = {
  correct: 'bg-ok',
  incorrect: 'bg-bad',
  unanswered: 'bg-line-strong',
};
