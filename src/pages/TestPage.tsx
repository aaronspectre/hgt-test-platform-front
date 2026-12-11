import type { FC } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useBlocker, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '@heroicons/react/20/solid';
import { ExamBar, type Option, QuestionCard, QuestionNavigator } from '../components/test';
import {
  checkTestPage,
  openTestPage,
  QUESTION_STALE_MS,
  recordViolation,
  reportPageLeft,
  useFinishSession,
  useGetQuestion,
  useSessionDetails,
  useSessionProgress,
  useSubmitAnswer
} from '../api/surveys';
import { useQueryClient } from '@tanstack/react-query';
import {
  getCurrentSessionRetrieveQueryKey,
  getSessionsGetQuestionRetrieveQueryOptions,
} from '../api/generated/respondentWebAPI';
import { handleAuthError } from '../api/auth';
import { useI18n } from "../i18n.tsx";
import { ConfirmationModal } from "../components/ConfirmationModal.tsx";
import { FaceMonitoring, type ViolationType } from "../components/FaceMonitoring.tsx";
import { EmptyBlock, ErrorBlock, Notice, Spinner } from "../components/ui";
import { useAuthStore } from "../stores/authStore";
import { BASE_URL } from "../api/config";
import { isRedirecting, leavePage, markClosing } from "../utils/leaveGuard";
import { newPageId, OPENED_ELSEWHERE, setTestPage } from "../utils/testPage";

type BuiltQuestion = {
  title: string;
  options: Option[];
  multiple: boolean;
  isOpen: boolean;
  choiceLetterToId: Record<string, number>;
  mediaUrl?: string;
  videoUrl?: string;
  // Keep original question object so we can rebuild on language change
  sourceQuestion: any;
};


/** From how long before the end an answer on screen is sent by itself, without a button. */
const SAVE_BEFORE_END_MS = 4000;

/** An answer as text, so the one on screen can be compared with the one the server holds. */
const answerSignature = (isOpen: boolean, letters: string[], text: string) =>
  isOpen ? `text:${text.trim()}` : `choices:${[...letters].sort().join(',')}`;

