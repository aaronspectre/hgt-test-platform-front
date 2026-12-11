import {
  useSurveysStartCreate,
  useSessionsProgressRetrieve,
  useSessionsSubmitAnswerCreate,
  useCurrentSessionRetrieve,
  useSessionsRetrieve,
  useSessionsGetQuestionRetrieve,
  useSessionsFinishCreate,
  useProctorVerifyInitialCreate,
  useProctorHeartbeatCreate,
  useProctorRecordViolationCreate,
  useProctorUploadRecordingCreate,
  useProctorUploadChunkCreate,
  useModeratorUsersFlaggedSessionsRetrieve,
  useModeratorUsersSessionViolationsRetrieve,
  useModeratorUsersReviewSessionCreate,
  proctorHeartbeatCreate,
  proctorRecordViolationCreate,
  proctorUploadChunkCreate,
} from './generated/respondentWebAPI';
import type { ProctorRecordViolationCreateBody, ProctorUploadChunkCreateBody } from './generated/models';
import { useMutation, useQuery } from '@tanstack/react-query';
import { customInstance } from './mutator/custom-instance';
import { BASE_URL } from './config';
import { TEST_PAGE_HEADER, testPageId } from '../utils/testPage';

/** Violation type names as the API stores them. */
export type ApiViolationType = 'no_face' | 'multiple_face' | 'one_face' | 'switch_tab';

/** How one violation type is handled for a survey (`survey.violation_rules` in the session payload). */
export type ViolationRule = {
  type: ApiViolationType | string;
  /** false: the violation is not counted for this survey and must not be reported. */
  enabled: boolean;
  /** Violations of this type that end the session; 0 = no limit. */
  max_count: number;
};

/** Answer of POST /api/proctor/record-violation/. */
export type RecordViolationResult = {
  violation_id?: number | null;
  /** false: the type is disabled for the survey or the session is no longer being taken. */
  recorded?: boolean;
  violation_type?: string;
  type_count?: number;
  max_count?: number;
  /** Violations of this type left before the session ends; null when there is no limit. */
  remaining?: number | null;
  total_violations?: number;
  flagged_for_review?: boolean;
  session_status?: string;
  /** true: the session was ended because a violation limit was reached. */
  session_terminated?: boolean;
};

// Plain calls (no hooks) for the monitoring loop, which runs on timers outside of render.

/** Report a proctoring violation. */
export function recordViolation(body: ProctorRecordViolationCreateBody) {
  return proctorRecordViolationCreate(body) as Promise<RecordViolationResult>;
}

/** Report leaving the test page as the page closes or reloads (REVIEW.md S6), counted like
 *  a tab switch. A plain request the browser still sends once the page is gone (keepalive):
 *  no retry and no token refresh, so it is lost if the access token has just run out. */
export function reportPageLeft(sessionId: string) {
  const body = new FormData();
  body.append('session_id', sessionId);
  body.append('violation_type', 'switch_tab');
  const token = localStorage.getItem('accessToken');
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  const pageId = testPageId();
  if (pageId) headers[TEST_PAGE_HEADER] = pageId;
  try {
    void fetch(`${BASE_URL}/api/proctor/record-violation/`, {
      method: 'POST',
      body,
      keepalive: true,
      headers,
    }).catch(() => undefined);
  } catch {
    // Nothing can be done while the page closes
  }
}

/** Answer of POST /api/sessions/<id>/open-page/ and of the face check. */
export type TestPageOpened = {
  page_id?: string;
  /** The face from the start of the test (face-api's 128 numbers): the camera is compared with it. */
  face_descriptor?: number[] | null;
};

/** This page takes the running test over (one page at a time; utils/testPage.ts). */
export function openTestPage(sessionId: string, pageId: string) {
  return customInstance<TestPageOpened>({
    url: `/api/sessions/${sessionId}/open-page/`,
    method: 'POST',
    data: { page_id: pageId },
  });
}

/** 200 while this page holds the test; a 409 "opened_elsewhere" stops it (the interceptor). */
export function checkTestPage(sessionId: string) {
  return customInstance<{ this_page: boolean }>({
    url: `/api/sessions/${sessionId}/page-check/`,
    method: 'GET',
  });
}

/** The face check at the start or when the test is continued: the photo and face-api's
 *  measurements. The server keeps the first of both and answers with the start face. */
export function verifyInitialFace(sessionId: string, faceImage: Blob, descriptor: number[] | null) {
  const body = new FormData();
  body.append('session_id', sessionId);
  body.append('face_image', faceImage);
  if (descriptor && descriptor.length > 0) body.append('face_descriptor', JSON.stringify(descriptor));
  return customInstance<TestPageOpened & { status?: string; session_id?: string }>({
    url: '/api/proctor/verify-initial/',
    method: 'POST',
    headers: { 'Content-Type': 'multipart/form-data' },
    data: body,
  });
}

