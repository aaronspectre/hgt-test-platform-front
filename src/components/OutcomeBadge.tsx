import type { FC } from 'react';
import { answerOutcome, type QuestionWithAnswer } from '../utils/answers';
import { formatPoints } from '../utils/score';
import { StatusBadge } from './StatusBadge';

/** How a question went; a partly right answer also says what it earned: "0,5 / 1" */
export const OutcomeBadge: FC<{ question: QuestionWithAnswer; maxPoints?: number | null }> = ({ question, maxPoints }) => {
  const outcome = answerOutcome(question);
  const earned = question.points_earned ?? question.answer?.points_earned;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <StatusBadge status={outcome} />
      {outcome === 'partial' && earned != null && maxPoints ? (
        <span className="text-xs tabular-nums text-ink-3">
          {formatPoints(earned)} / {formatPoints(maxPoints)}
        </span>
      ) : null}
    </span>
  );
};
