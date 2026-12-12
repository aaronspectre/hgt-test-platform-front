import type { FC, ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { ErrorBlock, LoadingBlock } from './ui';

/**
 * Pages of the moderator API, for moderators only. Anyone else who opens one (an old bookmark,
 * a typed address) is taken to their own start page: before, the page asked the moderator API,
 * got 403 and showed "connection error" (REVIEW.md L22). Goes inside ProtectedRoute.
 * `recruiter`: only moderators who also have the recruiter right (applications hold CVs).
 */
const ModeratorRoute: FC<{ children: ReactNode; recruiter?: boolean }> = ({ children, recruiter = false }) => {
  const me = useUsersMeRetrieve();

  if (me.data) {
    const allowed = me.data.is_moderator && (!recruiter || me.data.is_recruiter);
    return allowed ? <>{children}</> : <Navigate to="/" replace />;
  }
  if (me.isError) return <ErrorBlock onRetry={() => { me.refetch(); }} />;
  return <LoadingBlock />;
};

export default ModeratorRoute;
