import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type AxiosRequestHeaders,
} from 'axios';
import { BASE_URL } from '../config';
import { leavePage } from '../../utils/leaveGuard';
import { rememberReturnTo } from '../../utils/returnTo';
import { rememberSignOutReason } from '../signOutReason';
import { reportOpenedElsewhere, TEST_PAGE_HEADER, testPageId } from '../../utils/testPage';

let instance: AxiosInstance | null = null;
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: string | null) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  failedQueue = [];
};

function getInstance(): AxiosInstance {
  if (instance) return instance;

  instance = axios.create({
    baseURL: BASE_URL,
    withCredentials: false,
  });

  instance.interceptors.request.use((config) => {
    try {
      const seg = (
        typeof window !== 'undefined' ? window.location.pathname : '/'
      ).split('/')[1];
      const stored = localStorage.getItem('lang');
      const normalized = (v: string | null | undefined) =>
        v === 'ru' || v === 'uz' || v === 'uz-cyrl' ? v : null;
      const lang = normalized(seg) || normalized(stored) || 'uz';
      if (!config.headers) {
        config.headers = {} as AxiosRequestHeaders;
      }
      config.headers['Accept-Language'] = lang as string;
    } catch {
      // Ignore language detection errors
    }

    // The test page names itself: another page's requests for the test are refused
    const pageId = testPageId();
    if (pageId) {
      if (!config.headers) {
        config.headers = {} as AxiosRequestHeaders;
      }
      config.headers[TEST_PAGE_HEADER] = pageId;
    }

    const token = localStorage.getItem('accessToken');

    if (token) {
      // Don't add authorization header for auth endpoints
      const authEndpoints = [
        '/api/auth/password-login/',
        '/api/auth/register/',
        '/api/auth/token/refresh/',
      ];

      const isAuthEndpoint = authEndpoints.some((endpoint) =>
        config.url?.includes(endpoint)
      );

      if (!isAuthEndpoint) {
        if (!config.headers) {
          config.headers = {} as AxiosRequestHeaders;
        }
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return config;
  });

  instance.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error) => {
      const originalRequest = error?.config;
      if (error?.response?.status === 409 && error.response.data?.code === 'opened_elsewhere') {
        reportOpenedElsewhere();
      }
      if (
        (error?.response?.status === 401 ||
          error?.response?.data?.non_field_errors?.includes(
            'Invalid or inactive session'
          )) &&
        originalRequest &&
        !(originalRequest as { _retry?: boolean })._retry
      ) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              if (token) {
                originalRequest.headers = originalRequest.headers ?? {};
                originalRequest.headers['Authorization'] = `Bearer ${token}`;
              }
              return instance!(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        (originalRequest as { _retry?: boolean })._retry = true;
        isRefreshing = true;

        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          processQueue(new Error('No refresh token'), null);
          isRefreshing = false;
          return Promise.reject(error);
        }

        try {
          const refreshUrl = `${BASE_URL}/api/auth/token/refresh/`;
          const seg = (
            typeof window !== 'undefined' ? window.location.pathname : '/'
          ).split('/')[1];
          const stored = localStorage.getItem('lang');
          const normalized = (v: string | null | undefined) =>
            v === 'ru' || v === 'uz' || v === 'uz-cyrl' ? v : null;
          const lang = normalized(seg) || normalized(stored) || 'uz';
          const res = await axios.post(
            refreshUrl,
            { refresh: refreshToken },
            { headers: { 'Accept-Language': lang } }
          );
          const access = res.data?.access as string | undefined;
          const newRefresh =
            (res.data?.refresh as string | undefined) ?? refreshToken;

          if (access) localStorage.setItem('accessToken', access);
          if (newRefresh) localStorage.setItem('refreshToken', newRefresh);

          originalRequest.headers = originalRequest.headers ?? {};
          originalRequest.headers['Authorization'] = `Bearer ${access}`;
          processQueue(null, access ?? null);
          isRefreshing = false;
          return instance!(originalRequest);
        } catch (refreshErr) {
          // A refresh token is good once (the server blacklists it when exchanged). Another
          // tab may have exchanged this same one a moment ago: then use the tokens it stored
          // instead of signing out.
          const storedRefresh = localStorage.getItem('refreshToken');
          const storedAccess = localStorage.getItem('accessToken');
          if (storedRefresh && storedAccess && storedRefresh !== refreshToken) {
            originalRequest.headers = originalRequest.headers ?? {};
            originalRequest.headers['Authorization'] = `Bearer ${storedAccess}`;
            processQueue(null, storedAccess);
            isRefreshing = false;
            return instance!(originalRequest);
          }
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          processQueue(refreshErr, null);
          isRefreshing = false;

          // A candidate whose access time is over: the sign-in page says so
          if ((refreshErr as { response?: { data?: { code?: string } } })?.response?.data?.code === 'candidate_expired') {
            rememberSignOutReason('candidate_expired');
          }

          // If refresh fails, redirect to login
          if (typeof window !== 'undefined') {
            rememberReturnTo();
            leavePage('/login');
          }

          return Promise.reject(refreshErr);
        }
      }
      return Promise.reject(error);
    }
  );

  return instance;
}

export const customInstance = async <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig
): Promise<T> => {
  const axiosInstance = getInstance();
  const response = await axiosInstance({ ...config, ...options });
  // response is an AxiosResponse because response interceptor returns the raw response
  return (response as AxiosResponse).data as T;
};

// Function to refresh the instance after login
export const refreshInstance = () => {
  instance = null;
};
