import type { FC } from 'react';
import { useI18n } from '../i18n';

export interface StatusBadgeProps {
  status: string;
  className?: string;
}

// Statuses that mean the same thing share a look: done well, still open, in progress, ended badly
const TONE: Record<string, string> = {
  completed: 'tag-ok',
  passed: 'tag-ok',
  correct: 'tag-ok',
  refunded: 'tag-ok',

  never_started: 'tag-info',
  active: 'tag-info',
  // Answered in a test that still runs: not judged yet
  answered: 'tag-info',

  started: 'tag-warn',
  in_progress: 'tag-warn',
  'in progress': 'tag-warn',
  // A multiple-choice answer that earned part of its points
  partial: 'tag-warn',

  failed: 'tag-bad',
  expired: 'tag-bad',
  cancelled: 'tag-bad',
  incorrect: 'tag-bad',

  // A question left without an answer: neither right nor wrong, so the plain tag
  unanswered: '',
};

export const StatusBadge: FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const { t } = useI18n();

  const statusKey = `status.${status.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  const translatedStatus = t(statusKey as string) || status;

  return (
    <span className={`tag ${TONE[status.toLowerCase()] ?? ''} ${className}`}>
      {translatedStatus}
    </span>
  );
};
