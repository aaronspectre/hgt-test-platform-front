import { useEffect } from 'react';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';

/**
 * Signs a candidate out when their access is over, even if they are idle on a page. A
 * candidate's page asks for the profile every minute and when the tab is shown again (a
 * moderator may end the access before its time, so the end time loaded at sign-in is not
 * enough). The server refuses with "candidate_expired" once the access end has come (a test
 * running then is ended with it; only the 2 minutes after a test's end are left, for its
 * result page), and the refused token refresh that follows takes the browser to the sign-in
 * page (src/api/mutator/custom-instance.ts).
 */
export function useCandidateAccessWatch() {
  const { data: user, refetch } = useUsersMeRetrieve();
  const isCandidate = user?.work_domain === 'candidate';

  useEffect(() => {
    if (!isCandidate) return;
    const check = () => {
      if (document.visibilityState === 'visible') void refetch();
    };
    const timer = window.setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [isCandidate, refetch]);
}
