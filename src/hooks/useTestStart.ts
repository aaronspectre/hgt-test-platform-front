import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { handleAuthError } from '../api/auth';
import { useStartSurvey, verifyInitialFace } from '../api/surveys';
import { attemptsNote, type Survey } from '../utils/surveys';

/**
 * Starting a test, or going on with one that runs: the server makes (or finds) the session,
 * which starts the clock, then the face check opens, then the test page. Give `faceCheck` to
 * a FaceVerificationModal. `onChange` is called when the list of tests is no longer right:
 * the test has started, or the server refused it.
 */
export function useTestStart(onChange: () => void) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const startSurvey = useStartSurvey();
  const [isFaceCheckOpen, setIsFaceCheckOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = async (survey: Survey) => {
    if (!survey.id) return;
    setError(null);
    try {
      const res = await startSurvey.mutateAsync({ id: survey.id, count: survey.questions_count });
      if (!res.id) throw new Error('Failed to get session ID');
      setSessionId(res.id);
      localStorage.setItem('currentSurveySession', JSON.stringify(res));
      sessionStorage.removeItem('faceReferenceDescriptor');
      setIsFaceCheckOpen(true);
      onChange();
    } catch (failure) {
      if (handleAuthError(failure)) return; // Already redirected to login
      console.log('Failed to start survey:', failure);
      const data = (failure as { response?: { data?: { code?: string; attempts_back_at?: string } } })?.response?.data;
      const refusals: Record<string, string> = {
        max_attempts: attemptsNote(data?.attempts_back_at, false, t),
        one_test: t('access.otherRunning'),
        not_ready: t('surveySelection.underConstruction'),
        not_enough_questions: t('surveySelection.notEnoughQuestions'),
      };
      const refusal = data?.code ? refusals[data.code] : undefined;
      setError(refusal ?? t('surveySelection.startError'));
      if (refusal) onChange();
    }
  };

  const onSuccess = async (faceImageBlob: Blob, faceDescriptor: number[] | null) => {
    setIsFaceCheckOpen(false);
    if (!sessionId) return;

    try {
      if (faceDescriptor && faceDescriptor.length > 0) {
        sessionStorage.setItem('faceReferenceDescriptor', JSON.stringify(faceDescriptor));
      } else {
        sessionStorage.removeItem('faceReferenceDescriptor');
      }
    } catch (failure) {
      console.log('Failed to cache face reference descriptor', failure);
    }

    // Send the photo and the face's measurements to /api/proctor/verify-initial/. The server
    // keeps the first of both: a test continued here is compared with the face it started
    // with, not with the one just checked (owner, 2026-12-11: "keeping starting face id reference")
    if (faceImageBlob) {
      try {
        const verified = await verifyInitialFace(sessionId, faceImageBlob, faceDescriptor);
        const startFace = verified?.face_descriptor;
        if (Array.isArray(startFace) && startFace.length > 0) {
          sessionStorage.setItem('faceReferenceDescriptor', JSON.stringify(startFace));
        }
        sessionStorage.setItem(`faceVerificationCompleted_${sessionId}`, 'true');
        navigate(`/test?sessionId=${sessionId}`);
      } catch (failure) {
        console.log('Failed to send face verification:', failure);
        setError(t('surveySelection.faceVerifyError'));
      }
    } else if (sessionStorage.getItem(`faceVerificationCompleted_${sessionId}`) === 'true') {
      navigate(`/test?sessionId=${sessionId}`);
    } else {
      setError(t('surveySelection.faceRequired'));
    }
  };

  return {
    start,
    isStarting: startSurvey.isPending,
    error,
    clearError: () => setError(null),
    faceCheck: {
      isOpen: isFaceCheckOpen,
      sessionId: sessionId ?? undefined,
      onSuccess,
      onClose: () => { setIsFaceCheckOpen(false); setError(null); },
      onError: (message: string) => { setIsFaceCheckOpen(false); setError(message); },
    },
  };
}
