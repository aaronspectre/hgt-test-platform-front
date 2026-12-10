// Why the person was last signed out, kept for the sign-in page to show once
const KEY = 'signedOutReason';

export type SignOutReason = 'candidate_expired';

export const rememberSignOutReason = (reason: SignOutReason) => sessionStorage.setItem(KEY, reason);

export const readSignOutReason = (): SignOutReason | null =>
  sessionStorage.getItem(KEY) === 'candidate_expired' ? 'candidate_expired' : null;

export const clearSignOutReason = () => sessionStorage.removeItem(KEY);
