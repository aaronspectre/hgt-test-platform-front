import type { FC, ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { tokenStorage } from '../api/auth';
import { useAuthStore } from '../stores/authStore';

const ProtectedRoute: FC<{ children: ReactNode; }> = ({ children }) => {
  const location = useLocation();
  // Signed in while either token is good: the 1-hour access token is refreshed with the
  // 7-day refresh token on the next call (REVIEW.md M5: people were signed out after an hour)
  const isAuthed = tokenStorage.isAccessValid() || tokenStorage.isRefreshValid();

  if (!isAuthed) {
    useAuthStore.getState().setUser(null);
    tokenStorage.clear();
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <>{children}</>;
};

export default ProtectedRoute


