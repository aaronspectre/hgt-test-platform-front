// A candidate's access time (User.candidate_expires_at): what is left, in words.

type Translate = (key: string, params?: Record<string, string | number>) => string;

/** Whole minutes left until `expiresAt` (0 once it has passed); null without an end. */
export const accessMinutesLeft = (expiresAt?: string | null, now: number = Date.now()): number | null => {
  if (!expiresAt) return null;
  const end = new Date(expiresAt).getTime();
  if (Number.isNaN(end)) return null;
  return Math.max(0, Math.floor((end - now) / 60_000));
};

/** "2 kun 4 soat", "3 soat 10 daq.", "45 daq.": the two largest units. */
export const formatTimeLeft = (minutes: number, t: Translate): string => {
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const rest = minutes % 60;
  if (days > 0) {
    return [t('access.days', { n: days }), hours > 0 ? t('access.hours', { n: hours }) : ''].filter(Boolean).join(' ');
  }
  if (hours > 0) {
    return [t('access.hours', { n: hours }), rest > 0 ? t('access.minutes', { n: rest }) : ''].filter(Boolean).join(' ');
  }
  return t('access.minutes', { n: rest });
};

export type AccessUnit = 'hours' | 'days';

// The backend's limits for a candidate's access: an hour to a month (30 days)
const ACCESS_HOURS_MAX = 24 * 30;

/** The access time in whole hours, or null when it is not a whole number in the allowed range. */
export const accessHours = (amount: string, unit: AccessUnit): number | null => {
  if (!/^\d+$/.test(amount.trim())) return null;
  const hours = Number(amount) * (unit === 'days' ? 24 : 1);
  return hours >= 1 && hours <= ACCESS_HOURS_MAX ? hours : null;
};
