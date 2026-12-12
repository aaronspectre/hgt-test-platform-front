import type { PollStatus } from '../api/polls';

export const POLL_STATUS_TAG: Record<PollStatus, string> = {
  planned: 'tag tag-info',
  open: 'tag tag-ok',
  closed: 'tag',
};

/** A whole percentage, or null when there is nothing to divide by */
export const share = (count: number, total: number): number | null =>
  (total > 0 ? Math.round((100 * count) / total) : null);