const TestPage: FC = () => {
  // Build questions dynamically from session/progress; cache loaded question details by order
  const [byOrder, setByOrder] = useState<Record<number, BuiltQuestion>>({});
  const [isExpired, setExpired] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t, lang } = useI18n();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [referenceDescriptor, setReferenceDescriptor] = useState<number[] | null>(null);

  useEffect(() => {
    try {
      const storedDescriptor = sessionStorage.getItem('faceReferenceDescriptor');
      if (storedDescriptor) {
        const parsed = JSON.parse(storedDescriptor);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setReferenceDescriptor(parsed);
        }
      }
    } catch (error) {
      console.log('Failed to load cached face descriptor', error);
    }
  }, []);

  // The reference face stays while the test runs (REVIEW.md S6): someone else coming back to
  // the test in this tab is caught as a face mismatch. It goes when the test ends (endTest,
  // handleTestTermination); a new tab has none and asks for the face check again.
  const allowLeaveRef = useRef(false);
  /**
   * The test is over: forget its face and its face check, and let the page go without asking.
   * With the check still marked done, the start page sent the person straight back to the
   * finished test, which then reloaded the whole site to leave it (REVIEW.md L13).
   */
  const endedTestRef = useRef<{ sessionId?: string; queryClient: typeof queryClient }>({ queryClient });
  const endTest = () => {
    allowLeaveRef.current = true;
    sessionStorage.removeItem('faceReferenceDescriptor');
    const { sessionId: ended, queryClient: cache } = endedTestRef.current;
    if (ended) sessionStorage.removeItem(`faceVerificationCompleted_${ended}`);
    // The start page must ask the server again, not trust a running test it saw earlier
    cache.removeQueries({ queryKey: getCurrentSessionRetrieveQueryKey() });
  };

  // Get sessionId from URL params or localStorage
  const sessionId = useMemo(() => {
    // First try URL params
    const urlSessionId = searchParams.get('sessionId');
    if (urlSessionId) {
      return urlSessionId;
    }

    // Fallback to localStorage
    try {
      const session = JSON.parse(localStorage.getItem('currentSurveySession') || 'null');
      return session?.id as string | undefined;
    } catch {
      return undefined;
    }
  }, [searchParams]);
  useEffect(() => {
    endedTestRef.current = { sessionId, queryClient };
  }, [sessionId, queryClient]);

  // Use session details endpoint when we have a sessionId, fallback to progress endpoint
  const sessionQuery = useSessionDetails(sessionId);
  const progressQuery = useSessionProgress(sessionId);

  // Prefer session details data over progress data
  const sessionData = sessionQuery.data as any;

  const progressData = progressQuery.data as any;

  const total = sessionData?.progress?.total_questions ?? progressData?.progress?.total_questions ?? 0;

  const [current, setCurrent] = useState<number | null>(null); // Will be set when session data loads
  const [answers, setAnswers] = useState<Record<number, string[]>>({}); // key: order → selected letters
  const [textAnswers, setTextAnswers] = useState<Record<number, string>>({}); // key: order → text answer
  const submitAnswer = useSubmitAnswer();
  const finishSession = useFinishSession();
  // What the server already holds for each question (order → answer as text), to tell saved from changed
  const savedRef = useRef<Record<number, string>>({});
  // Questions answered in this visit, shown as answered at once without waiting for the next progress fetch
  const [submittedOrders, setSubmittedOrders] = useState<number[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<'finish' | 'lastAnswer' | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const selfViewRef = useRef<HTMLVideoElement>(null);
  const hasInitialized = useRef(false); // Track if we've already initialized the current order
  const hasCheckedVerificationRef = useRef(false); // Track if we've checked face verification
  const hasCheckedStatusRef = useRef(false); // Track if we've checked session status

  // Face monitoring state
  const [isFaceMonitoringActive, setIsFaceMonitoringActive] = useState(false);

  // One page at a time (owner, 2026-12-11: "only 1 session is allowed"; utils/testPage.ts).
  // This page takes the test over before it asks for a question or turns the camera on, and
  // the face from the start of the test, from the server, is the one the camera is compared
  // with ("keeping starting face id reference"). Another page opening the test later stops
  // this one: the server refuses its requests and it says so.
  const [pageId] = useState(newPageId);
  const [holdsTest, setHoldsTest] = useState(false);
  const [openedElsewhere, setOpenedElsewhere] = useState(false);
  const [pageError, setPageError] = useState(false);

  useEffect(() => {
    if (!sessionId) return;
    // Without the face check in this tab the page is sent away (the check below)
    if (sessionStorage.getItem(`faceVerificationCompleted_${sessionId}`) !== 'true') return;
    let cancelled = false;
    setTestPage(pageId);
    openTestPage(sessionId, pageId)
      .then((opened) => {
        if (cancelled) return;
        const startFace = opened?.face_descriptor;
        if (Array.isArray(startFace) && startFace.length > 0) {
          setReferenceDescriptor(startFace);
          sessionStorage.setItem('faceReferenceDescriptor', JSON.stringify(startFace));
        }
        setHoldsTest(true);
      })
      .catch((error) => {
        if (cancelled || handleAuthError(error)) return;
        if ((error as { response?: { data?: { code?: string } } })?.response?.data?.code === 'session_not_running') {
          // The test has ended in the meantime
          endTest();
          localStorage.removeItem('currentSurveySession');
          navigate('/', { replace: true });
          return;
        }
        setPageError(true);
      });
    return () => {
      cancelled = true;
      setTestPage(null);
    };
  }, [sessionId, pageId, navigate]);

  useEffect(() => {
    const stop = () => setOpenedElsewhere(true);
    window.addEventListener(OPENED_ELSEWHERE, stop);
    return () => window.removeEventListener(OPENED_ELSEWHERE, stop);
  }, []);

  useEffect(() => {
    if (!openedElsewhere) return;
    // Nothing more from this page: no camera, no leaving question, no report on closing.
    // Continuing here means opening the test again from the list, after a face check.
    allowLeaveRef.current = true;
    setIsFaceMonitoringActive(false);
    setTestPage(null);
    if (sessionId) sessionStorage.removeItem(`faceVerificationCompleted_${sessionId}`);
    sessionStorage.removeItem('faceReferenceDescriptor');
  }, [openedElsewhere, sessionId]);

  // A page that is idle or in the background learns it too: every 15 s, and when it is shown again
  useEffect(() => {
    if (!sessionId || !holdsTest || openedElsewhere) return;
    const check = () => {
      checkTestPage(sessionId).catch(() => undefined);
    };
    const timer = setInterval(check, 15_000);
    const shown = () => {
      if (document.visibilityState === 'visible') check();
    };
    document.addEventListener('visibilitychange', shown);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', shown);
    };
  }, [sessionId, holdsTest, openedElsewhere]);

  // Get current question using the navigation endpoint - only call when we have valid data
  const questionQuery = useGetQuestion(holdsTest ? sessionId : undefined, current ?? undefined);

  // Get question data from the navigation endpoint
  const questionData = questionQuery.data as any;
  const currentQuestionFromNav = questionData?.question;
  const navigationData = questionData?.navigation;
  const existingAnswer = questionData?.answer;

  // Handle loading and error states
  const isLoading = sessionQuery.isLoading || progressQuery.isLoading || questionQuery.isLoading;
  // An error only when there is nothing to show: a failed background refetch keeps the data
  // it had, and taking the screen away stopped the camera and the recording (REVIEW.md M2)
  const hasError = (sessionQuery.error && !sessionQuery.data)
    || (progressQuery.error && !progressQuery.data)
    || (questionQuery.error && !questionQuery.data);

  // Handle authentication errors from session queries
  useEffect(() => {
    const errors = [sessionQuery.error, progressQuery.error, questionQuery.error];
    for (const error of errors) {
      if (error && handleAuthError(error)) {
        return; // Already redirected to login
      }
    }
  }, [sessionQuery.error, progressQuery.error, questionQuery.error]);

  // drive timer/expiration from API response
  // The end comes from the server's own count of seconds left, from when its answer arrived:
  // this computer's clock may be minutes off (REVIEW.md M3: 5 minutes fast ended the test 5
  // minutes early). expires_at is the fallback for a server that does not send it.
  const expiresAtIso = (sessionData?.expires_at ?? progressData?.session?.expires_at) as string | undefined;
  const secondsLeft = sessionData?.seconds_left as number | undefined;
  const answeredAt = sessionQuery.dataUpdatedAt;
  const expiresAtMs = useMemo(() => {
    if (typeof secondsLeft === 'number' && answeredAt) return answeredAt + secondsLeft * 1000;
    return expiresAtIso ? new Date(expiresAtIso).getTime() : undefined;
  }, [secondsLeft, answeredAt, expiresAtIso]);

  // The start, as far before that end as the server has it (the progress bar)
  const startedAtIso = (sessionData?.started_at ?? progressData?.session?.started_at) as string | undefined;
  const startedAtMs = useMemo(() => {
    if (!startedAtIso) return undefined;
    if (!expiresAtIso || !expiresAtMs) return new Date(startedAtIso).getTime();
    return expiresAtMs - (new Date(expiresAtIso).getTime() - new Date(startedAtIso).getTime());
  }, [startedAtIso, expiresAtIso, expiresAtMs]);

  useEffect(() => {
    if (!expiresAtMs) return;
    const now = Date.now();
    if (now >= expiresAtMs) {
      setExpired(true);
    }
  }, [expiresAtMs]);

  // No periodic refresh needed - only fetch when navigating or submitting answers

  // Check face verification completion before initializing test (only once)
  useEffect(() => {
    if (!sessionId || hasCheckedVerificationRef.current) return;

    const isFaceVerificationCompleted = sessionStorage.getItem(`faceVerificationCompleted_${sessionId}`) === 'true';

    if (!isFaceVerificationCompleted) {
      // Face verification not completed - redirect to profile
      console.log('Face verification not completed, redirecting to profile');
      hasCheckedVerificationRef.current = true;
      // Clear session data to prevent auto-redirect loop
      localStorage.removeItem('currentSurveySession');
      sessionStorage.removeItem(`faceVerificationCompleted_${sessionId}`);
      // Use window.location to break the React Router navigation cycle
      leavePage('/');
      return;
    }
  }, [sessionId, navigate]);

  // Check if session is already finished/completed/expired/cancelled (only once)
  useEffect(() => {
    if (!sessionId || hasCheckedStatusRef.current) return;
    // Wait for data to load
    if (sessionQuery.isLoading || progressQuery.isLoading) return;
    if (!sessionData && !progressData) return;

    const sessionStatus = sessionData?.status ?? progressData?.session?.status;
    const finishedStatuses = ['completed', 'expired', 'cancelled'];

    if (sessionStatus && finishedStatuses.includes(sessionStatus)) {
      console.log(`Session ${sessionId} is already ${sessionStatus}, redirecting to profile`);
      hasCheckedStatusRef.current = true;
      // Forget the test, so the start page does not send the person back here. Leaving within
      // the app, not with a full reload: a reload cut off the last piece of the recording,
      // still being sent after the test ended (REVIEW.md L13)
      localStorage.removeItem('currentSurveySession');
      endTest();
      navigate('/', { replace: true });
      return;
    }
  }, [sessionData, progressData, sessionId, navigate, sessionQuery.isLoading, progressQuery.isLoading]);

  // Initialize current order when session data becomes available (only once)
  useEffect(() => {
    if (!hasInitialized.current && current === null) {
      const sessionCurrentOrder = sessionData?.current_question?.order ?? progressData?.session?.current_question?.order;
      if (sessionCurrentOrder) {

        setCurrent(sessionCurrentOrder);
        hasInitialized.current = true;
      }
    }
  }, [sessionData, progressData, current]);

  // Start face monitoring when test begins (only if face verification was completed)
  useEffect(() => {
    if (current !== null && !isExpired && sessionId && holdsTest && !openedElsewhere) {
      const isFaceVerificationCompleted = sessionStorage.getItem(`faceVerificationCompleted_${sessionId}`) === 'true';
      if (isFaceVerificationCompleted) {
        setIsFaceMonitoringActive(true);
      }
    }
  }, [current, isExpired, sessionId, holdsTest, openedElsewhere]);

  // Face monitoring handlers
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleFaceViolation = (_violationType: ViolationType) => {
    // Violation count is tracked by the server via survey settings
  };

  // The server ended the session because a violation limit of the survey was reached
  const handleTestTermination = () => {
    setIsFaceMonitoringActive(false);
    endTest();

    // Clear session data so that the profile page does not send the user back to the test
    localStorage.removeItem('currentSurveySession');
    if (sessionId) {
      sessionStorage.removeItem(`faceVerificationCompleted_${sessionId}`);
    }

    // Navigate to profile with error message
    navigate('/?error=test_terminated');
  };

  // When expired, cleanup and push to profile
  useEffect(() => {
    if (isExpired) {
      endTest();
      localStorage.removeItem('currentSurveySession');
      navigate('/');
    }
  }, [isExpired, navigate]);

  // Leaving a running test asks first, and leaving anyway counts as a violation, like a tab
  // switch (REVIEW.md S6): the back key and links through the router (useBlocker), a reload or
  // closing the tab through the browser's own question (beforeunload; pagehide reports it)
  const liveStatus = (sessionData?.status ?? progressData?.session?.status) as string | undefined;
  const isRunning = !!sessionId && !isExpired && (liveStatus === 'started' || liveStatus === 'in_progress');
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    isRunning && !allowLeaveRef.current && currentLocation.pathname !== nextLocation.pathname);
  const [isLeaving, setIsLeaving] = useState(false);

  async function confirmLeave() {
    if (blocker.state !== 'blocked' || !sessionId) return;
    setIsLeaving(true);
    let terminated = false;
    try {
      const result = await recordViolation({ session_id: sessionId, violation_type: 'switch_tab' });
      terminated = !!result.session_terminated;
    } catch (error) {
      if (handleAuthError(error)) return;
      // Not recorded (no connection): the gap in the recording still shows it
      console.log('Failed to report leaving the test page:', error);
    } finally {
      setIsLeaving(false);
    }
    if (terminated) {
      blocker.reset();
      handleTestTermination();
      return;
    }
    allowLeaveRef.current = true;
    blocker.proceed();
  }

  useEffect(() => {
    if (!isRunning || !sessionId) return;
    const ask = (event: BeforeUnloadEvent) => {
      if (allowLeaveRef.current || isRedirecting()) return;
      event.preventDefault();
      event.returnValue = ''; // browsers before 2023 ask only with this
    };
    const left = () => {
      if (allowLeaveRef.current || isRedirecting()) return;
      markClosing(true);
      reportPageLeft(sessionId);
    };
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) markClosing(false);
    };
    window.addEventListener('beforeunload', ask);
    window.addEventListener('pagehide', left);
    window.addEventListener('pageshow', restored);
    return () => {
      window.removeEventListener('beforeunload', ask);
      window.removeEventListener('pagehide', left);
      window.removeEventListener('pageshow', restored);
    };
  }, [isRunning, sessionId]);

  // Initialize questions from navigation endpoint or fallback sources
  useEffect(() => {
    // First try navigation endpoint data
    if (currentQuestionFromNav && !byOrder[currentQuestionFromNav.order]) {
      const built = buildQuestionFrom(currentQuestionFromNav);
      setByOrder((prev) => ({ ...prev, [currentQuestionFromNav.order]: built }));

      // Load existing answer if available
      if (existingAnswer) {
        if (built.isOpen && existingAnswer.text_answer) {
          setTextAnswers((prev) => ({ ...prev, [currentQuestionFromNav.order]: existingAnswer.text_answer }));
          savedRef.current[currentQuestionFromNav.order] = answerSignature(true, [], existingAnswer.text_answer);
        } else {
          // The API sends the saved choices as selected_choices: [{ id, ... }]; turn them
          // back into letters, so a reload or a resumed test shows the answer chosen
          const savedIds: number[] = (existingAnswer.selected_choices ?? []).map((choice: { id: number }) => choice.id);
          const letters = Object.keys(built.choiceLetterToId).filter((letter) =>
            savedIds.includes(built.choiceLetterToId[letter])
          );
          if (letters.length > 0) {
            setAnswers((prev) => ({ ...prev, [currentQuestionFromNav.order]: letters }));
            savedRef.current[currentQuestionFromNav.order] = answerSignature(false, letters, '');
          }
        }
      }
      return;
    }

    // The fallbacks below only show the first question sooner while the test opens. Later the
    // session's "current question" is the first unanswered one: while another question
    // loaded, it took over the screen and could be answered (REVIEW.md L15)
    if (current !== null) return;

    // Fallback to session data
    const currentQ = sessionData?.current_question;
    if (currentQ && !byOrder[currentQ.order]) {
      const built = buildQuestionFrom(currentQ);
      setByOrder((prev) => ({ ...prev, [currentQ.order]: built }));
      setCurrent(currentQ.order);
      return;
    }

    // Final fallback to localStorage
    try {
      const storedSession = JSON.parse(localStorage.getItem('currentSurveySession') || 'null');
      const startQ = (storedSession as any)?.current_question;
      if (startQ && !byOrder[startQ.order]) {
        const built = buildQuestionFrom(startQ);
        setByOrder((prev) => ({ ...prev, [startQ.order]: built }));
        setCurrent(startQ.order);
      }
    } catch {
      // Ignore parsing errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionFromNav, existingAnswer, sessionData, sessionId, current]);

  function getLocalizedText(entity: any): string {
    if (!entity) return '';
    const byLang: Record<string, string | undefined> = {
      uz: entity.text_uz,
      'uz-cyrl': entity.text_uz_cyrl,
      ru: entity.text_ru,
    };
    const candidate = byLang[lang];
    return (
      (typeof candidate === 'string' && candidate.trim().length > 0 ? candidate : undefined) ||
      (typeof entity.text === 'string' && entity.text.trim().length > 0 ? entity.text : undefined) ||
      entity.text_ru || entity.text_uz || entity.text_uz_cyrl || ''
    );
  }

  function buildQuestionFrom(qObj: any): BuiltQuestion {
    const q = qObj.question ?? qObj; // accept either wrapper or plain
    const isOpen = q.question_type === 'open';
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const choiceLetterToId: Record<string, number> = {};
    // The choices stay in the order the server sends: it shuffles them, so that nobody can pass
    // on an answer as "the first one" (sorting them by their stored order undid that, REVIEW.md L17)
    const options: Option[] = isOpen ? [] : (q.choices ?? []).map((c: any, idx: number) => {
      const key = letters[idx] ?? String(idx + 1);
      choiceLetterToId[key] = c.id;
      return { key, label: getLocalizedText(c) };
    });
    return {
      title: getLocalizedText(q),
      options,
      multiple: q.question_type === 'multiple',
      isOpen,
      choiceLetterToId,
      mediaUrl: q.image ?? undefined,
      videoUrl: q.video ?? undefined,
      sourceQuestion: qObj,
    };
  }

  // When language changes, rebuild the cached questions using their source
  useEffect(() => {
    setByOrder((prev) => {
      const next: Record<number, BuiltQuestion> = {};
      for (const [orderStr, built] of Object.entries(prev)) {
        const orderNum = Number(orderStr);
        const rebuilt = built?.sourceQuestion ? buildQuestionFrom(built.sourceQuestion) : built;
        next[orderNum] = rebuilt;
      }
      return next;
    });
  }, [lang]);

  // Use navigation endpoint data as primary source, fallback to session data
  const currentQuestion = currentQuestionFromNav ?? sessionData?.current_question ?? progressData?.session?.current_question;
  // The question asked for; while it loads, its place shows a placeholder (REVIEW.md L15)
  const order = current ?? currentQuestion?.order ?? 1;
  const built = byOrder[order];
  const selected = answers[order] || [];
  const textAnswer = textAnswers[order] || '';

  // Ensure we have valid values for ProgressBar
  const safeOrder = Math.max(order, 1);
  const safeTotal = Math.max(total, 1);

  // Prefetch the next and the previous question for smoother navigation, into the same cache
  // entry useGetQuestion reads: the old key was read by nothing, so every question was
  // fetched twice (REVIEW.md L16)
  useEffect(() => {
    if (!sessionId) return;
    const neighbours = [
      navigationData?.has_next ? navigationData.next_order : null,
      navigationData?.has_previous ? navigationData.previous_order : null,
    ];
    for (const neighbour of neighbours) {
      if (!neighbour || byOrder[neighbour]) continue;
      queryClient.prefetchQuery({
        ...getSessionsGetQuestionRetrieveQueryOptions(sessionId, { order: neighbour }),
        staleTime: QUESTION_STALE_MS,
      });
    }
  }, [sessionId, navigationData?.has_next, navigationData?.next_order, navigationData?.has_previous, navigationData?.previous_order, byOrder, queryClient]);

  // Check if current question has any answers selected
  const hasAnswers = built?.isOpen ? textAnswer.trim().length > 0 : selected.length > 0;

  // Which questions the server has an answer for
  const questionsData = progressData?.questions ?? [];
  const answeredFlags = Array.from({ length: Math.max(total, 0) }).map((_, i) =>
    !!questionsData[i]?.is_answered || submittedOrders.includes(i + 1));
  const answeredCount = answeredFlags.filter(Boolean).length;

  // The answer on screen differs from what the server holds
  const isDirty = hasAnswers && answerSignature(!!built?.isOpen, selected, textAnswer) !== savedRef.current[order];

  // The server ends the test by itself once every question has an answer,
  // so answering the last open question is the same as finishing
  const othersUnanswered = answeredFlags.filter((isAnswered, i) => !isAnswered && i !== order - 1).length;
  const isFinalAnswer = total > 0 && othersUnanswered === 0;
  const hasNext = !!navigationData?.has_next && !!navigationData?.next_order && order !== total;

  function toggleOption(key: string) {
    setAnswers((prev) => {
      const cur = prev[order] || [];
      const next = (built?.multiple ?? false)
        ? cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key]
        : [key];
      return { ...prev, [order]: next };
    });
  }

  function handleTextChange(value: string) {
    setTextAnswers((prev) => ({ ...prev, [order]: value }));
  }

  const [isFinishing, setIsFinishing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  function leaveTest() {
    endTest();
    localStorage.removeItem('currentSurveySession');
    navigate('/');
  }

  async function finishTest() {
    if (!sessionId) {
      leaveTest();
      return;
    }

    setIsFinishing(true);
    try {
      await finishSession.mutateAsync(sessionId);
      leaveTest();
    } catch (error) {
      // Check if it's an authentication error and handle it
      if (handleAuthError(error)) {
        return; // Already redirected to login
      }
      // Still leave even if finish fails: the server closes the session when its time is up
      leaveTest();
    } finally {
      setIsFinishing(false);
    }
  }

  /** Sends the answer on screen. 'finished' means the server closed the test with it. */
  async function submitCurrent(): Promise<'saved' | 'finished' | 'failed' | 'nothing'> {
    if (!sessionId || !built || !hasAnswers) return 'nothing';

    // The id of the question on screen, kept with it: while it is fetched again, the session's
    // "current question" is another one (the first unanswered)
    const source = built.sourceQuestion;
    const currentQuestionId = (source?.question ?? source)?.id ?? currentQuestionFromNav?.question?.id;
    if (!currentQuestionId) return 'failed';

    const payload: any = { question_id: currentQuestionId };
    if (built.isOpen) {
      payload.text_answer = textAnswer.trim();
    } else {
      const choiceIds = selected.map((letter) => built.choiceLetterToId[letter]).filter(Boolean);
      if (choiceIds.length === 0) return 'failed';
      payload.choice_ids = choiceIds;
    }

    setIsSaving(true);
    try {
      const res: any = await submitAnswer.mutateAsync({ sessionId, payload });
      savedRef.current[order] = answerSignature(built.isOpen, selected, textAnswer);
      setSubmittedOrders((prev) => prev.includes(order) ? prev : [...prev, order]);
      setSaveError(null);
      if (res?.final_score || res?.session?.status === 'completed') return 'finished';
      return 'saved';
    } catch (error) {
      if (handleAuthError(error)) return 'failed'; // Already redirected to login
      setSaveError(t('test.saveError'));
      return 'failed';
    } finally {
      setIsSaving(false);
    }
  }

  /** Go to another question, first saving a changed answer so that it is not lost. */
  async function moveTo(targetOrder: number) {
    if (targetOrder === order || isSaving) return;
    // The very last open answer is not sent on the way out: sending it would end the test
    if (isDirty && !isFinalAnswer) {
      const result = await submitCurrent();
      if (result === 'failed') return;
      if (result === 'finished') {
        leaveTest();
        return;
      }
      progressQuery.refetch();
    }
    setSaveError(null);
    setCurrent(targetOrder);
  }

  /** The main button under the question: save and go on, or save and finish. */
  async function handlePrimary() {
    if (!hasAnswers || isSaving) return;

    if (isFinalAnswer) {
      setConfirm('lastAnswer');
      return;
    }

    if (isDirty || !answeredFlags[order - 1]) {
      const result = await submitCurrent();
      if (result === 'failed') return;
      if (result === 'finished') {
        leaveTest();
        return;
      }
      // Refresh data
      sessionQuery.refetch();
      progressQuery.refetch();
    }

    if (hasNext) {
      setCurrent(navigationData.next_order);
    } else {
      // Last question in order while others are still open: offer to finish or go back to them
      setConfirm('finish');
    }
  }

  async function confirmLastAnswer() {
    const result = await submitCurrent();
    if (result === 'failed') {
      setConfirm(null);
      return;
    }
    if (result === 'finished') {
      leaveTest();
      return;
    }
    // The server did not close the test by itself (for example the answer was already stored): close it
    await finishTest();
  }

  async function confirmFinish() {
    if (isDirty) {
      const result = await submitCurrent();
      if (result === 'finished') {
        leaveTest();
        return;
      }
      if (result === 'failed') {
        setConfirm(null);
        return;
      }
    }
    await finishTest();
  }

  function goToFirstUnanswered() {
    setConfirm(null);
    const firstOpen = answeredFlags.findIndex((isAnswered) => !isAnswered);
    // Through moveTo, which first sends a changed answer: it was dropped (REVIEW.md L14)
    if (firstOpen >= 0 && firstOpen + 1 !== order) moveTo(firstOpen + 1);
  }

  // In the last seconds an answer is sent as soon as it is chosen: the server scores only what
  // arrived in time and refuses answers after it, so a choice left on screen was dropped when
  // the time ran out (REVIEW.md L14)
  const [lastSeconds, setLastSeconds] = useState(false);
  useEffect(() => {
    if (!expiresAtMs) return;
    const wait = expiresAtMs - SAVE_BEFORE_END_MS - Date.now();
    if (wait <= 0) {
      setLastSeconds(true);
      return;
    }
    const timer = setTimeout(() => setLastSeconds(true), wait);
    return () => clearTimeout(timer);
  }, [expiresAtMs]);
  useEffect(() => {
    if (!lastSeconds || !isDirty || isSaving || isExpired) return;
    submitCurrent().then((result) => {
      if (result === 'finished') leaveTest();
      else if (result === 'saved') progressQuery.refetch();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastSeconds, isDirty, isSaving, isExpired]);

  // Self-view: show the camera picture the monitoring is looking at
  useEffect(() => {
    if (selfViewRef.current) selfViewRef.current.srcObject = cameraStream;
  }, [cameraStream]);

  // Questions that will stay without an answer if the test is finished now (the one on screen is sent first)
  const unansweredAtFinish = answeredFlags.filter((isAnswered, i) =>
    !isAnswered && !(i === order - 1 && hasAnswers)).length;

  // Another window has the test now: this one says so and does nothing more
  if (openedElsewhere) {
    return (
      <div className="mx-auto max-w-page px-4 py-10 sm:px-6">
        <section className="panel max-w-xl" role="alert">
          <EmptyBlock
            title={t('test.openedElsewhereTitle')}
            description={t('test.openedElsewhereText')}
            action={(
              <button type="button" className="btn btn-primary" onClick={() => leavePage('/')}>
                {t('test.openedElsewhereBack')}
              </button>
            )}
          />
        </section>
      </div>
    );
  }

  // Show error state
  if (hasError || pageError) {
    return <ErrorBlock description={t('error.testData')} onRetry={() => window.location.reload()} />;
  }

  // The survey records the camera (a server that does not say so means yes)
  const isRecorded = sessionData?.survey?.video_recording_enabled !== false;
  const surveyTitle = sessionData?.survey?.title || progressData?.session?.survey?.title || t('progress.mainQuestions');
  const primaryIsFinish = isFinalAnswer || !hasNext;
  const primaryDisabled = isExpired || !hasAnswers || isLoading || isSaving;

  const questionNav = (
    <>
      <button
        type="button"
        disabled={isExpired || isSaving || !navigationData?.has_previous}
        onClick={() => navigationData?.previous_order && moveTo(navigationData.previous_order)}
        className="btn btn-outline"
      >
        <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{t('test.previous')}</span>
        <span className="sr-only sm:hidden">{t('test.previous')}</span>
      </button>
      <button
        type="button"
        disabled={primaryDisabled}
        onClick={handlePrimary}
        className={`btn min-w-[132px] ${primaryIsFinish ? 'btn-primary' : 'btn-brand'}`}
      >
        {isSaving || isLoading ? <Spinner className="h-4 w-4" /> : null}
        {primaryIsFinish ? t('test.finish') : t('test.next')}
        {primaryIsFinish
          ? <CheckIcon className="h-4 w-4" aria-hidden="true" />
          : <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />}
      </button>
    </>
  );

  return (
    <>
      <ExamBar
        title={surveyTitle}
        answered={answeredCount}
        total={safeTotal}
        isFinishing={isFinishing}
        endTime={expiresAtMs}
        startTime={startedAtMs}
        timeLimitMinutes={sessionData?.survey?.time_limit_minutes}
        onExpire={() => {
          setExpired(true);
          finishTest();
        }}
        onFinishClick={() => setConfirm('finish')}
      />

      <div className="mx-auto grid max-w-page grid-cols-1 items-start gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:py-6">
        <div className="min-w-0 space-y-4">
          {saveError && <Notice tone="bad" onDismiss={() => setSaveError(null)}>{saveError}</Notice>}

          {built ? (
            <QuestionCard
              index={order}
              total={safeTotal}
              title={built.title}
              options={built.options}
              selectedKeys={selected}
              multiple={built.multiple}
              isOpen={built.isOpen}
              textAnswer={textAnswer}
              onToggle={toggleOption}
              onTextChange={handleTextChange}
              footer={questionNav}
              media={built.videoUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-control border border-line bg-sunken">
                  <video
                    src={built.videoUrl.startsWith('http') ? built.videoUrl : `${BASE_URL}${built.videoUrl}`}
                    controls
                    playsInline
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : built.mediaUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-control border border-line bg-sunken">
                  <img
                    src={built.mediaUrl}
                    onError={e => {
                      (e.currentTarget as HTMLImageElement).src = '/test-image.png';
                    }}
                    className="h-full w-full object-contain"
                    alt=""
                  />
                </div>
              ) : null}
            />
          ) : (
            <section className="panel p-5 md:p-8" role="status" aria-label={t('test.loadingQuestion')}>
              <div className="skeleton h-3 w-24" />
              <div className="skeleton mt-4 h-6 w-full" />
              <div className="skeleton mt-2 h-6 w-2/3" />
              <div className="mt-7 space-y-2.5">
                {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-12" />)}
              </div>
            </section>
          )}
        </div>

        <aside className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1">
          {/* Map of the test */}
          <section className="panel" aria-labelledby="question-map-title">
            <div className="panel-head">
              <h2 id="question-map-title" className="panel-title">{t('surveySelection.questions')}</h2>
              <span className="tabular-nums text-[13px] text-ink-2">{answeredCount} / {safeTotal}</span>
            </div>
            <div className="panel-body">
              <QuestionNavigator
                total={safeTotal}
                currentIndex={Math.max(safeOrder - 1, 0)}
                answered={answeredFlags}
                disabled={isExpired || isSaving}
                onSelect={(i) => moveTo(i + 1)}
              />
            </div>
          </section>

          {/* What the camera sees, so the person can keep the face in the frame */}
          {isFaceMonitoringActive && (
            <section className="panel overflow-hidden" aria-labelledby="camera-title">
              <div className="panel-head">
                <h2 id="camera-title" className="panel-title">{t('exam.camera')}</h2>
                <span className={`tag ${cameraStream && isRecorded ? 'tag-bad' : ''}`}>
                  {!cameraStream ? t('exam.cameraWaiting') : isRecorded ? t('exam.cameraOn') : t('exam.cameraNotRecorded')}
                </span>
              </div>
              <div className="aspect-[4/3] bg-charcoal-deep">
                <video ref={selfViewRef} autoPlay muted playsInline
                  className="h-full w-full -scale-x-100 object-cover" />
              </div>
              <p className="px-5 py-3 text-[13px] text-ink-2">{t('exam.cameraHint')}</p>
            </section>
          )}
        </aside>
      </div>

      <ConfirmationModal
        isOpen={confirm === 'finish'}
        onClose={() => setConfirm(null)}
        onConfirm={confirmFinish}
        isLoading={isFinishing || isSaving}
        tone="danger"
        title={t('test.finishConfirmTitle')}
        message={
          <>
            {unansweredAtFinish > 0
              ? t('test.finishConfirmUnanswered', { count: unansweredAtFinish })
              : t('test.finishConfirmAll')}
            {unansweredAtFinish > 0 && (
              <button type="button" onClick={goToFirstUnanswered} className="link mt-3 block text-left">
                {t('test.goToUnanswered')}
              </button>
            )}
          </>
        }
        confirmText={t('test.finishTest')}
        cancelText={t('test.continue')}
      />

      <ConfirmationModal
        isOpen={confirm === 'lastAnswer'}
        onClose={() => setConfirm(null)}
        onConfirm={confirmLastAnswer}
        isLoading={isFinishing || isSaving}
        title={t('test.lastAnswerTitle')}
        message={t('test.lastAnswerText')}
        confirmText={t('test.submitAndFinish')}
        cancelText={t('test.continue')}
      />

      <ConfirmationModal
        isOpen={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        onConfirm={confirmLeave}
        isLoading={isLeaving}
        tone="danger"
        title={t('test.leaveTitle')}
        message={t('test.leaveText')}
        confirmText={t('test.leave')}
        cancelText={t('test.stay')}
      />

      {/* Face Monitoring Component */}
      <FaceMonitoring
        isActive={isFaceMonitoringActive}
        sessionId={sessionId || ''}
        userId={user?.id?.toString()}
        onViolation={handleFaceViolation}
        onTestTerminated={handleTestTermination}
        checkInterval={3000}
        referenceDescriptor={referenceDescriptor}
        violationRules={sessionData?.survey?.violation_rules}
        onStream={setCameraStream}
        recordVideo={sessionData ? sessionData.survey?.video_recording_enabled !== false : undefined}
      />
    </>
  );
};

export default TestPage
