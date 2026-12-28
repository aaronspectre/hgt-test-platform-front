import type { FC } from 'react';
import { ClockIcon } from '@heroicons/react/20/solid';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { useI18n } from '../i18n';
import { useNow } from '../hooks/useNow';
import { accessMinutesLeft, formatTimeLeft } from '../utils/candidateAccess';
import { formatDateTime } from '../utils/format';

// Under this much time the note turns amber
const SOON_MINUTES = 60;

/**
 * How long a candidate's access lasts: in the graphite side menu and in the phone's top bar
 * (`compact`, in the page's colours; on a narrow phone only the time, next to the logo).
 * Nothing for anyone else.
 */
export const CandidateAccessLeft: FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useI18n();
  const { data: user } = useUsersMeRetrieve();
  const now = useNow();
  if (user?.work_domain !== 'candidate') return null;
  const minutes = accessMinutesLeft(user.candidate_expires_at, now);
  if (minutes === null) return null;
  const soon = minutes < SOON_MINUTES;
  const title = t('access.until', { date: formatDateTime(user.candidate_expires_at) });
  // Their test is done (it closes the access), or the time is over
  const time = formatTimeLeft(minutes, t);
  const text = minutes === 0 ? t('access.closed') : t('access.left', { time });

  if (compact) {
    return (
      <span title={title}
        className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium tabular-nums ${soon ? 'text-warn' : 'text-ink-2'}`}>
        <ClockIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
        {minutes > 0 && <span className="min-[480px]:hidden" aria-hidden="true">{time}</span>}
        <span className={minutes > 0 ? 'max-[479px]:sr-only' : ''}>{text}</span>
      </span>
    );
  }
  return (
    <p title={title}
      className={`flex items-center gap-2 rounded-control px-3 py-2 text-[13px] font-medium tabular-nums ${soon ? 'bg-[#facc15]/15 text-[#fde68a]' : 'bg-white/[0.06] text-white/75'}`}>
      <ClockIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {text}
    </p>
  );
};
