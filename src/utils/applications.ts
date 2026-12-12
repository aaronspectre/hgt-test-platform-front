import type { ApplicationState, MessageState } from '../api/hiring';

export const APPLICATION_STATE_TAG: Record<ApplicationState, string> = {
  new: 'tag tag-info',
  approved: 'tag tag-ok',
  refused: 'tag',
};

/** The decision did not reach the person. */
export const isUndelivered = (message: MessageState) => message === 'blocked' || message === 'failed';

/** 840 KB, 3.2 MB */
export const formatSize = (bytes: number): string =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