/** Send what the face check saw; the backend stores it with the session. */
export function sendProctorHeartbeat(body: { session_id: string; face_count: number; confidence_score: number; }) {
  return proctorHeartbeatCreate({ ...body, timestamp: new Date().toISOString() });
}

/** Upload one piece of the session recording. A request without an answer in a minute fails
 *  (and is tried again by the caller) instead of holding up the pieces behind it. */
export function uploadProctorChunk(body: ProctorUploadChunkCreateBody) {
  return proctorUploadChunkCreate(body, { timeout: 60_000 });
}

export function useStartSurvey() {
  const m = useSurveysStartCreate();
  return useMutation({
    mutationFn: (args: { id: number; count?: number }) =>
      m.mutateAsync({
        id: args.id,
        data: { questions_count: args.count ?? 30 },
      }),
  });
}

export function useSessionProgress(sessionId?: string) {
  return useSessionsProgressRetrieve(sessionId ?? '', {
    query: {
      enabled: !!sessionId,
      retry: 1,
      retryDelay: 1000,
    },
  });
}

export function useSubmitAnswer() {
  const m = useSessionsSubmitAnswerCreate();
  return useMutation({
    mutationFn: (args: { sessionId: string; payload: unknown }) =>
      m.mutateAsync({ id: args.sessionId, data: args.payload }),
  });
}

export function useCurrentSession() {
  return useCurrentSessionRetrieve();
}

export function useSessionDetails(sessionId?: string) {
  return useSessionsRetrieve(sessionId ?? '', {
    query: {
      enabled: !!sessionId,
      retry: 1,
      retryDelay: 1000,
    },
  });
}

/**
 * How long a question once fetched is used as it is. Its text, choices and neighbours do not
 * change during a test, and the answer on screen is kept by the test page itself; the test
 * page prefetches the next and the previous question into the same cache (REVIEW.md L16).
 */
export const QUESTION_STALE_MS = 5 * 60 * 1000;

export function useGetQuestion(sessionId?: string, order?: number) {
  return useSessionsGetQuestionRetrieve(
    sessionId ?? '',
    { order: order ?? 1 },
    {
      query: {
        enabled: !!sessionId && !!order && order > 0,
        staleTime: QUESTION_STALE_MS,
        retry: 1, // Only retry once on failure
        retryDelay: 1000, // Wait 1 second before retry
      },
    }
  );
}

export function useFinishSession() {
  const m = useSessionsFinishCreate();
  return useMutation({
    mutationFn: (sessionId: string) =>
      m.mutateAsync({
        id: sessionId,
        data: { expires_at: new Date().toISOString() },
      }),
  });
}

// Proctor API endpoints for face ID monitoring - using generated methods
export function useProctorVerifyInitial() {
  return useProctorVerifyInitialCreate();
}

export function useProctorHeartbeat() {
  return useProctorHeartbeatCreate();
}

export function useProctorRecordViolation() {
  return useProctorRecordViolationCreate();
}

export function useProctorUploadRecording() {
  return useProctorUploadRecordingCreate();
}

export function useProctorUploadChunk() {
  return useProctorUploadChunkCreate();
}

// Moderator API endpoints - using generated methods
export function useModeratorFlaggedSessions() {
  return useModeratorUsersFlaggedSessionsRetrieve({
    query: {
      refetchInterval: 30000, // Check every 30 seconds
      retry: 1,
    },
  });
}

export function useModeratorSessionViolations(sessionId?: string) {
  return useModeratorUsersSessionViolationsRetrieve(sessionId || '', {
    query: {
      enabled: !!sessionId,
      retry: 1,
    },
  });
}

export function useModeratorReviewSession() {
  return useModeratorUsersReviewSessionCreate();
}

// Legacy methods for backward compatibility (can be removed later)
export function useReportViolation() {
  return useProctorRecordViolation();
}

export function useGetViolationCount(sessionId?: string) {
  return useModeratorSessionViolations(sessionId);
}

// Custom sessions API implementation since orval didn't generate it
interface SessionSurvey {
  id: number;
  title: string;
  description: string;
  time_limit_minutes: number;
  questions_count: number;
  passing_score: number;
  max_attempts: number;
  total_questions: string;
}

interface Session {
  id: string;
  survey: SessionSurvey;
  status: 'started' | 'completed' | 'cancelled' | 'expired';
  attempt_number: number;
  started_at: string;
  expires_at: string;
  language: string;
  progress: string;
  time_remaining: string;
  current_question: string;
  score: number;
  total_points: number;
  percentage: string;
  is_passed: boolean;
}

// Custom API function to fetch sessions using axios with proper configuration
async function fetchSessions(): Promise<Session[]> {
  return customInstance<Session[]>({
    method: 'GET',
    url: '/api/sessions/',
  });
}

export function useMyHistory() {
  return useQuery({
    queryKey: ['sessions-history'],
    queryFn: fetchSessions,
    enabled: true,
    retry: 1,
    retryDelay: 1000,
  });
}
