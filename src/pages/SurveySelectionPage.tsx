import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClockIcon, FlagIcon, QueueListIcon } from '@heroicons/react/20/solid';
import { useI18n } from '../i18n';
import { useSurveysList, useUsersMeRetrieve } from '../api/generated/respondentWebAPI';
import { useProctorVerifyInitial, useStartSurvey } from '../api/surveys';
import { handleAuthError } from '../api/auth';
import { EmptyBlock, ErrorBlock, LoadingBlock, Notice, Page, Spinner } from '../components/ui';
import { useAuthStore } from '../stores/authStore';
import { FaceVerificationModal } from '../components/FaceVerificationModal';
import { ViolationRules } from '../components/ViolationRules';
import { activeViolationRules, type ViolationRule } from '../utils/violations';
import { accessMinutesLeft, formatTimeLeft } from '../utils/candidateAccess';
import { useNow } from '../hooks/useNow';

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
  /** False once the attempts are used up and no moderator has granted another */
  can_start?: boolean;
  /** False when the bank holds fewer questions than this person's test needs: start is
   *  refused with code not_enough_questions (a running test still continues) */
  enough_questions?: boolean;
  violation_rules?: ViolationRule[];
  video_recording_enabled?: boolean;
};

const SurveySelectionPage: FC = () => {
  const {t, lang} = useI18n();
  const navigate = useNavigate();
  const {user} = useAuthStore();
  const [selectedSurvey, setSelectedSurvey] = useState<number | null>(null);
  const startSurvey = useStartSurvey();
  const proctorVerifyInitial = useProctorVerifyInitial();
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

  // With a single test on offer there is nothing to choose: select it straight away
  const onlySurveyId = Array.isArray(surveysQuery.data) && surveysQuery.data.length === 1 && !Array.isArray(surveysQuery.data[0])
    ? (surveysQuery.data[0] as Survey).id
    : undefined;
  useEffect(() => {
    if (onlySurveyId) setSelectedSurvey((current) => current ?? onlySurveyId);
  }, [onlySurveyId]);

  // Handle authentication errors
  if (surveysQuery.error && handleAuthError(surveysQuery.error)) {
    return null; // Already redirected to login
  }

  // Safely extract surveys from API response
  // API may return array of arrays or just an array
  const surveysData = surveysQuery.data;
  let surveys: Survey[] = [];

  if (Array.isArray(surveysData)) {
    // Check if it's array of arrays (nested)
    if (surveysData.length > 0 && Array.isArray(surveysData[0])) {
      surveys = (surveysData as Survey[][])[0] || [];
    } else {
      // It's a flat array
      surveys = surveysData as Survey[];
    }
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
      const code = (error as { response?: { data?: { code?: string } } })?.response?.data?.code;
      if (code === 'max_attempts') {
        setFaceVerificationError(t('surveySelection.attemptsUsed'));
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

    // Send sessionId and face_image to /api/proctor/verify-initial/ after successful verification
    if (pendingSessionId && faceImageBlob) {
      try {
        const verifyResponse = await proctorVerifyInitial.mutateAsync({
          data: {
            session_id: pendingSessionId,
            face_image: faceImageBlob,
          },
        });

        // Handle response with status and session_id
        if (verifyResponse) {
          const responseData = verifyResponse as { status?: string; session_id?: string; };
          console.log('Face verification sent successfully:', {
            status: responseData.status,
            session_id: responseData.session_id,
          });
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
  const attemptsUsed = selected?.can_start === false;
  const bankTooSmall = !attemptsUsed && selected?.enough_questions === false;
  // A candidate's test ends with their access: say so when that comes before its time limit
  const accessLeft = me?.work_domain === 'candidate' ? accessMinutesLeft(me.candidate_expires_at, now) : null;
  const accessEndsFirst = !!selected && !selected.has_active_session && accessLeft !== null
    && !!selected.time_limit_minutes && accessLeft < selected.time_limit_minutes;

  return (
    <Page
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
        <LoadingBlock label={t('loading.surveys')} />
      ) : surveysQuery.error ? (
        <ErrorBlock onRetry={() => surveysQuery.refetch()} />
      ) : surveys.length === 0 ? (
        <div className="panel">
          <EmptyBlock title={t('surveySelection.noSurveys')} />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <fieldset className="min-w-0 space-y-3">
            <legend className="sr-only">{t('surveySelection.title')}</legend>
            {surveys.map((survey) => {
              if (!survey.id) return null;
              const isSelected = selectedSurvey === survey.id;
              const facts = [
                survey.time_limit_minutes ? { icon: ClockIcon, label: t('surveySelection.timeLimit'), value: `${survey.time_limit_minutes} ${t('common.minutes')}` } : null,
                survey.questions_count ? { icon: QueueListIcon, label: t('surveySelection.questions'), value: String(survey.questions_count) } : null,
                survey.passing_score ? { icon: FlagIcon, label: t('surveySelection.passingScore'), value: `${survey.passing_score}%` } : null,
              ].filter((fact): fact is NonNullable<typeof fact> => fact !== null);
              return (
                <label
                  key={survey.id}
                  className={`flex cursor-pointer gap-4 rounded-panel border bg-surface p-5 shadow-panel transition-colors ${isSelected
                    ? 'border-brand ring-1 ring-brand'
                    : 'border-line hover:border-line-strong'}`}
                >
                  <input
                    type="radio"
                    name="survey"
                    className="mt-0.5 h-5 w-5"
                    checked={isSelected}
                    onChange={() => handleSurveySelection(survey.id!)}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-[17px] font-semibold leading-snug">{survey.title || `#${survey.id}`}</span>
                      {survey.has_active_session && <span className="tag tag-info">{t('test.continue')}</span>}
                    </span>
                    {survey.description && (
                      <span className="mt-1 block text-sm text-ink-2">{survey.description}</span>
                    )}
                    {facts.length > 0 && (
                      <span className="mt-4 flex flex-wrap gap-2">
                        {facts.map(({ icon: Icon, label, value }) => (
                          <span key={label} title={label}
                            className="inline-flex items-center gap-2 rounded-control bg-sunken px-3 py-1.5 text-[13px] text-ink-2">
                            <Icon className="h-4 w-4 text-ink-3" aria-hidden="true" />
                            {label}
                            <b className="font-semibold tabular-nums text-ink">{value}</b>
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </fieldset>

          {/* What will happen once the test starts, and the button that starts it */}
          <aside className="panel lg:sticky lg:top-6" aria-labelledby="prestart-title">
            <div className="panel-head">
              <h2 id="prestart-title" className="panel-title">{t('prestart.title')}</h2>
            </div>
            <div className="panel-body space-y-4 text-sm">
              <p className="text-ink-2">{t('prestart.camera')}</p>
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

              {accessEndsFirst && (
                <Notice tone="warn">
                  {t('access.endsBeforeTest', {
                    time: formatTimeLeft(accessLeft ?? 0, t),
                    limit: selected?.time_limit_minutes ?? 0,
                  })}
                </Notice>
              )}

              <button
                type="button"
                onClick={handleStartTest}
                disabled={startSurvey.isPending || !selectedSurvey || attemptsUsed || bankTooSmall}
                className="btn btn-primary btn-lg w-full"
              >
                {startSurvey.isPending && <Spinner className="h-4 w-4" />}
                {selected?.has_active_session ? t('test.continue') : t('surveySelection.startTest')}
              </button>
              {!selectedSurvey && <p className="text-[13px] text-ink-3">{t('prestart.chooseTest')}</p>}
              {attemptsUsed && <p className="text-[13px] text-bad">{t('surveySelection.attemptsUsed')}</p>}
              {bankTooSmall && <p className="text-[13px] text-bad">{t('surveySelection.notEnoughQuestions')}</p>}
            </div>
          </aside>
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
