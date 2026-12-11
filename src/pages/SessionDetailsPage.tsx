import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DocumentCheckIcon } from '@heroicons/react/20/solid';
import { useQuery } from '@tanstack/react-query';
import Hls from 'hls.js';
import { useI18n } from '../i18n';
import { handleAuthError } from '../api/auth';
import { certificatePagePath } from '../api/certificate';
import { useModeratorUserSessionDetails } from '../api/moderator';
import { useModeratorUsersSessionViolationsRetrieve, useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { customInstance } from '../api/mutator/custom-instance';
import type { Column } from "../components/DataTable.tsx";
import { DataTable } from "../components/DataTable.tsx";
import { StatusBadge } from "../components/StatusBadge.tsx";
import { EmptyBlock, ErrorBlock, LoadingBlock, Meta, Notice, Page, ScoreMeter, Spinner } from '../components/ui';
import { answerOutcome, countOutcomes, outcomeTally } from '../utils/answers';
import { OutcomeBadge } from '../components/OutcomeBadge';
import { formatDateTime } from '../utils/format';
import { endNoteKey, pointsOf, VERDICT_TAG, VERDICT_TEXT, verdictOf } from '../utils/score';
import UserSessionDetailsPage from './UserSessionDetailsPage';

type AnswerFilter = 'all' | 'wrong';

interface LocalizedText {
  text?: string;
  text_uz?: string;
  text_uz_cyrl?: string;
  text_ru?: string;
}

interface Choice extends LocalizedText {
  id: number;
}

interface SessionAnswer {
  is_correct: boolean | null;
  text_answer?: string;
  selected_choices?: Choice[];
}

interface SessionQuestion {
  /** `points`: what the question was worth in this test */
  question: LocalizedText & { question_type?: string; choices?: Choice[]; points?: number | null };
  /** What it earned (a multiple-choice answer can earn part) */
  points_earned?: number | null;
  answer: SessionAnswer | null;
}

interface SessionDetails {
  session?: {
    survey?: { title?: string; passing_score?: number | null };
    user?: { name?: string; position?: string; branch?: string };
    attempt_number?: number;
    status?: string;
    score?: number | null;
    total_points?: number | null;
    is_passed?: boolean | null;
    points_earned?: number | null;
    points_total?: number | null;
    /** finished | time | violation ("cancelled" only on old tests) */
    end_reason?: string | null;
    started_at?: string;
    terminated_for_violation?: string;
    /** The photo of the face check before the test; null when there is none */
    start_photo_url?: string | null;
    /** A passed test: its certificate is at /certificate/<id> */
    has_certificate?: boolean;
  };
  questions?: SessionQuestion[];
}

// `answerParts`: the open answer, or one entry per chosen option; empty when there is no answer
type AnswerRow = SessionQuestion & { order: number; answerParts: string[] };

interface ViolationData {
  id: number;
  timestamp: string;
  violation_type: string;
  face_count: number;
  snapshot_url: string;
}

/** A stretch the recording does not have (see the backend's apps/surveys/recording.py) */
interface RecordingGap {
  at: number;
  seconds: number | null;
  kind: 'missing' | 'interrupted' | 'unreadable';
}

interface RecordingData {
  session_id: string;
  // recording: the test runs or has just ended; processing: being made; failed: could not be made
  status?: 'recording' | 'processing' | 'ready' | 'failed';
  recording: {
    playlist_url: string;
    video_file_url: string;
    duration_seconds: number;
    file_size: number;
    processed: boolean;
    gaps?: RecordingGap[];
    has_audio?: boolean;
  } | null;
  chunks: Array<{
    chunk_number: number;
    video_url: string;
    duration_seconds: number;
    start_time: number;
    end_time: number;
  }>;
}

/** 09.12.2026, 16:05:42 — violations can be seconds apart, so the seconds are shown */
const formatMoment = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return `${formatDateTime(iso)}:${String(date.getSeconds()).padStart(2, '0')}`;
};

