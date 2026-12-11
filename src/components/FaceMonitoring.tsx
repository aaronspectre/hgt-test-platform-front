import type { FC } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { useI18n } from '../i18n';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import {
  recordViolation,
  sendProctorHeartbeat,
  uploadProctorChunk,
  type ApiViolationType,
  type ViolationRule
} from '../api/surveys';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { isClosing, isRedirecting } from '../utils/leaveGuard';

export type ViolationType = 'no_face' | 'multiple_faces' | 'face_lost' | 'tab_switched' | 'face_mismatch';

interface FaceMonitoringProps {
  isActive: boolean;
  sessionId: string; // Required for server communication
  userId?: string; // Not needed any more: the proctor API knows the user from the token
  onViolation: (violationType: ViolationType) => void;
  /** Called after the user closes the notice that the server ended the test for violations. */
  onTestTerminated: () => void;
  checkInterval?: number; // milliseconds between checks
  referenceDescriptor?: number[] | null; // Reference descriptor captured during verification
  /** The survey's rules (`survey.violation_rules`). A disabled violation type is not reported. */
  violationRules?: ViolationRule[] | null;
  /** The camera stream once it is open, and null when it is released: lets the page show a self-view. */
  onStream?: (stream: MediaStream | null) => void;
  /**
   * The survey records the test (`survey.video_recording_enabled`). False: the camera is only
   * watched for violations, nothing is recorded or sent. Undefined: not known yet, recording waits.
   */
  recordVideo?: boolean;
}

interface ViolationAlertProps {
  isOpen: boolean;
  violationType: ViolationType;
  shouldTerminate: boolean;
  /** How many violations of this type are recorded and how many end the test; null when the survey sets no limit. */
  progress: { count: number; max: number; } | null;
  onClose: () => void;
}

// Violation names as the API stores them
const API_VIOLATION_TYPE: Record<ViolationType, ApiViolationType> = {
  no_face: 'no_face',
  face_lost: 'no_face', // a lost camera picture is counted as "no face"
  multiple_faces: 'multiple_face',
  face_mismatch: 'one_face',
  tab_switched: 'switch_tab'
};

/**
 * Detection tuning.
 *
 * A violation is reported only when the same problem shows up in several checks in a row
 * (one check every `checkInterval`, 3 seconds on the test page), so a single bad frame never
 * counts. For fewer warnings raise the `...Checks` values or loosen the thresholds; do the
 * opposite to make the monitoring stricter.
 */
const DETECTION = {
  /** TinyFaceDetector input size (a multiple of 32). */
  inputSize: 320,
  /** Lowest detector score that still counts as "a face is in the frame". */
  presenceScore: 0.3,
  /** A second face counts only when the detector is this sure about it... */
  extraFaceScore: 0.6,
  /** ...and it is at least this wide compared to the main face (ignores people far in the background). */
  extraFaceRelativeWidth: 0.4,
  /** Identity is compared only on a confident, roughly frontal face: a turned head shifts the descriptor. */
  identityScore: 0.5,
  identityMaxYaw: 0.35,
  /** Descriptor distance above which the face is treated as another person (face-api.js suggests 0.6). */
  mismatchDistance: 0.65,
  /** Checks in a row before a violation is reported. */
  noFaceChecks: 4,
  cameraLostChecks: 4,
  multipleFacesChecks: 3,
  mismatchChecks: 3,
  /** No "no face" violations while the camera and the models are still starting. */
  startupGraceMs: 10000
} as const;

const TAB_SWITCH = {
  /** Losing focus while the page stays visible (a click on the browser UI, a system popup) counts only after this long. */
  blurGraceMs: 2000,
  /** While the user stays away, the violation is counted again this often. */
  repeatMs: 30000
} as const;

/** Shortest time between two reports of the same violation. */
const REPORT_COOLDOWN_MS = 1500;

// Waits before trying a failed recording upload again: about two minutes in all
const UPLOAD_RETRY_DELAYS_MS = [2000, 5000, 15000, 30000, 60000];
/** How long recording waits for the person to allow the microphone before it starts without sound */
const MICROPHONE_WAIT_MS = 3000;

