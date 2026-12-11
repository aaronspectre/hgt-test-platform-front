import type { FC } from 'react';
import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import * as faceapi from 'face-api.js';
import { useI18n } from '../i18n';
import { CheckIcon, XMarkIcon } from '@heroicons/react/20/solid';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { Spinner } from './ui';

interface FaceVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (faceImageBlob: Blob, faceDescriptor: number[] | null) => void;
  onError: (error: string) => void;
  sessionId?: string;
  userId?: string;
}

// One descriptor out of several frames of the same face
const averageDescriptors = (descriptors: Float32Array[]): number[] | null => {
  if (descriptors.length === 0) return null;
  const mean = new Array<number>(descriptors[0].length).fill(0);
  descriptors.forEach((descriptor) => {
    descriptor.forEach((value, index) => {
      mean[index] += value / descriptors.length;
    });
  });
  return mean;
};

export const FaceVerificationModal: FC<FaceVerificationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onError,
  sessionId
}) => {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // The page behind passes new callbacks on every render. The camera and the detection loop
  // read the latest ones from here, so a re-render no longer restarts the camera, and an old
  // loop that kept running cannot report success a second time (REVIEW.md L18).
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const tRef = useRef(t);
  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
    tRef.current = t;
  });
  /** Stops the running detection loop; replaced each time detection starts. */
  const stopDetectionRef = useRef<() => void>(() => undefined);
  /** Success was reported for this opening of the check. */
  const reportedRef = useRef(false);

  useBodyScrollLock(isOpen);

  const [isLoading, setIsLoading] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionCount, setDetectionCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isModelsLoaded, setIsModelsLoaded] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);

  const verificationSteps = useMemo(
    () => [
      { key: 'center', instruction: t('faceVerification.step.center'), label: t('faceVerification.stepLabel.center') },
      { key: 'left', instruction: t('faceVerification.step.left'), label: t('faceVerification.stepLabel.left') },
      { key: 'right', instruction: t('faceVerification.step.right'), label: t('faceVerification.stepLabel.right') }
    ],
    [t]
  );

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepInstruction, setStepInstruction] = useState<string>(verificationSteps[0]?.instruction ?? '');
  const currentStepIndexRef = useRef(0);
  const verificationStepsRef = useRef(verificationSteps);

  useEffect(() => {
    verificationStepsRef.current = verificationSteps;
    setStepInstruction(verificationSteps[currentStepIndex]?.instruction ?? '');
  }, [verificationSteps, currentStepIndex]);

  useEffect(() => {
    currentStepIndexRef.current = currentStepIndex;
    setDetectionCount(0);
    if (currentStepIndex === 0) {
      setError(null);
    }
  }, [currentStepIndex]);

  const requiredDetectionsForCurrentStep = currentStepIndex === 0 ? 10 : 5;

  // Load face-api.js models
  useEffect(() => {
    const loadModels = async () => {
      try {
        setIsLoading(true);

        // Load the required models
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models')
        ]);

        setIsModelsLoaded(true);
        console.log('🎯 Face Verification: Models loaded successfully');
      } catch {
        console.log('❌ Face Verification: Failed to load face detection models');
        onErrorRef.current(tRef.current('faceVerification.modelsError'));
      } finally {
        setIsLoading(false);
      }
    };

    if (isOpen) {
      loadModels();
    }
  }, [isOpen]);

  const startFaceDetection = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !isModelsLoaded) return;

    console.log('🚀 Face Verification: Starting face detection process');
    // One loop at a time: a new start stops the one before
    stopDetectionRef.current();
    setIsDetecting(true);
    let consecutiveDetections = 0;
    let shouldContinueDetection = true;
    stopDetectionRef.current = () => {
      shouldContinueDetection = false;
    };
    // The reference for monitoring is the face looking straight at the camera (the first step).
    // During the test the user faces the screen, so a reference taken with the head turned
    // (the last step) would not match them.
    let frontalDescriptors: Float32Array[] = [];
    let referenceDescriptor: number[] | null = null;
    let referenceImage: Blob | null = null;

    const detectFaces = async () => {
      if (!videoRef.current || !canvasRef.current || !shouldContinueDetection) return;

      const stepIndex = currentStepIndexRef.current;
      const steps = verificationStepsRef.current;
      const currentStep = steps[stepIndex];
      const requiredDetectionsForStep = stepIndex === 0 ? 10 : 5;
      const isLastStep = stepIndex === steps.length - 1;

      try {
        const detections = await faceapi
          .detectAllFaces(
            videoRef.current,
            new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.4 })
          )
          .withFaceLandmarks()
          .withFaceDescriptors();

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size to match video
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;

        // Draw the full video frame to canvas first
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

        // Log detection data for backend developer
        const detectionData = {
          timestamp: new Date().toISOString(),
          step: currentStep?.key,
          faceCount: detections.length,
          requiredDetectionsForStep,
          videoDimensions: {
            width: videoRef.current.videoWidth,
            height: videoRef.current.videoHeight
          },
          detections: detections.map(detection => ({
            confidence: detection.detection.score,
            box: {
              x: detection.detection.box.x,
              y: detection.detection.box.y,
              width: detection.detection.box.width,
              height: detection.detection.box.height
            },
            landmarks: detection.landmarks?.positions?.length || 0,
            hasDescriptor: !!detection.descriptor
          }))
        };

        console.log('📊 Face Detection Data for Backend:', detectionData);

        if (!shouldContinueDetection) return; // stopped while this frame was being read

        if (detections.length === 1) {
          // Clear any previous errors when face is detected
          setError(null);

          // Draw face detection box
          const detection = detections[0];
          const box = detection.detection.box;

          ctx.strokeStyle = '#00ff00';
          ctx.lineWidth = 2;
          ctx.strokeRect(box.x, box.y, box.width, box.height);

          // Draw landmarks
          const landmarks = detection.landmarks;
          ctx.fillStyle = '#00ff00';
          landmarks.positions.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 2, 0, 2 * Math.PI);
            ctx.fill();
          });

          // Check head pose (yaw angle) to verify correct orientation for current step
          // Calculate approximate yaw from nose and face center points
          // When head turns left (counter-clockwise), nose moves right in camera view (positive offset)
          // When head turns right (clockwise), nose moves left in camera view (negative offset)
          // So we need to negate to match convention: negative = left, positive = right
          const noseTip = landmarks.positions[30]; // Nose tip
          const leftFaceCenter = landmarks.positions[1]; // Left face center point  
          const rightFaceCenter = landmarks.positions[15]; // Right face center point

          // Calculate face width and nose position relative to center
          const faceWidth = Math.abs(rightFaceCenter.x - leftFaceCenter.x);
          const faceCenterX = (leftFaceCenter.x + rightFaceCenter.x) / 2;
          const noseOffset = noseTip.x - faceCenterX;

          // Normalize offset and negate to match yaw convention: negative = left, positive = right
          const yaw = -noseOffset / (faceWidth / 2);

          // Determine current head position based on yaw angle
          let currentHeadPosition: 'center' | 'left' | 'right' = 'center';
          if (yaw < -0.3) {
            // Looking left
            currentHeadPosition = 'left';
          } else if (yaw > 0.3) {
            // Looking right
            currentHeadPosition = 'right';
          }
          // else: center (yaw between -0.3 and 0.3)

          // Check if head position matches the required step
          const requiredPosition = currentStep?.key as 'center' | 'left' | 'right';
          const isCorrectPosition = currentHeadPosition === requiredPosition;

          if (isCorrectPosition) {
            // Only increment if the face is in the correct position for this step
            consecutiveDetections++;
            setDetectionCount(consecutiveDetections);
            if (requiredPosition === 'center') {
              // Keep the descriptors of the current unbroken run of frontal frames
              if (consecutiveDetections === 1) {
                frontalDescriptors = [];
              }
              frontalDescriptors.push(detection.descriptor);
            }
            console.log(`✅ Face Verification [${currentStep?.key}]: Valid face detected in correct position (yaw: ${yaw.toFixed(2)})! Count: ${consecutiveDetections}/${requiredDetectionsForStep}`);
          } else {
            // Reset count if face is not in correct position
            consecutiveDetections = 0;
            setDetectionCount(0);
            console.log(`⚠️ Face Verification [${currentStep?.key}]: Face detected but wrong position (yaw: ${yaw.toFixed(2)}, current: ${currentHeadPosition}, required: ${requiredPosition})`);

            // Show appropriate error message
            if (requiredPosition === 'center') {
              setError(tRef.current('faceVerification.lookCenter'));
            } else if (requiredPosition === 'left') {
              setError(tRef.current('faceVerification.turnLeft'));
            } else if (requiredPosition === 'right') {
              setError(tRef.current('faceVerification.turnRight'));
            }
          }

          // Check if we have enough consecutive detections for the current step
          if (consecutiveDetections >= requiredDetectionsForStep) {
            if (!isLastStep) {
              if (requiredPosition === 'center') {
                referenceDescriptor = averageDescriptors(frontalDescriptors);
                // Frontal photo without the detection overlay, kept as the reference image
                ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                canvas.toBlob((blob) => {
                  referenceImage = blob;
                }, 'image/jpeg', 0.95);
              }
              console.log(`🎯 Face Verification: Step "${currentStep?.key}" completed. Moving to next step.`);
              consecutiveDetections = 0;
              setDetectionCount(0);
              setError(null);
              const nextIndex = stepIndex + 1;
              currentStepIndexRef.current = nextIndex;
              setCurrentStepIndex(nextIndex);
              requestAnimationFrame(detectFaces);
              return;
            }

            console.log('🎉 Face Verification: All steps completed successfully');
            shouldContinueDetection = false;
            setIsDetecting(false);
            if (reportedRef.current) return;
            reportedRef.current = true;

            const descriptorArray = referenceDescriptor
              ?? (detections[0]?.descriptor ? Array.from(detections[0].descriptor) : null);

            // Mark face verification as completed in sessionStorage
            const currentSessionId = sessionId;
            if (currentSessionId) {
              sessionStorage.setItem(`faceVerificationCompleted_${currentSessionId}`, 'true');
            }

            // Capture full video frame image from canvas and pass to parent component
            const video = videoRef.current;
            if (canvas && video) {
              const ctx = canvas.getContext('2d');
              if (ctx) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              }

              canvas.toBlob((blob) => {
                const faceImage = referenceImage ?? blob;
                if (faceImage) {
                  onSuccessRef.current(faceImage, descriptorArray);
                } else {
                  onErrorRef.current(tRef.current('faceVerification.captureError'));
                }
              }, 'image/jpeg', 0.95);
            } else {
              onErrorRef.current(tRef.current('faceVerification.captureError'));
            }
            return;
          }
        } else if (detections.length === 0) {
          consecutiveDetections = 0;
          setDetectionCount(0);
          if (stepIndex === 0) {
            console.log('⚠️ Face Verification: No face detected - keep facing the camera');
            setAttemptCount(prev => prev + 1);
            setError(tRef.current('faceVerification.noFaceFront'));
          } else {
            console.log(`ℹ️ Face Verification: Waiting for face during step "${currentStep?.key}"`);
            setError(null);
          }
        } else {
          consecutiveDetections = 0;
          setDetectionCount(0);
          console.log(`⚠️ Face Verification: Multiple faces detected (${detections.length}) - attempt failed`);
          if (stepIndex === 0) {
            setAttemptCount(prev => prev + 1);
          }
          setError(tRef.current('faceVerification.multipleFaces'));
        }

        // Continue detection
        if (shouldContinueDetection) {
          requestAnimationFrame(detectFaces);
        }
      } catch (err) {
        console.log('❌ Face Verification: Face detection error occurred', err);
        if (currentStepIndexRef.current === 0) {
          setAttemptCount(prev => prev + 1);
        }
        setError(tRef.current('faceVerification.detectionError'));
        shouldContinueDetection = false;
        setIsDetecting(false);
      }
    };

    detectFaces();
  }, [isModelsLoaded, sessionId]);

  // Initialize camera and start detection
  useEffect(() => {
    const initializeCamera = async () => {
      if (!isOpen || !isModelsLoaded) return;

      try {
        console.log('📷 Face Verification: Requesting camera access...');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 480 },
            height: { ideal: 320 },
            facingMode: 'user'
          }
        });

        console.log('✅ Face Verification: Camera access granted');
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;

          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            startFaceDetection();
          };
        }
      } catch (err) {
        console.log('❌ Face Verification: Camera access denied', err);
        setAttemptCount(prev => prev + 1);
        onErrorRef.current(tRef.current('faceVerification.cameraAccessDenied'));
      }
    };

    initializeCamera();

    return () => {
      stopDetectionRef.current();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
    // Only opening and the models start the camera (REVIEW.md L18); the callbacks are read from refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isModelsLoaded]);

  // Log when modal opens
  useEffect(() => {
    if (isOpen) {
      console.log('🚀 Face Verification: Modal opened - starting verification process');
      reportedRef.current = false;
      setAttemptCount(0);
      currentStepIndexRef.current = 0;
      setCurrentStepIndex(0);
    }
  }, [isOpen]);

  // Log attempt summary for backend developer
  useEffect(() => {
    if (attemptCount > 0) {
      const currentStep = verificationSteps[currentStepIndex];
      const requiredForStep = currentStepIndex === 0 ? 10 : 5;
      const attemptSummary = {
        timestamp: new Date().toISOString(),
        attemptCount,
        detectionCount,
        currentStep: currentStep?.key,
        requiredDetections: requiredForStep,
        isSuccess:
          currentStepIndexRef.current === verificationStepsRef.current.length - 1 &&
          detectionCount >= requiredForStep,
        error: error || null,
        sessionData: {
          // This is what should be sent to backend
          userId: 'current_user_id', // Get from auth context
          sessionId: 'current_session_id', // Get from current session
          verificationType: 'face_verification',
          attemptNumber: attemptCount,
          success:
            currentStepIndexRef.current === verificationStepsRef.current.length - 1 &&
            detectionCount >= requiredForStep,
          detectionData: {
            consecutiveDetections: detectionCount,
            requiredDetections: requiredForStep,
            currentStep: currentStep?.key,
            lastError: error || null
          }
        }
      };

      console.log('📋 Face Verification Attempt Summary for Backend:', JSON.stringify(attemptSummary, null, 2));
    }
  }, [attemptCount, detectionCount, error, currentStepIndex, verificationSteps]);

  const handleClose = () => {
    console.log(`📊 Face Verification: Modal closed. Total attempts: ${attemptCount}`);
    stopDetectionRef.current();
    setIsDetecting(false);
    setDetectionCount(0);
    setError(null);
    setAttemptCount(0);
    currentStepIndexRef.current = 0;
    setCurrentStepIndex(0);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    onClose();
  };

  if (!isOpen) return null;

  // Render modal content to body using portal
  const modalContent = (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4" role="dialog" aria-modal="true"
      aria-labelledby="face-verification-title">
      {/* Backdrop - do not close modal on click */}
      <div className="absolute inset-0 bg-charcoal-deep/75" />

      <div className="relative z-10 w-full max-w-3xl rounded-overlay border border-line bg-surface text-ink shadow-pop">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h3 id="face-verification-title" className="text-base font-semibold">{t('faceVerification.title')}</h3>
            {!isLoading && <p className="mt-1 text-sm text-ink-2">{t('faceVerification.multiStepIntro')}</p>}
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            aria-label={t('close')}
            className="-m-1.5 rounded-control p-1.5 text-ink-3 hover:bg-sunken hover:text-ink disabled:opacity-50"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-3 px-5 py-16 text-ink-2" role="status">
            <Spinner />
            <span className="text-sm font-medium">{t('faceVerification.loading')}</span>
          </div>
        ) : (
          <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,1fr)_240px]">
            {/* Camera View */}
            <div className="relative overflow-hidden rounded-control border border-line bg-charcoal-deep">
              <video
                ref={videoRef}
                className="h-auto w-full"
                autoPlay
                muted
                playsInline
              />
              <canvas
                ref={canvasRef}
                className="pointer-events-none absolute left-0 top-0 h-full w-full"
              />
            </div>

            <div className="flex flex-col gap-4">
              {/* The three poses, in order */}
              <ol className="space-y-2">
                {verificationSteps.map((step, index) => {
                  const status = index < currentStepIndex ? 'completed' : index === currentStepIndex ? 'current' : 'upcoming';
                  return (
                    <li
                      key={step.key}
                      aria-current={status === 'current' ? 'step' : undefined}
                      className={`flex items-center gap-3 rounded-control border px-3 py-2.5 ${status === 'current'
                        ? 'border-brand bg-brand-soft/60'
                        : 'border-line'}`}
                    >
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] tabular-nums text-sm font-medium ${status === 'completed'
                        ? 'bg-ok text-surface'
                        : status === 'current' ? 'bg-brand text-brand-ink' : 'bg-sunken text-ink-3'}`}>
                        {status === 'completed' ? <CheckIcon className="h-4 w-4" aria-hidden="true" /> : index + 1}
                      </span>
                      <span className={`text-sm ${status === 'upcoming' ? 'text-ink-3' : 'font-semibold'}`}>
                        {status === 'current' ? stepInstruction : step.label}
                      </span>
                    </li>
                  );
                })}
              </ol>

              {/* Detection Status */}
              <div className="space-y-2 text-sm" aria-live="polite">
                {isDetecting && (
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[13px] text-ink-2">
                      <span>{t('faceVerification.detecting')}</span>
                      <span className="tabular-nums">{detectionCount}/{requiredDetectionsForCurrentStep}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-[6px] bg-sunken">
                      <div className="h-full bg-brand transition-[width]"
                        style={{ width: `${Math.min(100, (detectionCount / Math.max(1, requiredDetectionsForCurrentStep)) * 100)}%` }} />
                    </div>
                  </div>
                )}

                {error && <div className="notice notice-bad">{error}</div>}

                {detectionCount > 0 && detectionCount < requiredDetectionsForCurrentStep && !error && (
                  <div className="notice notice-ok">{t('faceVerification.faceDetected')}</div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end border-t border-line px-5 py-3.5">
          <button type="button" onClick={handleClose} disabled={isLoading} className="btn btn-outline">
            {t('faceVerification.cancel')}
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : null;
};