// The legend's columns on wider screens: one per row of it
const TALLY_COLUMNS: Record<number, string> = { 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4', 5: 'sm:grid-cols-5' };

const VIDEO_CLASS = 'block max-h-[70vh] min-h-[200px] w-full rounded-control bg-charcoal-deep';

/** 75 → "1:15", 3725 → "1:02:05" */
const formatClock = (totalSeconds: number): string => {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
};

const SkeletonRows: FC = () => {
  const { t } = useI18n();
  return (
    <div className="space-y-3 p-5" role="status" aria-label={t('loading')}>
      {[0, 1, 2].map((row) => <div key={row} className="skeleton h-10" />)}
    </div>
  );
};

/** A block inside a panel could not be loaded */
const PanelError: FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => {
  const { t } = useI18n();
  return (
    <div className="px-5 py-6" role="alert">
      <p className="text-sm text-ink-2">{message}</p>
      <button type="button" onClick={onRetry} className="btn btn-outline btn-sm mt-3">{t('retry')}</button>
    </div>
  );
};

// `key` is an interface string, `details` is the technical code from hls.js
type PlayerError = { key: string; details?: string };

const HlsVideoPlayer: FC<{ playlistUrl: string; className?: string; }> = ({
  playlistUrl,
  className
}) => {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<PlayerError | null>(null);
  const [hlsReady, setHlsReady] = useState(false);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Cleanup previous instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setError(null);
    setIsLoading(true);
    setHlsReady(false);

    // Check if browser has native HLS support
    // Only Safari truly supports native HLS - Chrome returns 'maybe' but can't actually play it
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const hasNativeHls = isSafari && videoElement.canPlayType('application/vnd.apple.mpegurl') !== '';

    console.log('Browser info:', {
      isSafari,
      hasNativeHls,
      hlsJsSupported: Hls.isSupported(),
      userAgent: navigator.userAgent
    });

    if (hasNativeHls) {
      // Safari native HLS support
      console.log('Using native HLS support (Safari)');
      videoElement.src = playlistUrl;
      setIsLoading(false);
      setHlsReady(true);
    } else if (Hls.isSupported()) {
      console.log('Using HLS.js');
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        debug: false,
        xhrSetup: (xhr) => {
          xhr.withCredentials = false;
        },
      });
      hlsRef.current = hls;

      hls.on(Hls.Events.MEDIA_ATTACHED, () => {
        console.log('HLS media attached, loading source...');
        hls.loadSource(playlistUrl);
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        console.error('HLS error:', data.type, data.details, data);
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.error('Fatal network error');
              setError({ key: 'results.video.networkError', details: data.details });
              setIsLoading(false);
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.error('Fatal media error, trying to recover...');
              hls.recoverMediaError();
              break;
            default:
              setError({ key: 'results.video.playbackError', details: data.details });
              setIsLoading(false);
              break;
          }
        }
      });

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log('HLS manifest parsed successfully');
        setIsLoading(false);
        setHlsReady(true);
      });

      // Attach media first, then load source (via MEDIA_ATTACHED event)
      hls.attachMedia(videoElement);
    } else {
      console.error('HLS not supported in this browser');
      setError({ key: 'results.video.notSupported' });
      setIsLoading(false);
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [playlistUrl]);

  if (error) {
    return (
      <Notice tone="bad">
        <p>{t(error.key)}{error.details ? ` (${error.details})` : ''}</p>
        <p className="mt-1 break-all tabular-nums text-xs text-ink-2">URL: {playlistUrl}</p>
      </Notice>
    );
  }

  return (
    <div className="relative">
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-control bg-sunken text-sm font-medium text-ink-2" role="status">
          <Spinner />
          {t('results.video.loading')}
        </div>
      )}
      <video
        ref={videoRef}
        controls
        playsInline
        className={className}
        onCanPlay={() => {
          console.log('Video can play');
          setIsLoading(false);
        }}
        onError={(e) => {
          // Only show error if HLS.js hasn't taken control
          if (!hlsReady && !hlsRef.current) {
            console.error('Video element error:', e.nativeEvent);
            setError({ key: 'results.video.loadFailed' });
          }
        }}
      />
    </div>
  );
};