/** A name for one run of the recorder (letters, digits and dashes, as the server wants) */
const newRecordingPart = (): string =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * The microphone, for the recording's sound. Asked only when the device has one; null when there
 * is none, the person does not allow it, or it cannot be opened: the test is then recorded without
 * sound, and nothing else changes.
 */
const openMicrophone = async (): Promise<MediaStream | null> => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    if (!devices.some((device) => device.kind === 'audioinput')) return null;
    return await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
  } catch (error) {
    console.log('🎙️ Face Monitoring: Recording without sound', error);
    return null;
  }
};

const ACTIVE_SESSION_STATUSES = ['started', 'in_progress'];

type DetectedFace = {
  score: number;
  width: number;
  /** Head turn, 0 = facing the camera, about ±1 = profile. */
  yaw: number;
  descriptor: Float32Array | null;
};

type FrameResult =
  | { camera: false; }
  | { camera: true; faceCount: number; main: DetectedFace | null; };

type AwayState = {
  graceTimer?: ReturnType<typeof setTimeout>;
  repeatTimer?: ReturnType<typeof setInterval>;
};

// Head turn estimated from the nose position between the two sides of the jaw
const estimateYaw = (landmarks: faceapi.FaceLandmarks68): number => {
  const points = landmarks.positions;
  const left = points[1];
  const right = points[15];
  const nose = points[30];
  const halfWidth = Math.abs(right.x - left.x) / 2;
  if (!halfWidth) return 0;
  return (nose.x - (left.x + right.x) / 2) / halfWidth;
};

// Pick the examinee's face and count the faces that matter
const countFaces = (faces: DetectedFace[]): { main: DetectedFace | null; count: number; } => {
  if (faces.length === 0) return { main: null, count: 0 };

  const confident = faces.filter((face) => face.score >= DETECTION.extraFaceScore);
  // The main face is the largest one the detector is sure about, or else its best guess
  const main = confident.length > 0
    ? confident.reduce((best, face) => (face.width > best.width ? face : best))
    : faces.reduce((best, face) => (face.score > best.score ? face : best));
  const extras = confident.filter(
    (face) => face !== main && face.width >= main.width * DETECTION.extraFaceRelativeWidth
  );

  return { main, count: 1 + extras.length };
};

