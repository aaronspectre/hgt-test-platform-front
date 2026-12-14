import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckIcon, ClockIcon, FlagIcon, PlayIcon, QueueListIcon } from '@heroicons/react/20/solid';
import { VideoCameraIcon } from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../i18n';
import { useSurveysList, useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { useStartSurvey, verifyInitialFace } from '../api/surveys';
import { handleAuthError } from '../api/auth';
import { EmptyBlock, ErrorBlock, LoadingBlock, Notice, Page, Rise, Spinner, Stagger, StaggerItem } from '../components/ui';
import { photoFor } from '../photos';
import { useAuthStore } from '../stores/authStore';
import { FaceVerificationModal } from '../components/FaceVerificationModal';
import { ViolationRules } from '../components/ViolationRules';
import { activeViolationRules, type ViolationRule } from '../utils/violations';
import { accessMinutesLeft, formatTimeLeft } from '../utils/candidateAccess';
import { useNow } from '../hooks/useNow';
import { formatDateTime } from '../utils/format';

type Survey = {
  id?: number;
  title?: string;
  description?: string;
  time_limit_minutes?: number;
  questions_count?: number;
  passing_score?: number;
  max_attempts?: number;
  total_questions?: number;
  user_attempts?: number;
  /** A session of this survey is still running: starting continues it */
  has_active_session?: boolean;
  /** False once the attempts are used up (until attempts_back_at) */
  can_start?: boolean;
  attempts_left?: number;
  /** When used-up attempts all come back: 24 hours after the last test, unless a
   *  moderator gives them back sooner; null while some are left, and for a candidate,
   *  whose one test does not come back */
  attempts_back_at?: string | null;
  /** False while the test is not ready for everybody it is for (its bank lacks questions):
   *  start is refused with code not_ready. Set by the server; the test stays in the list */
  is_ready?: boolean;
  /** The same for this person only, such as somebody from natural gas and a test of LPG
   *  questions: code not_enough_questions. A running test continues either way */
  enough_questions?: boolean;
  violation_rules?: ViolationRule[];
  video_recording_enabled?: boolean;
};

type Translate = (key: string, params?: Record<string, string | number>) => string;

/** The attempts are used up and have not come back yet (by the page's clock) */
const attemptsLocked = (survey: Survey | undefined, now: number): boolean => {
  if (survey?.can_start !== false) return false;
  const backAt = survey.attempts_back_at ? new Date(survey.attempts_back_at).getTime() : null;
  return backAt === null || backAt > now;
};

/** Nobody can start it yet; a test already running continues */
const underConstruction = (survey: Survey | undefined): boolean => (
  survey?.is_ready === false && !survey.has_active_session
);

/** "All attempts are used. They come back on 12.12.2026, 14:30, or ..."; a candidate's one
 *  test does not come back: it is running now, or it is done and the access is closed */
const attemptsNote = (backAt: string | null | undefined, testRunning: boolean, t: Translate): string => (
  backAt ? t('surveySelection.attemptsBackAt', { time: formatDateTime(backAt) })
    : t(testRunning ? 'access.otherRunning' : 'access.closed')
);

/** Time, questions and pass mark of a test, for its card and the start panel */
const surveyFacts = (survey: Survey, t: (key: string, params?: Record<string, string | number>) => string) => [
  survey.time_limit_minutes ? { icon: ClockIcon, label: t('surveySelection.timeLimit'), value: `${survey.time_limit_minutes} ${t('common.minutes')}`, short: String(survey.time_limit_minutes), caption: `${t('surveySelection.timeLimit')}, ${t('common.minutes')}` } : null,
  survey.questions_count ? { icon: QueueListIcon, label: t('surveySelection.questions'), value: String(survey.questions_count), short: String(survey.questions_count), caption: t('surveySelection.questions') } : null,
  survey.passing_score ? { icon: FlagIcon, label: t('surveySelection.passingScore'), value: `${survey.passing_score}%`, short: `${survey.passing_score}%`, caption: t('surveySelection.passingScore') } : null,
].filter((fact): fact is NonNullable<typeof fact> => fact !== null);

type SurveyCardProps = {
  survey: Survey;
  t: Translate;
  /** Null for a test being prepared: shown, but nothing to choose */
  choice: { selected: boolean; onSelect: () => void } | null;
  note?: string | null;
};

/** One test of the list: its photo, name, facts and, when it can be chosen, the ring */
const SurveyCard: FC<SurveyCardProps> = ({ survey, t, choice, note }) => {
  const photo = photoFor(survey.id!);
  const facts = surveyFacts(survey, t);
  const isSelected = !!choice?.selected;
  const Shell = choice ? 'label' : 'div';
  return (
    <Shell
      className={`group relative flex overflow-hidden rounded-panel border bg-surface shadow-panel transition-[border-color,box-shadow,transform] duration-300 ${choice
        ? `cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${isSelected
          ? 'border-flame shadow-lift ring-1 ring-flame'
          : 'border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift'}`
        : 'border-dashed border-line opacity-75'}`}
    >
      {choice && (
        <input
          type="radio"
          name="survey"
          className="sr-only"
          checked={isSelected}
          onChange={choice.onSelect}
        />
      )}
      {/* A photo of the training ground that stays with this test */}
      <span className="relative hidden w-[132px] shrink-0 overflow-hidden sm:block" aria-hidden="true">
        <img src={photo.src} alt="" loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out ${choice ? 'group-hover:scale-110' : 'grayscale'}`}
          style={{ objectPosition: photo.position }} />
        <span className={`absolute inset-0 transition-colors duration-300 ${isSelected ? 'bg-flame/20' : 'bg-transparent'}`} />
      </span>

      <span className={`min-w-0 flex-1 p-5 ${choice ? 'pr-14' : ''}`}>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="text-[17px] font-semibold leading-snug">{survey.title || `#${survey.id}`}</span>
          {survey.has_active_session && <span className="tag tag-info">{t('test.continue')}</span>}
          {!choice && <span className="tag tag-warn">{t('surveySelection.underConstruction')}</span>}
        </span>
        {survey.description && (
          <span className="mt-1.5 block text-sm leading-relaxed text-ink-2">{survey.description}</span>
        )}
        {facts.length > 0 && (
          <span className="mt-4 flex flex-wrap gap-2">
            {facts.map(({ icon: Icon, label, value }) => (
              <span key={label} title={label}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-sunken/70 py-1 pl-2.5 pr-3 text-[13px] text-ink-2">
                <Icon className="h-4 w-4 text-ink-3" aria-hidden="true" />
                {label}
                <b className="font-semibold tabular-nums text-ink">{value}</b>
              </span>
            ))}
          </span>
        )}
        {note && <span className="mt-3 block text-[13px] font-medium text-bad">{note}</span>}
      </span>

      {/* The mark: an empty ring, filled with a tick when chosen */}
      {choice && (
        <span aria-hidden="true"
          className={`absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full border-2 transition-colors duration-200 ${isSelected ? 'border-flame bg-flame text-flame-ink' : 'border-line-strong bg-surface'}`}>
          <AnimatePresence initial={false}>
            {isSelected && (
              <motion.span key="tick" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 600, damping: 22 }}>
                <CheckIcon className="h-4 w-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      )}
    </Shell>
  );
};

/** The list as the API sends it: flat, or (in older answers) wrapped in another array */
const surveysOf = (data: unknown): Survey[] => {
  if (!Array.isArray(data)) return [];
  if (data.length > 0 && Array.isArray(data[0])) return (data as Survey[][])[0] || [];
  return data as Survey[];
};

const SurveySelectionPage: FC = () => {
  const {t, lang} = useI18n();
  const navigate = useNavigate();
  const {user} = useAuthStore();
  const [selectedSurvey, setSelectedSurvey] = useState<number | null>(null);
  const startSurvey = useStartSurvey();
  // The profile as the server has it now (a moderator may have changed the access end)
  const { data: me } = useUsersMeRetrieve();
  const now = useNow();

  // Face verification state
  const [isFaceVerificationOpen, setIsFaceVerificationOpen] = useState(false);
  const [faceVerificationError, setFaceVerificationError] = useState<string | null>(null);
  const [pendingSessionId, setPendingSessionId] = useState<string | null>(null);

  // Fetch surveys list
  const surveysQuery = useSurveysList({lang}, {
    query: {
      enabled: true,
      retry: 1,
      retryDelay: 1000,
    },
  });

  const surveys = surveysOf(surveysQuery.data);
  // Tests being prepared go below the others, on their own and not to be chosen
  const offered = surveys.filter((survey) => survey.id && !underConstruction(survey));
  const preparing = surveys.filter((survey) => survey.id && underConstruction(survey));

  // With a single test on offer there is nothing to choose: select it straight away
  const onlySurveyId = offered.length === 1 ? offered[0].id : undefined;
  useEffect(() => {
    if (onlySurveyId) setSelectedSurvey((current) => current ?? onlySurveyId);
  }, [onlySurveyId]);

  // Handle authentication errors
  if (surveysQuery.error && handleAuthError(surveysQuery.error)) {
    return null; // Already redirected to login
  }

  const handleSurveySelection = (surveyId: number) => {
    setSelectedSurvey(surveyId);
  };

  const handleStartTest = async () => {
    if (!selectedSurvey) {
      setFaceVerificationError(t('surveySelection.noSurveySelected') || 'Please select a survey');
      return;
    }

    try {
      // Get the selected survey's question count
      const selectedSurveyData = surveys.find(s => s.id === selectedSurvey);
      const questionCount = selectedSurveyData?.questions_count;
      // Start the selected survey
      const res = await startSurvey.mutateAsync({id: selectedSurvey, count: questionCount});
      const sessionId = res.id;
      if (!sessionId) {
        throw new Error('Failed to get session ID');
      }
      setPendingSessionId(sessionId);
      localStorage.setItem('currentSurveySession', JSON.stringify(res));
      sessionStorage.removeItem('faceReferenceDescriptor');

      // Open face verification modal with sessionId
      setIsFaceVerificationOpen(true);
      setFaceVerificationError(null);
    } catch (error) {
      // Check if it's an authentication error and handle it
      if (handleAuthError(error)) {
        return;
      }
      console.log('Failed to start survey:', error);
      const data = (error as { response?: { data?: { code?: string; attempts_back_at?: string } } })?.response?.data;
      const code = data?.code;
      if (code === 'max_attempts') {
        setFaceVerificationError(attemptsNote(data?.attempts_back_at, false, t));
        surveysQuery.refetch();
        return;
      }
      if (code === 'one_test') {
        setFaceVerificationError(t('access.otherRunning'));
        surveysQuery.refetch();
        return;
      }
      if (code === 'not_ready') {
        setFaceVerificationError(t('surveySelection.underConstruction'));
        surveysQuery.refetch();
        return;
      }
      if (code === 'not_enough_questions') {
        setFaceVerificationError(t('surveySelection.notEnoughQuestions'));
        surveysQuery.refetch();
        return;
      }
      setFaceVerificationError(t('surveySelection.startError') || 'Failed to start survey. Please try again.');
    }
  };

  const handleFaceVerificationSuccess = async (faceImageBlob: Blob, faceDescriptor: number[] | null) => {
    setIsFaceVerificationOpen(false);

    try {
      if (faceDescriptor && faceDescriptor.length > 0) {
        sessionStorage.setItem('faceReferenceDescriptor', JSON.stringify(faceDescriptor));
      } else {
        sessionStorage.removeItem('faceReferenceDescriptor');
      }
    } catch (error) {
      console.log('Failed to cache face reference descriptor', error);
    }

    // Send the photo and the face's measurements to /api/proctor/verify-initial/. The server
    // keeps the first of both: a test continued here is compared with the face it started
    // with, not with the one just checked (owner, 2026-12-11: "keeping starting face id reference")
    if (pendingSessionId && faceImageBlob) {
      try {
        const verified = await verifyInitialFace(pendingSessionId, faceImageBlob, faceDescriptor);
        const startFace = verified?.face_descriptor;
        if (Array.isArray(startFace) && startFace.length > 0) {
          sessionStorage.setItem('faceReferenceDescriptor', JSON.stringify(startFace));
        }

        // Mark face verification as completed
        sessionStorage.setItem(`faceVerificationCompleted_${pendingSessionId}`, 'true');

        // Navigate to test page after successful API call
        navigate(`/test?sessionId=${pendingSessionId}`);
      } catch (error) {
        console.log('Failed to send face verification:', error);
        setFaceVerificationError(t('surveySelection.faceVerifyError'));
      }
    } else if (pendingSessionId) {
      // Check if face verification was completed before navigating
      const isFaceVerificationCompleted = sessionStorage.getItem(`faceVerificationCompleted_${pendingSessionId}`) === 'true';
      if (isFaceVerificationCompleted) {
        navigate(`/test?sessionId=${pendingSessionId}`);
      } else {
        setFaceVerificationError(t('surveySelection.faceRequired'));
      }
    }
  };

  const handleFaceVerificationError = (error: string) => {
    setFaceVerificationError(error);
    setIsFaceVerificationOpen(false);
  };

  const handleFaceVerificationClose = () => {
    setIsFaceVerificationOpen(false);
    setFaceVerificationError(null);
  };

  const selected = surveys.find((survey) => survey.id === selectedSurvey);
  const activeRules = activeViolationRules(selected?.violation_rules);
  const notReady = underConstruction(selected);
  const attemptsUsed = !notReady && attemptsLocked(selected, now);
  const testRunning = surveys.some((survey) => survey.has_active_session);
  const bankTooSmall = !notReady && !attemptsUsed && selected?.enough_questions === false;
  // A candidate's test ends with their access: say so when that comes before its time limit
  const isCandidate = me?.work_domain === 'candidate';
  const accessLeft = isCandidate ? accessMinutesLeft(me.candidate_expires_at, now) : null;
  const accessEndsFirst = !!selected && !selected.has_active_session && !notReady && !attemptsUsed && accessLeft !== null
    && !!selected.time_limit_minutes && accessLeft < selected.time_limit_minutes;

  return (
    <Page
      hero
      title={t('surveySelection.title')}
      subtitle={t('surveySelection.description')}
      back={{ to: '/', label: t('nav.results') }}
    >
      {faceVerificationError && (
        <Notice tone="bad" className="mb-6" onDismiss={() => setFaceVerificationError(null)}>
          {faceVerificationError}
        </Notice>
      )}

      {surveysQuery.isLoading ? (
        <div className="panel"><LoadingBlock label={t('loading.surveys')} /></div>
      ) : surveysQuery.error ? (
        <div className="panel"><ErrorBlock onRetry={() => surveysQuery.refetch()} /></div>
      ) : surveys.length === 0 ? (
        <div className="panel">
          <EmptyBlock title={t('surveySelection.noSurveys')} />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
            {offered.length > 0 ? (
              <fieldset className="min-w-0">
                <legend className="sr-only">{t('surveySelection.title')}</legend>
                <Stagger className="space-y-4" delay={0.15} step={0.07}>
                  {offered.map((survey) => (
                    <StaggerItem key={survey.id}>
                      <SurveyCard
                        survey={survey}
                        t={t}
                        choice={{ selected: selectedSurvey === survey.id, onSelect: () => handleSurveySelection(survey.id!) }}
                        note={attemptsLocked(survey, now) ? attemptsNote(survey.attempts_back_at, testRunning, t) : null}
                      />
                    </StaggerItem>
                  ))}
                </Stagger>
              </fieldset>
            ) : (
              <div className="panel">
                <EmptyBlock title={t('surveySelection.noneReady')} />
              </div>
            )}

            {preparing.length > 0 && (
              <section className="mt-10" aria-labelledby="preparing-title">
                <h2 id="preparing-title" className="font-display text-[20px] font-semibold leading-snug">
                  {t('surveySelection.preparingTitle')}
                </h2>
                <p className="mt-1 text-sm text-ink-2">{t('surveySelection.preparingNote')}</p>
                <Stagger className="mt-4 space-y-4" delay={0.2} step={0.07}>
                  {preparing.map((survey) => (
                    <StaggerItem key={survey.id}>
                      <SurveyCard survey={survey} t={t} choice={null} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </section>
            )}
          </div>

          {/* What will happen once the test starts, and the button that starts it */}
          <Rise as="aside" delay={0.25} className="panel overflow-hidden lg:sticky lg:top-6">
            <div className="border-b border-line px-5 py-4">
              <h2 id="prestart-title" className="small-label">{t('prestart.title')}</h2>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p key={selected?.id ?? 'none'}
                  className={selected
                    ? 'mt-1.5 font-display text-[22px] font-semibold leading-snug tracking-[-0.01em]'
                    : 'mt-1.5 text-[15px] text-ink-2'}
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}>
                  {selected?.title || t('prestart.chooseTest')}
                </motion.p>
              </AnimatePresence>
            </div>

            {selected && (
              <dl className="grid grid-cols-3 divide-x divide-line border-b border-line">
                {surveyFacts(selected, t).map(({ label, short, caption }) => (
                  <div key={label} className="flex flex-col-reverse justify-end gap-1 px-4 py-3.5">
                    <dt className="text-[12px] leading-tight text-ink-3">{caption}</dt>
                    <dd className="font-display text-[28px] font-semibold leading-none tabular-nums">{short}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="space-y-4 p-5 text-sm">
              <p className="flex gap-3 text-ink-2">
                <VideoCameraIcon className="mt-0.5 h-5 w-5 shrink-0 text-ink-3" aria-hidden="true" />
                <span>{t('prestart.camera')}</span>
              </p>
              {selected && (
                <p className="text-ink-2">
                  {t(selected.video_recording_enabled === false ? 'prestart.recordingOff' : 'prestart.recordingOn')}
                </p>
              )}

              {selected && activeRules.length > 0 && (
                <div>
                  <h3 className="small-label mb-2">{t('prestart.monitoring')}</h3>
                  <ViolationRules rules={activeRules} />
                </div>
              )}

              {/* A candidate has one test, and its end closes their access */}
              {isCandidate && !testRunning && !attemptsUsed && !notReady && (
                <Notice tone="warn">
                  {t('access.oneTest')}{offered.length > 1 && ` ${t('access.oneOfTests')}`}
                </Notice>
              )}

              {accessEndsFirst && (
                <Notice tone="warn">
                  {t('access.endsBeforeTest', {
                    time: formatTimeLeft(accessLeft ?? 0, t),
                    limit: selected?.time_limit_minutes ?? 0,
                  })}
                </Notice>
              )}

              {notReady && <Notice tone="warn">{t('surveySelection.underConstruction')}</Notice>}

              <button
                type="button"
                onClick={handleStartTest}
                disabled={startSurvey.isPending || !selectedSurvey || notReady || attemptsUsed || bankTooSmall}
                className="btn btn-primary btn-xl w-full"
              >
                {startSurvey.isPending ? <Spinner className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" aria-hidden="true" />}
                {selected?.has_active_session ? t('test.continue') : t('surveySelection.startTest')}
              </button>
              {attemptsUsed && <p className="text-[13px] text-bad">{attemptsNote(selected?.attempts_back_at, testRunning, t)}</p>}
              {bankTooSmall && <p className="text-[13px] text-bad">{t('surveySelection.notEnoughQuestions')}</p>}
            </div>
          </Rise>
        </div>
      )}

      {/* Face Verification Modal */}
      <FaceVerificationModal
        isOpen={isFaceVerificationOpen}
        onClose={handleFaceVerificationClose}
        onSuccess={handleFaceVerificationSuccess}
        onError={handleFaceVerificationError}
        sessionId={pendingSessionId || undefined}
        userId={user?.id?.toString()}
      />
    </Page>
  );
};

export default SurveySelectionPage;