const SessionDetailsPage: FC = () => {
  const { t, lang } = useI18n();
  const { id } = useParams<{ id: string; }>();
  const userQuery = useUsersMeRetrieve();
  const [answerFilter, setAnswerFilter] = useState<AnswerFilter>('all');

  // Everything on this page comes from the moderator API, so nothing is asked of it until the
  // viewer is known to be a moderator: an employee gets UserSessionDetailsPage instead, and
  // asking first only produced failed (403) requests before their own page appeared
  const isModerator = !!userQuery.data?.is_moderator;

  const sessionQuery = useModeratorUserSessionDetails(id, { enabled: isModerator });
  const sessionStatus = (sessionQuery.data as SessionDetails | undefined)?.session?.status;
  const sessionRunning = sessionStatus === 'started' || sessionStatus === 'in_progress';

  // Fetch violations data
  const violationsQuery = useModeratorUsersSessionViolationsRetrieve(id || '', {
    query: {
      enabled: !!id && isModerator,
    }
  });

  // Fetch recording data
  const recordingQuery = useQuery({
    queryKey: ['session-recording', id],
    queryFn: async () => {
      if (!id) return null;
      return customInstance<RecordingData>({
        method: 'GET',
        url: `/api/moderator/users/session/${id}/recording/`,
      });
    },
    enabled: !!id && isModerator,
    // 404 means the test has no recording (yet): asking again at once changes nothing
    retry: (count, error) => (error as { response?: { status?: number } })?.response?.status !== 404 && count < 3,
    // Ask again while the recording is still coming in or being made
    refetchInterval: (query) => {
      const state = query.state.data?.status;
      if (state === 'processing') return 5000;
      if (state === 'recording') return 30000;
      // A test that has just started has no pieces yet, and the server answers "no recording":
      // that was never asked again, so the recording did not appear (REVIEW.md L23)
      const failure = query.state.error as { response?: { status?: number; data?: { code?: string } } } | null;
      return sessionRunning && failure?.response?.status === 404 && failure.response.data?.code === 'no_recording'
        ? 30000 : false;
    },
  });
  const recordingVideoRef = useRef<HTMLVideoElement>(null);
  const recordingGaps = recordingQuery.data?.recording?.gaps ?? [];
  const formatGapLength = (seconds: number | null): string => {
    if (seconds === null) return t('session.gapUnknown');
    const whole = Math.max(1, Math.round(seconds));
    return whole < 60
      ? t('session.gapSeconds', { n: whole })
      : t('session.gapMinutes', { m: Math.floor(whole / 60), s: whole % 60 });
  };
  const seekRecording = (at: number) => {
    const video = recordingVideoRef.current;
    if (!video) return;
    video.currentTime = at;
    video.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  useEffect(() => {
    if (userQuery.error && handleAuthError(userQuery.error)) {
      return; // Already redirected to login
    }
    if (sessionQuery.error && handleAuthError(sessionQuery.error)) {
      return; // Already redirected to login
    }
  }, [userQuery.error, sessionQuery.error]);

  // If user is not a moderator (based on users/me), redirect to user session details page
  if (userQuery.data && !userQuery.data.is_moderator) {
    return <UserSessionDetailsPage />;
  }

  // Moderators open a session from the employees list, so that is where "back" leads
  const backLink = { to: '/admin/employees', label: t('nav.employees') };

  // Loading state: first who is looking, then the session itself
  if (userQuery.isLoading || sessionQuery.isLoading) {
    return (
      <Page title={t('session.testResults')} back={backLink}>
        <LoadingBlock />
      </Page>
    );
  }

  // Error state
  if (userQuery.error || sessionQuery.error) {
    return (
      <Page title={t('session.testResults')} back={backLink}>
        <ErrorBlock
          onRetry={() => {
            if (userQuery.error) userQuery.refetch();
            else sessionQuery.refetch();
          }}
        />
      </Page>
    );
  }

  const sessionData = sessionQuery.data as SessionDetails | undefined;
  const session = sessionData?.session;
  const questions = sessionData?.questions || [];

  // Calculate statistics: a question without an answer is counted apart from a wrong answer
  const counts = countOutcomes(questions);
  const totalQuestions = counts.total;
  const notCorrect = counts.partial + counts.incorrect + counts.unanswered;
  // The result is the server's, stored when the test ended: shown as it is
  const sessionScore = session?.score ?? 0;
  const verdict = verdictOf(session);
  const isCompleted = verdict != null;
  const points = pointsOf(session);
  const endNote = endNoteKey(session);
  const passMark = session?.survey?.passing_score;

  const getLocalizedText = (entity?: LocalizedText | null): string => {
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
  };

  /** The whole open answer, or every chosen option in the order the question lists them */
  const getAnswerParts = (answer: SessionAnswer | null, question: SessionQuestion): string[] => {
    if (!answer) return [];

    if (answer.text_answer && answer.text_answer.trim() !== '') {
      return [answer.text_answer.trim()];
    }

    const options = question.question.choices ?? [];
    const position = (choice: Choice) => {
      const index = options.findIndex((c) => c.id === choice.id);
      return index === -1 ? options.length : index;
    };
    return [...(answer.selected_choices ?? [])]
      .sort((a, b) => position(a) - position(b))
      .map((choice) => {
        const localized = getLocalizedText(choice);
        if (localized.trim() !== '') return localized;
        // An option without text in any language: its letter instead (A, B, C…)
        const index = options.findIndex((c) => c.id === choice.id);
        return index === -1 ? '?' : String.fromCharCode(65 + index);
      });
  };

  const getViolationTypeLabel = (type: string) => {
    const normalized = type.toLowerCase();
    const translationKey = `session.violationType.${normalized}`;
    return t(translationKey);
  };

  const renderAnswer = (row: AnswerRow) => {
    const parts = row.answerParts;
    if (parts.length === 0) return <span className="text-ink-3">{t('results.noAnswer')}</span>;
    if (parts.length === 1) return <span className="whitespace-pre-line break-words">{parts[0]}</span>;
    return (
      <ul className="list-disc space-y-0.5 pl-4">
        {parts.map((part, index) => <li key={index} className="break-words">{part}</li>)}
      </ul>
    );
  };

  // Define table columns
  const columns: Column<AnswerRow>[] = [
    {
      key: 'order',
      title: '№',
      // `!` because the cell rules of .data-table are more specific than a plain utility
      className: 'w-px whitespace-nowrap !pr-0 !align-top tabular-nums text-ink-3 md:!align-middle',
      headerClassName: '!pr-0',
      sortable: true
    },
    {
      key: 'question',
      title: t('results.colQuestion'),
      render: (_, row) => {
        const q = row?.question;
        const text = q ? getLocalizedText(q) : t('results.questionN', { number: row.order });
        return (
          <>
            <div className="max-w-[70ch]">{text}</div>
            {/* On phones the answer and its mark move under the question */}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 md:hidden">
              <OutcomeBadge question={row} maxPoints={row.question?.points} />
              <div className="min-w-0 text-[13px] text-ink-2">{renderAnswer(row)}</div>
            </div>
          </>
        );
      }
    },
    {
      key: 'answerParts',
      title: t('results.colAnswer'),
      className: 'hidden md:table-cell',
      headerClassName: 'hidden md:table-cell',
      // Long open answers wrap instead of widening the table
      render: (_, row) => <div className="max-w-[50ch]">{renderAnswer(row)}</div>
    },
    {
      key: 'answerStatus',
      title: t('results.colResult'),
      className: 'hidden w-px whitespace-nowrap md:table-cell',
      headerClassName: 'hidden md:table-cell',
      render: (_, row) => <OutcomeBadge question={row} maxPoints={row.question?.points} />
    },
  ];

  // Prepare data for the table
  const tableData: AnswerRow[] = questions.map((question, index) => ({
    ...question,
    order: index + 1,
    answerParts: getAnswerParts(question.answer, question)
  }));
  // "Not right in full": wrong and partly right answers, and the questions left without one
  const visibleRows = answerFilter === 'wrong'
    ? tableData.filter((row) => answerOutcome(row) !== 'correct')
    : tableData;

  const filters: { value: AnswerFilter; label: string; count: number }[] = [
    { value: 'all', label: t('results.filterAll'), count: totalQuestions },
    { value: 'wrong', label: t('results.filterWrong'), count: notCorrect },
  ];

  // The legend under the share bar; "partly right" and "no answer" only appear when there is such a question
  const tally: [label: string, value: number, marker: string][] = [
    ...outcomeTally(counts, t),
    [t('session.totalQuestions'), totalQuestions, ''],
  ];

  // Masthead: who took the test above the title, when and which attempt below it
  const employee = [session?.user?.name, session?.user?.position, session?.user?.branch];
  const startedAt = session?.started_at ? formatDateTime(session.started_at) : '';
  const attempt = session?.attempt_number ? t('results.attemptN', { number: session.attempt_number }) : '';
  const when = [startedAt, attempt];

  const violations = violationsQuery.data as ViolationData[] | undefined;
  const recordingData = recordingQuery.data;
  // The server answers 404 when the test was not recorded; that is known after the first try, before the retries end
  const recordingFailure = (recordingQuery.error ?? recordingQuery.failureReason) as
    { response?: { status?: number; data?: { code?: string } } } | null;
  const hasNoRecording = recordingFailure?.response?.status === 404;
  // recording_off: the survey does not record the camera
  const isRecordingOff = hasNoRecording && recordingFailure?.response?.data?.code === 'recording_off';

  return (
    <Page
      back={backLink}
      eyebrow={<Meta parts={employee} />}
      title={session?.survey?.title || t('session.testResults')}
      subtitle={<Meta parts={when} />}
      actions={session?.has_certificate && id ? (
        <Link to={certificatePagePath(id)} className="btn btn-outline">
          <DocumentCheckIcon className="h-4 w-4" aria-hidden="true" />
          {t('certificate.open')}
        </Link>
      ) : undefined}
    >
      <div className="space-y-6">
        {endNote === 'result.endedByTime' && <Notice tone="warn">{t(endNote)}</Notice>}
        {/* The session was ended automatically: a violation limit of the survey was reached */}
        {session?.terminated_for_violation && (
          <Notice tone="bad">
            {/* With a result (since the points rework): it was scored, and failed */}
            {t(endNote === 'result.endedForViolations' ? endNote : 'faceMonitoring.testTerminatedMessage')}{' '}
            ({getViolationTypeLabel(session.terminated_for_violation)})
          </Notice>
        )}

        {/* Verdict and score */}
        <section className="panel" aria-labelledby="summary-title">
          <div className="panel-head">
            <h2 id="summary-title" className="panel-title">{t('session.testResults')}</h2>
          </div>
          <div className="flex flex-col divide-y divide-line md:flex-row md:divide-x md:divide-y-0">
            <div className="p-5 md:w-[280px] md:shrink-0">
              <div className="small-label">{t('session.scorePoints')}</div>
              <div className="mt-3 flex items-baseline gap-2 tabular-nums">
                <span className={`text-[56px] font-semibold leading-none tracking-[-0.03em] ${verdict ? VERDICT_TEXT[verdict] : 'text-ink-3'}`}>
                  {isCompleted ? sessionScore : '—'}
                </span>
                {isCompleted && <span className="text-ink-3">/ {session?.total_points ?? 100}</span>}
              </div>
              {isCompleted && points && (
                <p className="mt-1 text-sm tabular-nums text-ink-2">{t('result.points', points)}</p>
              )}
              <div className="mt-3">
                {verdict
                  ? <span className={VERDICT_TAG[verdict]}>{t(`verdict.${verdict}`)}</span>
                  : session?.status ? <StatusBadge status={session.status} /> : null}
              </div>
            </div>

            {totalQuestions > 0 && (
              <div className="min-w-0 flex-1 p-5">
                {isCompleted && <ScoreMeter score={sessionScore} passMark={passMark} className="mb-6" />}
                <dl className={`grid gap-x-8 gap-y-1.5 text-sm ${TALLY_COLUMNS[tally.length] ?? 'sm:grid-cols-3'}`}>
                  {tally.map(([label, value, marker]) => (
                    <div key={label} className="flex items-center justify-between gap-3 sm:block">
                      <dt className="flex items-center gap-2 text-ink-2">
                        <span className={`h-2 w-2 shrink-0 rounded-full ${marker || 'border border-line-strong'}`} aria-hidden="true" />
                        {label}
                      </dt>
                      <dd className="tabular-nums font-medium sm:mt-1.5 sm:text-2xl">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </section>

        {/* Answers */}
        <section className="panel overflow-hidden" aria-labelledby="answers-title">
          <div className="panel-head">
            <h2 id="answers-title" className="panel-title">{t('results.answers')}</h2>
            {totalQuestions > 0 && (
              <div role="group" aria-label={t('results.filterLabel')} className="inline-flex rounded-control border border-line-strong p-0.5">
                {filters.map((filter) => {
                  const active = filter.value === answerFilter;
                  return (
                    <button
                      key={filter.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAnswerFilter(filter.value)}
                      className={`h-7 rounded-[6px] px-2.5 text-[13px] font-semibold transition-colors ${active
                        ? 'bg-ink text-surface'
                        : 'text-ink-2 hover:bg-sunken hover:text-ink'}`}
                    >
                      {filter.label}
                      <span className="ml-1.5 tabular-nums font-medium opacity-70">{filter.count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {/* The key starts the table again from page 1 when the filter changes */}
          <DataTable
            key={answerFilter}
            className="rounded-none border-0"
            data={visibleRows}
            columns={columns}
            itemsPerPage={10}
            showPagination={true}
            emptyMessage={totalQuestions > 0 ? t('results.noWrong') : t('session.noQuestions')}
          />
        </section>

        {/* Proctoring: what the camera noticed and the recording itself */}
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <section className="panel min-w-0 overflow-hidden" aria-labelledby="violations-title">
            <div className="panel-head">
              <h2 id="violations-title" className="panel-title">{t('session.violationCases')}</h2>
              {violations && violations.length > 0 && <span className="small-label tabular-nums">{violations.length}</span>}
            </div>

            {/* Who started the test: the face check's photo, kept by the server as a JPEG */}
            {session?.start_photo_url && (
              <figure className="flex items-center gap-4 border-b border-line px-5 py-3.5">
                <a href={session.start_photo_url} target="_blank" rel="noreferrer" className="shrink-0">
                  <img
                    src={session.start_photo_url}
                    alt={t('mod.startPhotoAlt', { name: session?.user?.name ?? '' })}
                    loading="lazy"
                    className="h-24 w-32 rounded-[6px] border border-line bg-sunken object-cover"
                  />
                </a>
                <figcaption className="min-w-0 text-[13px] text-ink-2">
                  <span className="block text-sm font-medium text-ink">{t('mod.startPhoto')}</span>
                  {t('mod.startPhotoHint')}
                </figcaption>
              </figure>
            )}
            {violations && violations.length > 0 ? (
              <ul className="divide-y divide-line">
                {violations.map((violation) => (
                  <li key={violation.id} className="flex items-start gap-4 px-5 py-3.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span className="tag tag-bad">{getViolationTypeLabel(violation.violation_type)}</span>
                        <time dateTime={violation.timestamp} className="tabular-nums text-[13px] text-ink-2">
                          {formatMoment(violation.timestamp)}
                        </time>
                      </div>
                      <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-2">
                        <div className="flex gap-1.5">
                          <dt>{t('session.faceCount')}:</dt>
                          <dd className="tabular-nums font-medium text-ink">{violation.face_count}</dd>
                        </div>
                        <div className="flex gap-1.5">
                          <dt>{t('session.violationId')}:</dt>
                          <dd className="tabular-nums font-medium text-ink">#{violation.id}</dd>
                        </div>
                      </dl>
                    </div>
                    {/* Snapshot */}
                    {violation.snapshot_url && (
                      <img
                        src={violation.snapshot_url}
                        alt={t('results.snapshotAlt', { id: violation.id })}
                        loading="lazy"
                        className="h-20 w-28 shrink-0 rounded-[6px] border border-line bg-sunken object-cover"
                      />
                    )}
                  </li>
                ))}
              </ul>
            ) : violations ? (
              <EmptyBlock title={t('session.noViolations')} description={t('session.noViolationsDesc')} />
            ) : violationsQuery.isError ? (
              <PanelError message={t('results.violationsError')} onRetry={() => { violationsQuery.refetch(); }} />
            ) : (
              <SkeletonRows />
            )}
          </section>

          {/* Recording Section */}
          <section className="panel min-w-0 overflow-hidden" aria-labelledby="recording-title">
            <div className="panel-head">
              <h2 id="recording-title" className="panel-title">{t('session.recordingTitle')}</h2>
            </div>

            {recordingData ? (
              <div className="panel-body">
                {recordingData.status === 'recording' ? (
                  <Notice>{t('session.recordingInProgress')}</Notice>
                ) : recordingData.status === 'failed' ? (
                  <Notice tone="warn">{t('session.recordingFailed')}</Notice>
                ) : recordingData.recording && recordingData.recording.processed ? (
                  <div className="space-y-4">
                    <dl className="flex flex-wrap gap-x-8 gap-y-2">
                      <div>
                        <dt className="small-label">{t('session.duration')}</dt>
                        <dd className="mt-1 tabular-nums font-medium">
                          {Math.floor(recordingData.recording.duration_seconds / 60)}:{(recordingData.recording.duration_seconds % 60).toString().padStart(2, '0')}
                        </dd>
                      </div>
                      <div>
                        <dt className="small-label">{t('session.fileSize')}</dt>
                        <dd className="mt-1 tabular-nums font-medium">
                          {(recordingData.recording.file_size / (1024 * 1024)).toFixed(2)} {t('results.megabytes')}
                        </dd>
                      </div>
                    </dl>

                    {recordingData.recording.video_file_url ? (
                      <video
                        ref={recordingVideoRef}
                        controls
                        preload="metadata"
                        className={VIDEO_CLASS}
                        src={recordingData.recording.video_file_url}
                      >
                        {t('results.video.tagUnsupported')}
                      </video>
                    ) : recordingData.recording.playlist_url ? (
                      <HlsVideoPlayer
                        playlistUrl={recordingData.recording.playlist_url}
                        className={VIDEO_CLASS}
                      />
                    ) : (
                      <Notice tone="warn">{t('session.recordingUnavailable')}</Notice>
                    )}
                    {recordingData.recording.video_file_url && recordingData.recording.has_audio === false && (
                      <p className="text-[13px] text-ink-2">{t('session.recordingNoSound')}</p>
                    )}

                    {recordingGaps.length > 0 && (
                      <div className="rounded-control border border-line bg-sunken p-4 text-sm">
                        <p className="font-semibold">{t('session.recordingGapsTitle')}</p>
                        <ul className="mt-2 space-y-1.5">
                          {recordingGaps.map((gap, index) => (
                            <li key={index}>
                              {recordingData.recording?.video_file_url ? (
                                <button
                                  type="button"
                                  className="link tabular-nums"
                                  onClick={() => seekRecording(gap.at)}
                                  aria-label={t('session.recordingSeek', { time: formatClock(gap.at) })}
                                >
                                  {formatClock(gap.at)}
                                </button>
                              ) : (
                                <span className="tabular-nums font-medium">{formatClock(gap.at)}</span>
                              )}
                              {' — '}
                              <span className="text-ink-2">
                                {t(`session.recordingGap.${gap.kind}`, { length: formatGapLength(gap.seconds) })}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <Notice>{t('session.recordingProcessing')}</Notice>
                )}
              </div>
            ) : hasNoRecording ? (
              <EmptyBlock title={t(isRecordingOff ? 'session.recordingOff' : 'results.noRecording')} />
            ) : recordingQuery.isError ? (
              <PanelError message={t('results.recordingError')} onRetry={() => { recordingQuery.refetch(); }} />
            ) : (
              <SkeletonRows />
            )}
          </section>
        </div>
      </div>
    </Page>
  );
};

export default SessionDetailsPage;
