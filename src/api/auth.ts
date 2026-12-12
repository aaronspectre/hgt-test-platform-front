import {
  useAuthPasswordLoginCreate,
  useAuthRegisterCreate,
  useAuthTokenRefreshCreate
} from './generated/respondentWebAPI'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../stores/authStore'
import { refreshInstance } from './mutator/custom-instance'
import { BASE_URL } from './config'
import { leavePage } from '../utils/leaveGuard'
import { forgetReturnTo } from '../utils/returnTo'

export type Tokens = { access: string; refresh: string }

/** Whether a JWT has not run out yet, by its own "exp" (a token without one counts as good). */
function tokenStillGood(token: string): boolean {
  if (!token) return false
  try {
    const payload = JSON.parse(atob(token.split('.')[1] || ''))
    if (typeof payload?.exp !== 'number') return true
    return payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export const tokenStorage = {
  get access() {
    return localStorage.getItem('accessToken') || ''
  },
  get refresh() {
    return localStorage.getItem('refreshToken') || ''
  },
  isAccessValid(): boolean {
    return tokenStillGood(this.access)
  },
  /** The 7-day refresh token: while it is good, a run-out access token is refreshed on the
   *  next call to the server (src/api/mutator/custom-instance.ts). */
  isRefreshValid(): boolean {
    return tokenStillGood(this.refresh)
  },
  setTokens(tokens?: Tokens) {
    if (!tokens) {

      return;
    }

    localStorage.setItem('accessToken', tokens.access);
    localStorage.setItem('refreshToken', tokens.refresh);

    // Verify storage immediately
    const storedAccess = localStorage.getItem('accessToken');
    const storedRefresh = localStorage.getItem('refreshToken');

  },
  clear() {

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },
}

// Utility function to handle authentication errors
export const handleAuthError = (error: any) => {
  // Check if it's an authentication error
  if (error?.response?.status === 401 ||
    error?.response?.data?.non_field_errors?.includes('Invalid or inactive session') ||
    error?.response?.data?.detail === 'Token is invalid or expired') {

    // Clear tokens and user data
    tokenStorage.clear();
    useAuthStore.getState().setUser(null);

    // Remove any session data
    localStorage.removeItem('currentSurveySession');

    // Redirect to login page
    if (typeof window !== 'undefined') {
      leavePage('/login');
    }

    return true; // Indicates this was an auth error
  }

  return false; // Not an auth error
};

export function useRefresh() {
  const m = useAuthTokenRefreshCreate()
  return useMutation({
    mutationFn: () => m.mutateAsync({data: {refresh: tokenStorage.refresh}}),
    onSuccess: (res) => {
      tokenStorage.setTokens({access: res.access, refresh: res.refresh ?? tokenStorage.refresh})
    },
    onError: () => tokenStorage.clear(),
  })
}

/**
 * Tells the server this sign-in is over: it revokes the refresh token and clears the
 * moderators' cookies for the private media (REVIEW.md L5). Best effort: sent without waiting,
 * kept alive through the page change, and signing out never depends on it.
 */
const endSessionOnServer = (refresh: string) => {
  if (!refresh || typeof fetch === 'undefined') return;
  try {
    fetch(`${BASE_URL}/api/auth/logout/`, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    }).catch(() => undefined);
  } catch {
    // Signing out goes on regardless
  }
};

// Logout function
export const logout = () => {
  endSessionOnServer(tokenStorage.refresh);

  // Clear tokens and user data
  tokenStorage.clear();
  forgetReturnTo();
  useAuthStore.getState().setUser(null);

  // Remove any session data
  localStorage.removeItem('currentSurveySession');

  // Redirect to login page
  if (typeof window !== 'undefined') {
    leavePage('/login');
  }
};

// Password-based login hook
export function usePasswordLogin() {
  const m = useAuthPasswordLoginCreate()
  const qc = useQueryClient()
  const setUser = useAuthStore((s) => s.setUser)
  return useMutation({
    mutationFn: (args: { login: string; password: string }) => m.mutateAsync({
      data: {
        login: args.login,
        password: args.password
      }
    }),
    onSuccess: async (data) => {
      const res = (data as any)

      if (res?.access && res?.refresh) {
        // Store tokens immediately
        localStorage.setItem('accessToken', res.access);
        localStorage.setItem('refreshToken', res.refresh);

        // Verify storage immediately
        const storedAccess = localStorage.getItem('accessToken');
        const storedRefresh = localStorage.getItem('refreshToken');

        // Wait a bit more to ensure tokens are fully stored
        await new Promise(resolve => setTimeout(resolve, 200));

        // Double-check tokens are still there
        const finalCheck = localStorage.getItem('accessToken');

        // Refresh the Axios instance to pick up new tokens
        refreshInstance();
      }

      // Set user data in the store
      // The user data might be directly in the response or nested under 'user'
      const userData = res?.user || res;
      if (userData && userData.id) {
        setUser(userData);
      }

      // Invalidate queries to trigger refetches
      qc.invalidateQueries()

      // Small delay to ensure tokens are properly stored
      await new Promise(resolve => setTimeout(resolve, 100))

      // Wait for critical queries to be set up
      try {

        // Temporarily disable prefetch to test token storage

        // Prefetch critical data that will be needed on the main page
        // await Promise.all([
        //   qc.prefetchQuery({
        //     queryKey: ['/api/users/me/'],
        //     queryFn: () => {
        //       return customInstance({ method: 'GET', url: '/api/users/me/' });
        //     },
        //     staleTime: 5 * 60 * 1000, // 5 minutes
        //   }),
        //   qc.prefetchQuery({
        //     queryKey: ['/api/positions/'],
        //     queryFn: () => {
        //       return customInstance({ method: 'GET', url: '/api/positions/' });
        //     },
        //     staleTime: 10 * 60 * 1000, // 10 minutes
        //   }),
        //   qc.prefetchQuery({
        //     queryKey: ['/api/branches/'],
        //     queryFn: () => {
        //       return customInstance({ method: 'GET', url: '/api/branches/' });
        //     },
        //     staleTime: 10 * 60 * 1000, // 10 minutes
        //   })
        // ])

      } catch (error) {
        // Don't fail the login if prefetch fails
      }
    },
  })
}

// Register hook
export function useRegister() {
  const m = useAuthRegisterCreate()
  const qc = useQueryClient()
  const setUser = useAuthStore((s) => s.setUser)
  return useMutation({
    mutationFn: (args: {
      login: string;
      password: string;
      name: string;
      phone?: string;
    }) => m.mutateAsync({
      data: {
        login: args.login,
        password: args.password,
        name: args.name,
        ...(args.phone ? { phone: args.phone } : {})
      }
    }),
    onSuccess: async (data) => {
      const res = (data as any)

      // Extract tokens from response (they might be in res.tokens or directly in res)
      const tokens = res?.tokens || {
        access: res?.access,
        refresh: res?.refresh
      };

      if (tokens?.access && tokens?.refresh) {
        // Store tokens using tokenStorage
        tokenStorage.setTokens({
          access: tokens.access,
          refresh: tokens.refresh
        });

        // Wait a bit to ensure tokens are stored
        await new Promise(resolve => setTimeout(resolve, 100));

        // Refresh the Axios instance to pick up new tokens
        refreshInstance();
      }

      // Set user data in the store
      // The user data might be directly in the response or nested under 'user'
      const userData = res?.user || res;
      if (userData && userData.id) {
        setUser(userData);
      }

      // Invalidate queries to trigger refetches
      qc.invalidateQueries()

      // Small delay to ensure everything is properly set up
      await new Promise(resolve => setTimeout(resolve, 200))
    },
  })
}