const ViolationAlert: FC<ViolationAlertProps> = ({
  isOpen,
  violationType,
  shouldTerminate,
  progress,
  onClose
}) => {
  const { t } = useI18n();

  useBodyScrollLock(isOpen);

  const isLastAttempt = shouldTerminate;
  const autoCloseSeconds = 5;
  const [remainingSeconds, setRemainingSeconds] = useState<number>(autoCloseSeconds);

  useEffect(() => {
    if (!isOpen || isLastAttempt) return;

    setRemainingSeconds(autoCloseSeconds);

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const timer = setTimeout(() => {
      onClose();
    }, autoCloseSeconds * 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [isOpen, isLastAttempt, onClose]);

  if (!isOpen) return null;

  const getViolationMessage = () => {
    let message;
    switch (violationType) {
      case 'no_face':
        message = t('faceMonitoring.noFaceDetected');
        break;
      case 'multiple_faces':
        message = t('faceMonitoring.multipleFacesDetected');
        break;
      case 'face_lost':
        message = t('faceMonitoring.faceLost');
        break;
      case 'tab_switched':
        message = t('faceMonitoring.tabSwitched');
        break;
      case 'face_mismatch':
        message = t('faceMonitoring.faceMismatch');
        break;
      default:
        message = t('faceMonitoring.violationDetected');
    }

    return message;
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="alertdialog" aria-modal="true"
      aria-labelledby="violation-alert-title">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-charcoal-deep/75" />

      {/* Alert */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-overlay border border-line bg-surface text-ink shadow-pop">
        <div className="px-5 pb-5 pt-5">
          <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-bad-soft text-bad" aria-hidden="true">
            <ExclamationTriangleIcon className="h-5 w-5" />
          </span>
          <div className="text-sm font-semibold text-bad">
            {isLastAttempt ? t('faceMonitoring.testTerminated') : t('faceMonitoring.violationWarning')}
          </div>
          <h3 id="violation-alert-title" className="mt-1.5 text-lg font-semibold leading-snug">
            {getViolationMessage()}
          </h3>
          {isLastAttempt && (
            <p className="mt-2 text-sm text-ink-2">{t('faceMonitoring.maxWarningsTitle')}</p>
          )}

          {!isLastAttempt && progress && (
            <div className="mt-4 flex items-center gap-3">
              {/* One square per allowed violation: filled ones are already used up */}
              <div className="flex gap-1" aria-hidden="true">
                {Array.from({ length: Math.min(progress.max, 12) }).map((_, index) => (
                  <span key={index}
                    className={`h-3 w-3 rounded-full ${index < progress.count ? 'bg-bad-fill' : 'border border-line-strong'}`} />
                ))}
              </div>
              <span className="text-sm font-semibold text-bad">{t('faceMonitoring.violationCount', progress)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5">
          <span className="text-[13px] text-ink-3">
            {!isLastAttempt && t('faceMonitoring.autoCloseCountdown', { seconds: remainingSeconds })}
          </span>
          <button type="button" onClick={onClose} autoFocus
            className={`btn ${isLastAttempt ? 'btn-danger-solid' : 'btn-outline'}`}>
            {isLastAttempt ? t('faceMonitoring.close') : t('faceMonitoring.continue')}
          </button>
        </div>
      </div>
    </div>
  );
};


export const FaceMonitoring: FC<FaceMonitoringProps> = ({
  isActive,
  sessionId,
  onViolation,
  onTestTerminated,
  checkInterval = 3000,
  referenceDescriptor,
  violationRules,
  onStream,
  recordVideo
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  // Kept apart from the camera stream, so the page's self-view never plays the person's voice
  const microphoneRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recorderHasSoundRef = useRef<boolean>(false);
  const recordingCameraRef = useRef<MediaStream | null>(null); // the camera stream being recorded
  const uploadQueueRef = useRef<Promise<void>>(Promise.resolve());
  const referenceDescriptorRef = useRef<Float32Array | null>(null);

  // Monitoring state lives in refs: it is read from timers and must never be stale
  const countersRef = useRef({ noFace: 0, cameraLost: 0, multipleFaces: 0, mismatch: 0 });
  const monitoringStartedAtRef = useRef<number>(0);
  const lastReportAtRef = useRef<Partial<Record<ApiViolationType, number>>>({});
  const awayRef = useRef<AwayState | null>(null);
  const stoppedRef = useRef<boolean>(false); // nothing is checked or reported any more
  const terminatedRef = useRef<boolean>(false); // the server ended the test for violations

  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [showViolationAlert, setShowViolationAlert] = useState(false);
  const [currentViolationType, setCurrentViolationType] = useState<ViolationType>('no_face');
  const [violationProgress, setViolationProgress] = useState<{ count: number; max: number; } | null>(null);
  const [isTerminated, setIsTerminated] = useState(false);

  // Latest props for the timers
  const rulesRef = useRef(violationRules);
  const onViolationRef = useRef(onViolation);
  const onTestTerminatedRef = useRef(onTestTerminated);
  const onStreamRef = useRef(onStream);
  const recordVideoRef = useRef(recordVideo);
  useEffect(() => {
    rulesRef.current = violationRules;
    onViolationRef.current = onViolation;
    onTestTerminatedRef.current = onTestTerminated;
    onStreamRef.current = onStream;
    recordVideoRef.current = recordVideo;
  });

  // Apply reference descriptor from verification (if available)
  useEffect(() => {
    if (referenceDescriptor && referenceDescriptor.length > 0) {
      referenceDescriptorRef.current = new Float32Array(referenceDescriptor);
      console.log('🆔 Face Monitoring: Loaded reference face descriptor from verification flow');
    }
  }, [referenceDescriptor]);

  // Load face-api.js models
  useEffect(() => {
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/models')
        ]);

        setIsModelsLoaded(true);

      } catch {
        /* Handle error silently */
      }
    };

    if (isActive) {
      loadModels();
    }
  }, [isActive]);

  // A violation type the survey switched off is not reported. Unknown rules: the server decides.
  const isEnabled = useCallback((type: ViolationType) => {
    const rule = rulesRef.current?.find((item) => item.type === API_VIOLATION_TYPE[type]);
    return rule ? rule.enabled : true;
  }, []);

  // Capture snapshot from video frame
  const captureSnapshot = useCallback(async (): Promise<Blob | null> => {
    const video = videoRef.current;
    if (!video || !canvasRef.current) return null;

    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      // Set canvas size to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw the full video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert to blob
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob || null);
        }, 'image/jpeg', 0.8);
      });
    } catch {
      return null;
    }
  }, []);

  // Send one piece of the recording. Pieces go one after another; a failed upload is tried
  // again for about two minutes (the server takes pieces until 2 minutes after the test ends).
  const uploadVideoChunk = useCallback((videoBlob: Blob, part: string, pieceNumber: number, chunkStartTime: number, chunkEndTime: number, hasSound: boolean) => {
    if (!sessionId || videoBlob.size === 0) return;

    const chunkDuration = (chunkEndTime - chunkStartTime) / 1000; // Convert to seconds
    const video = videoRef.current;
    const resolution = video ? `${video.videoWidth}x${video.videoHeight}` : '';
    const frameRate = streamRef.current?.getVideoTracks()[0]?.getSettings().frameRate;
    const chunkFile = new File([videoBlob], `chunk-${pieceNumber}.webm`, { type: 'video/webm' });

    uploadQueueRef.current = uploadQueueRef.current.then(async () => {
      for (let attempt = 0; ; attempt++) {
        try {
          await uploadProctorChunk({
            session_id: sessionId,
            part,
            chunk_number: pieceNumber,
            video_chunk: chunkFile,
            duration_seconds: chunkDuration,
            start_time: chunkStartTime,
            end_time: chunkEndTime,
            has_audio: hasSound,
            resolution,
            fps: frameRate ? Math.round(frameRate) : undefined,
          });
          return;
        } catch (error) {
          const status = (error as { response?: { status?: number } })?.response?.status;
          // No answer, or a server/proxy failure: worth another try. A refusal (the test is
          // over, the piece is malformed) is not.
          const retryable = status === undefined || status >= 500 || status === 408 || status === 429;
          if (!retryable || attempt >= UPLOAD_RETRY_DELAYS_MS.length) {
            console.log('❌ Face Monitoring: Failed to upload chunk:', { part, pieceNumber, status });
            return;
          }
          await new Promise((resolve) => window.setTimeout(resolve, UPLOAD_RETRY_DELAYS_MS[attempt]));
        }
      }
    });
  }, [sessionId]);

  // Start video recording
  const startVideoRecording = useCallback(() => {
    const camera = streamRef.current;
    if (!camera) {
      console.log('⚠️ Face Monitoring: Stream not available for recording');
      return;
    }
    const sound = (microphoneRef.current?.getAudioTracks() ?? []).filter((track) => track.readyState === 'live');
    const stream = new MediaStream([...camera.getVideoTracks(), ...sound]);
    const hasSound = sound.length > 0;

    if (!window.MediaRecorder) {
      console.log('⚠️ Face Monitoring: MediaRecorder not supported');
      return;
    }

    // One recorder at a time: a second one would upload the same video twice
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      return;
    }

    try {
      // Every start of the recorder is a new part with its own header and numbering, so a
      // test resumed in a new page never overwrites what was recorded before
      const part = newRecordingPart();
      let pieceNumber = 0;
      // Per recorder: a stopped one hands over its last piece after the next has started
      let pieceStartTime = Date.now();

      // Try different WebM codecs in order of preference (with sound: Opus).
      // We avoid MP4 containers because the backend expects WebM chunks and FFmpeg will fail otherwise.
      const codecs = hasSound
        ? ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
        : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      let selectedMimeType = '';

      for (const codec of codecs) {
        if (MediaRecorder.isTypeSupported(codec)) {
          selectedMimeType = codec;
          break;
        }
      }

      if (!selectedMimeType) {
        console.log('⚠️ Face Monitoring: No supported WebM codec found. Video recording will not start.');
        return;
      }

      // A 320×240 picture needs about 400 kbit/s, speech about 32. A key frame every few
      // seconds lets the rest of a part play on if one of its pieces never arrives
      // (browsers that do not know the option ignore it).
      const recorderOptions: MediaRecorderOptions & { videoKeyFrameIntervalDuration?: number } = {
        mimeType: selectedMimeType,
        videoBitsPerSecond: 400_000,
        videoKeyFrameIntervalDuration: 5000,
        ...(hasSound ? { audioBitsPerSecond: 32_000 } : {}),
      };
      const mediaRecorder = new MediaRecorder(stream, recorderOptions);

      mediaRecorderRef.current = mediaRecorder;
      recorderHasSoundRef.current = hasSound;

      // Handle data available event (fired every 10 seconds)
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          const chunkStartTime = pieceStartTime;
          const chunkEndTime = Date.now();

          console.log('📹 Face Monitoring: Video chunk ready, size:', event.data.size);

          uploadVideoChunk(event.data, part, pieceNumber, chunkStartTime, chunkEndTime, hasSound);
          pieceNumber += 1;

          // Update start time for next chunk
          pieceStartTime = chunkEndTime;
        }
      };

      mediaRecorder.onerror = (event) => {
        console.log('❌ Face Monitoring: MediaRecorder error:', event);
      };

      // Start recording with 10-second timeslice
      mediaRecorder.start(10000);
      console.log(`✅ Face Monitoring: Video recording started with ${selectedMimeType}${hasSound ? ' and sound' : ''}`);
    } catch (error) {
      console.log('❌ Face Monitoring: Failed to start video recording:', error);
    }
  }, [uploadVideoChunk]);

  // Stop video recording
  const stopVideoRecording = useCallback(() => {
    const mediaRecorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;
    if (!mediaRecorder || mediaRecorder.state === 'inactive') return;

    try {
      // Stopping hands over the last recorded data through ondataavailable
      mediaRecorder.stop();
      console.log('✅ Face Monitoring: Video recording stopped');
    } catch (error) {
      console.log('❌ Face Monitoring: Failed to stop video recording:', error);
    }
  }, []);

  // A browser that already has the microphone permission answers at once, and the recording has
  // sound from its start. A person who still has to answer the browser is not waited for long:
  // recording starts without sound, and starts again with sound (a new part, joined to the
  // first without a break) once the microphone is allowed.
  const beginRecording = useCallback(async () => {
    const camera = streamRef.current;
    // Once per camera: the survey's setting and the camera can both start it
    if (!camera || stoppedRef.current || recordingCameraRef.current === camera) return;
    recordingCameraRef.current = camera;

    const stillOn = () => !stoppedRef.current && streamRef.current === camera;
    const keep = (microphone: MediaStream | null): boolean => {
      if (!microphone) return false;
      if (!stillOn()) {
        microphone.getTracks().forEach(track => track.stop());
        return false;
      }
      microphoneRef.current = microphone;
      return true;
    };

    const microphoneRequest = openMicrophone();
    const answer = await Promise.race([
      microphoneRequest,
      new Promise<'later'>((resolve) => window.setTimeout(() => resolve('later'), MICROPHONE_WAIT_MS)),
    ]);
    if (answer !== 'later') {
      keep(answer);
      if (stillOn()) startVideoRecording();
      return;
    }
    if (!stillOn()) {
      void microphoneRequest.then(keep);
      return;
    }

    startVideoRecording();
    if (!keep(await microphoneRequest)) return;
    // Started above, before the wait (TypeScript still thinks the ref is empty)
    const recorder = mediaRecorderRef.current as MediaRecorder | null;
    if (recorder && recorder.state !== 'inactive' && !recorderHasSoundRef.current) {
      stopVideoRecording();
      startVideoRecording();
    }
  }, [startVideoRecording, stopVideoRecording]);

  // The survey's setting can arrive after the camera is open
  useEffect(() => {
    const video = videoRef.current;
    if (recordVideo && video && video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      void beginRecording();
    }
  }, [recordVideo, beginRecording]);

  const releaseCamera = useCallback(() => {
    microphoneRef.current?.getTracks().forEach(track => track.stop());
    microphoneRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      onStreamRef.current?.(null);
    }
    if (videoRef.current) {
      videoRef.current.onloadedmetadata = null;
      videoRef.current.srcObject = null;
    }
  }, []);

  // The user is back on the test page
  const endAway = useCallback(() => {
    const away = awayRef.current;
    if (!away) return;
    if (away.graceTimer !== undefined) clearTimeout(away.graceTimer);
    if (away.repeatTimer !== undefined) clearInterval(away.repeatTimer);
    awayRef.current = null;
  }, []);

  // The server ended the test because a violation limit was reached
  const endForViolations = useCallback((violationType: ViolationType) => {
    if (terminatedRef.current) return;
    terminatedRef.current = true;
    stoppedRef.current = true;

    endAway();
    stopVideoRecording();
    // Give the recorder a moment to hand over its last chunk before the camera goes off
    window.setTimeout(releaseCamera, 500);

    setCurrentViolationType(violationType);
    setIsTerminated(true);
    setShowViolationAlert(true);
  }, [endAway, stopVideoRecording, releaseCamera]);

  // Show the warning and report the violation; the server counts it and decides what follows
  const reportViolation = useCallback(async (
    violationType: ViolationType,
    seen?: { faceCount?: number; confidence?: number; }
  ) => {
    if (stoppedRef.current || !sessionId || !isEnabled(violationType)) return;

    // The page is closing or the app is leaving it on purpose: the test page reports the
    // leaving itself (once), and the tab hiding as it closes is not a tab switch
    if (isClosing() || isRedirecting()) return;

    // Only record violation if on test page
    if (!window.location.pathname.includes('test')) {
      console.log('⚠️ Face Monitoring: Not on test page, skipping violation recording');
      return;
    }

    const apiType = API_VIOLATION_TYPE[violationType];
    const now = Date.now();
    if (now - (lastReportAtRef.current[apiType] ?? 0) < REPORT_COOLDOWN_MS) return;
    lastReportAtRef.current[apiType] = now;

    setCurrentViolationType(violationType);
    setViolationProgress(null);
    setShowViolationAlert(true);

    try {
      // Capture snapshot before reporting violation
      const snapshot = await captureSnapshot();

      const result = await recordViolation({
        session_id: sessionId,
        violation_type: apiType,
        snapshot: snapshot || undefined,
        face_count: seen?.faceCount ?? 0,
        confidence_score: seen?.confidence ?? 0
      });

      if (result.session_terminated) {
        endForViolations(violationType);
        return;
      }

      if (result.recorded === false) {
        // Not counted: the survey does not track this violation, or the session is already over
        setShowViolationAlert(false);
        if (result.session_status && !ACTIVE_SESSION_STATUSES.includes(result.session_status)) {
          stoppedRef.current = true;
        }
        return;
      }

      // With a limit set for this violation, show how close the user is to it
      setViolationProgress(
        result.max_count && result.type_count
          ? { count: result.type_count, max: result.max_count }
          : null
      );
    } catch (error) {
      console.log('❌ Face Monitoring: Failed to report violation:', error);
    }

    onViolationRef.current(violationType);
  }, [sessionId, isEnabled, captureSnapshot, endForViolations]);

  // The user left the test page: another tab, another window, a minimized browser.
  // Leaving counts once, however many browser events announce it, and again only if the user stays away.
  const beginAway = useCallback(() => {
    const away = awayRef.current;

    if (away) {
      // Lost focus first, hidden now: no reason to wait for the grace period any more
      if (document.hidden && away.graceTimer !== undefined) {
        clearTimeout(away.graceTimer);
        away.graceTimer = undefined;
        reportViolation('tab_switched');
      }
      return;
    }

    const next: AwayState = {};
    awayRef.current = next;

    if (document.hidden) {
      reportViolation('tab_switched');
    } else {
      next.graceTimer = setTimeout(() => {
        next.graceTimer = undefined;
        reportViolation('tab_switched');
      }, TAB_SWITCH.blurGraceMs);
    }

    next.repeatTimer = setInterval(() => {
      reportViolation('tab_switched');
    }, TAB_SWITCH.repeatMs);
  }, [reportViolation]);

  // Look at the current camera frame
  const readFrame = useCallback(async (): Promise<FrameResult> => {
    const video = videoRef.current;
    const videoTrack = streamRef.current?.getVideoTracks()[0];

    // The camera must be delivering a picture
    if (
      !video || !videoTrack ||
      videoTrack.readyState !== 'live' || !videoTrack.enabled || videoTrack.muted ||
      video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0
    ) {
      console.log('⚠️ Face Monitoring: No camera picture', {
        hasTrack: !!videoTrack,
        trackState: videoTrack?.readyState,
        enabled: videoTrack?.enabled,
        muted: videoTrack?.muted,
        videoReadyState: video?.readyState
      });
      return { camera: false };
    }

    const options = new faceapi.TinyFaceDetectorOptions({
      inputSize: DETECTION.inputSize,
      scoreThreshold: DETECTION.presenceScore
    });

    let faces: DetectedFace[];
    if (isEnabled('face_mismatch')) {
      const detections = await faceapi
        .detectAllFaces(video, options)
        .withFaceLandmarks()
        .withFaceDescriptors();
      faces = detections.map((item) => ({
        score: item.detection.score,
        width: item.detection.box.width,
        yaw: estimateYaw(item.landmarks),
        descriptor: item.descriptor
      }));
    } else {
      // Identity is not checked for this survey: finding the faces is enough
      const detections = await faceapi.detectAllFaces(video, options);
      faces = detections.map((item) => ({
        score: item.score,
        width: item.box.width,
        yaw: 0,
        descriptor: null
      }));
    }

    const { main, count } = countFaces(faces);

    console.log('📊 Face Detection Data:', {
      timestamp: new Date().toISOString(),
      detected: faces.map((face) => ({ score: Number(face.score.toFixed(2)), width: Math.round(face.width) })),
      countedFaces: count
    });

    return { camera: true, faceCount: count, main };
  }, [isEnabled]);

  // One monitoring check
  const runCheck = useCallback(async () => {
    if (stoppedRef.current) return;

    const counters = countersRef.current;
    const isStarting = Date.now() - monitoringStartedAtRef.current < DETECTION.startupGraceMs;

    let frame: FrameResult;
    try {
      frame = await readFrame();
    } catch (error) {
      console.log('❌ Face Monitoring: Face detection error occurred', error);
      frame = { camera: false };
    }

    // The test may have ended while the frame was being analysed
    if (stoppedRef.current) return;

    if (!frame.camera) {
      counters.cameraLost += 1;
      if (!isStarting && counters.cameraLost >= DETECTION.cameraLostChecks) {
        counters.cameraLost = 0;
        reportViolation('face_lost', { faceCount: 0, confidence: 0 });
      }
      return;
    }
    counters.cameraLost = 0;

    const confidence = frame.main?.score ?? 0;

    // Send heartbeat to proctor API. It must not wait for the user profile in the local
    // store: after a password login that store stays empty, and no heartbeat was ever sent.
    if (sessionId) {
      sendProctorHeartbeat({
        session_id: sessionId,
        face_count: frame.faceCount,
        confidence_score: confidence
      }).catch((error) => {
        console.log('❌ Face Monitoring: Failed to send heartbeat:', error);
      });
    }

    if (!frame.main) {
      counters.multipleFaces = 0;
      counters.noFace += 1;
      if (!isStarting && counters.noFace >= DETECTION.noFaceChecks) {
        counters.noFace = 0;
        reportViolation('no_face', { faceCount: 0, confidence: 0 });
      }
      return;
    }
    counters.noFace = 0;

    if (frame.faceCount > 1) {
      counters.multipleFaces += 1;
      if (counters.multipleFaces >= DETECTION.multipleFacesChecks) {
        counters.multipleFaces = 0;
        reportViolation('multiple_faces', { faceCount: frame.faceCount, confidence });
      }
      return;
    }
    counters.multipleFaces = 0;

    // Exactly one face: is it still the person who passed the verification?
    const face = frame.main;
    const isReliable = face.score >= DETECTION.identityScore && Math.abs(face.yaw) <= DETECTION.identityMaxYaw;
    if (!face.descriptor || !isReliable) {
      // Head turned or a weak detection: the descriptor is not trustworthy, so it proves nothing either way
      return;
    }

    const reference = referenceDescriptorRef.current;
    if (!reference) {
      referenceDescriptorRef.current = face.descriptor;
      console.log('🎯 Face Monitoring: Reference face descriptor captured for identity validation');
      return;
    }

    const distance = faceapi.euclideanDistance(reference, face.descriptor);
    console.log(`🆔 Face Monitoring: Descriptor distance ${distance.toFixed(4)} (threshold ${DETECTION.mismatchDistance})`);

    if (distance <= DETECTION.mismatchDistance) {
      counters.mismatch = 0;
      return;
    }

    counters.mismatch += 1;
    if (counters.mismatch >= DETECTION.mismatchChecks) {
      counters.mismatch = 0;
      reportViolation('face_mismatch', { faceCount: 1, confidence });
    }
  }, [sessionId, readFrame, reportViolation]);

  // Camera, recording and the check loop. Exactly one loop runs while monitoring is active.
  useEffect(() => {
    if (!isActive || !isModelsLoaded) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    stoppedRef.current = terminatedRef.current;
    monitoringStartedAtRef.current = Date.now();
    countersRef.current = { noFace: 0, cameraLost: 0, multipleFaces: 0, mismatch: 0 };

    const initializeCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 320 },
            height: { ideal: 240 },
            facingMode: 'user'
          }
        });

        const video = videoRef.current;
        if (cancelled || !video) {
          // Monitoring stopped while the camera was opening
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        streamRef.current = stream;
        video.srcObject = stream;
        onStreamRef.current?.(stream);
        video.onloadedmetadata = () => {
          video.play().catch(() => { /* autoplay of a muted video does not fail in practice */ });
          if (recordVideoRef.current) void beginRecording();
        };

        // Monitor video element errors
        video.onerror = () => {
          console.log('❌ Face Monitoring: Video element error');
        };
      } catch (error) {
        console.log('❌ Face Monitoring: Failed to initialize camera', error);
      }
    };

    // Each check is scheduled after the previous one finished, so checks never overlap
    const tick = async () => {
      try {
        await runCheck();
      } catch (error) {
        console.log('❌ Face Monitoring: Check failed', error);
      }
      if (!cancelled) {
        timer = setTimeout(tick, checkInterval);
      }
    };

    initializeCamera();
    timer = setTimeout(tick, checkInterval);

    return () => {
      cancelled = true;
      stoppedRef.current = true;
      if (timer !== undefined) clearTimeout(timer);
      stopVideoRecording();
      releaseCamera();
    };
  }, [isActive, isModelsLoaded, checkInterval, runCheck, beginRecording, stopVideoRecording, releaseCamera]);

  // Leaving the test page: tab switch, another window, minimized browser
  useEffect(() => {
    if (!isActive) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        beginAway();
      } else if (document.hasFocus()) {
        endAway();
      }
    };

    const handleWindowBlur = () => {
      beginAway();
    };

    const handleWindowFocus = () => {
      endAway();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      endAway();
    };
  }, [isActive, beginAway, endAway]);

  const handleViolationAlertClose = useCallback(() => {
    setShowViolationAlert(false);

    if (terminatedRef.current) {
      onTestTerminatedRef.current();
    }
  }, []);

  return (
    <>
      {/* Hidden video element for face detection */}
      <video
        ref={videoRef}
        className="hidden"
        autoPlay
        muted
        playsInline
      />

      {/* Hidden canvas for snapshot capture */}
      <canvas
        ref={canvasRef}
        className="hidden"
      />

      {/* Violation Alert */}
      <ViolationAlert
        isOpen={showViolationAlert}
        violationType={currentViolationType}
        shouldTerminate={isTerminated}
        progress={violationProgress}
        onClose={handleViolationAlertClose}
      />
    </>
  );
};
