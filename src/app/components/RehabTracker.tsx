'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2 } from 'lucide-react';
import type { NormalizedLandmark, PoseLandmarker } from '@mediapipe/tasks-vision';

const WASM_PATH = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm';
const MODEL_PATH = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

type ExercisePhase = 'unknown' | 'bent' | 'extended';

function angleAtJoint(a: NormalizedLandmark, b: NormalizedLandmark, c: NormalizedLandmark) {
  const first = Math.atan2(a.y - b.y, a.x - b.x);
  const second = Math.atan2(c.y - b.y, c.x - b.x);
  let degrees = Math.abs((first - second) * (180 / Math.PI));
  if (degrees > 180) degrees = 360 - degrees;
  return degrees;
}

function chooseKneeAngle(landmarks: NormalizedLandmark[]) {
  const left = [landmarks[23], landmarks[25], landmarks[27]];
  const right = [landmarks[24], landmarks[26], landmarks[28]];
  const confidence = (points: NormalizedLandmark[]) => points.reduce((total, point) => total + (point.visibility ?? 0), 0) / points.length;
  const leftConfidence = confidence(left);
  const rightConfidence = confidence(right);

  const points = leftConfidence >= rightConfidence ? left : right;
  if (Math.max(leftConfidence, rightConfidence) >= 0.35) return angleAtJoint(points[0], points[1], points[2]);
  return null;
}

export default function RehabTracker({ recommendation }: { recommendation?: string | null }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poseLandmarkerRef = useRef<PoseLandmarker | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const phaseRef = useRef<ExercisePhase>('unknown');
  const lastRepAtRef = useRef(0);
  const repCountRef = useRef(0);
  const sessionStartedRef = useRef(false);
  const lastUiUpdateRef = useRef(0);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isLoadingModel, setIsLoadingModel] = useState(false);
  const [repCount, setRepCount] = useState(0);
  const [kneeAngle, setKneeAngle] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('Start the camera, then stand sideways with one knee visible.');

  const stopCamera = () => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    phaseRef.current = 'unknown';
    lastRepAtRef.current = 0;
    if (sessionStartedRef.current) {
      void fetch('/api/clinical-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: 'patient-demo-123', type: 'rehab_session', payload: { exercise: 'Knee extension', repetitions: repCountRef.current, recommendation: recommendation ?? null } }),
      }).catch((error) => console.error('Could not save rehab session:', error));
      sessionStartedRef.current = false;
    }
    setIsCameraActive(false);
    setKneeAngle(null);
    setFeedback('Session stopped. Your camera video stays on this device.');
  };

  useEffect(() => stopCamera, []);

  const startCamera = async () => {
    setIsLoadingModel(true);
    setFeedback('Loading the on-device pose model…');
    setRepCount(0);
    repCountRef.current = 0;
    phaseRef.current = 'unknown';

    try {
      const [{ DrawingUtils, FilesetResolver, PoseLandmarker }, stream] = await Promise.all([
        import('@mediapipe/tasks-vision'),
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }),
      ]);

      const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_PATH, delegate: 'GPU' },
        runningMode: 'VIDEO',
        numPoses: 1,
        minPoseDetectionConfidence: 0.6,
        minPosePresenceConfidence: 0.6,
        minTrackingConfidence: 0.6,
      });

      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((track) => track.stop());
        landmarker.close();
        return;
      }

      poseLandmarkerRef.current = landmarker;
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      setIsCameraActive(true);
      sessionStartedRef.current = true;
      setFeedback('Pose AI is ready. Slowly bend your knee, then straighten it to count one repetition.');

      const overlayContext = canvasRef.current?.getContext('2d');
      if (!overlayContext) {
        stream.getTracks().forEach((track) => track.stop());
        landmarker.close();
        throw new Error('Pose overlay canvas is unavailable.');
      }
      const drawingUtils = new DrawingUtils(overlayContext);
      const predict = () => {
        const activeVideo = videoRef.current;
        const canvas = canvasRef.current;
        const activeLandmarker = poseLandmarkerRef.current;
        if (!activeVideo || !canvas || !activeLandmarker || activeVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
          animationFrameRef.current = requestAnimationFrame(predict);
          return;
        }

        if (canvas.width !== activeVideo.videoWidth || canvas.height !== activeVideo.videoHeight) {
          canvas.width = activeVideo.videoWidth;
          canvas.height = activeVideo.videoHeight;
        }

        const result = activeLandmarker.detectForVideo(activeVideo, performance.now());
        const context = canvas.getContext('2d');
        context?.clearRect(0, 0, canvas.width, canvas.height);
        const landmarks = result.landmarks[0];

        if (landmarks && context) {
          drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, { color: '#2dd4bf', lineWidth: 3 });
          drawingUtils.drawLandmarks(landmarks, { color: '#ffffff', lineWidth: 1, radius: 3 });
          const angle = chooseKneeAngle(landmarks);
          const now = performance.now();

          if (angle !== null) {
            const nextPhase: ExercisePhase = angle < 120 ? 'bent' : angle > 160 ? 'extended' : phaseRef.current;
            if (nextPhase === 'extended' && phaseRef.current === 'bent' && now - lastRepAtRef.current > 700) {
              setRepCount((count) => {
                const nextCount = count + 1;
                repCountRef.current = nextCount;
                return nextCount;
              });
              lastRepAtRef.current = now;
              setFeedback('Great extension — one repetition counted.');
            } else if (nextPhase === 'bent' && phaseRef.current !== 'bent') {
              setFeedback('Good bend. Now slowly straighten your knee.');
            }
            phaseRef.current = nextPhase;

            if (now - lastUiUpdateRef.current > 120) {
              setKneeAngle(Math.round(angle));
              lastUiUpdateRef.current = now;
            }
          } else if (now - lastUiUpdateRef.current > 500) {
            setKneeAngle(null);
            setFeedback('Keep your hip, knee, and ankle in the camera frame.');
            lastUiUpdateRef.current = now;
          }
        }
        animationFrameRef.current = requestAnimationFrame(predict);
      };

      predict();
    } catch (error) {
      console.error('Could not start pose tracking:', error);
      stopCamera();
      setFeedback('Could not start pose tracking. Allow camera access and check your internet connection.');
    } finally {
      setIsLoadingModel(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800">AI Knee Extension Tracker</h3>
          <p className="text-xs text-slate-500">MediaPipe pose analysis runs locally in your browser.</p>
        </div>
        <button
          type="button"
          onClick={isCameraActive ? stopCamera : startCamera}
          disabled={isLoadingModel}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            isCameraActive ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-teal-600 hover:bg-teal-700 text-white'
          } disabled:cursor-not-allowed disabled:bg-slate-400`}
        >
          {isLoadingModel ? <Loader2 className="animate-spin" size={16} /> : isCameraActive ? 'Stop Session' : 'Start Camera AI'}
        </button>
      </div>

      {recommendation && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs text-teal-900">
          <span className="font-bold">Symptom AI recommendation:</span> {recommendation}. The tracker currently counts knee-extension repetitions; use the routine only if it is safe and appropriate for you.
        </div>
      )}

      <div className="relative aspect-video bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center">
        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover -scale-x-100" />
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover -scale-x-100 pointer-events-none" />
        {!isCameraActive && !isLoadingModel && (
          <div className="relative text-center text-slate-400 space-y-2 px-4">
            <Camera className="mx-auto h-12 w-12 text-slate-600" />
            <p className="text-sm">Start Camera AI to analyze a knee-extension exercise.</p>
          </div>
        )}

        {isCameraActive && (
          <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md text-white px-4 py-2 rounded-xl text-xs font-bold flex gap-3">
            <span className="text-emerald-400">Reps: {repCount}</span>
            <span>{kneeAngle === null ? 'Find your pose…' : `Knee: ${kneeAngle}°`}</span>
          </div>
        )}
      </div>

      <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl flex items-center gap-3">
        <CheckCircle2 className="text-teal-600 h-5 w-5 shrink-0" />
        <span className="text-xs font-medium text-teal-900">{feedback}</span>
      </div>

      <p className="text-[10px] text-slate-500">For reliable counting, keep one full leg visible from the side. This tracker is for exercise guidance, not diagnosis—stop if you feel pain and consult a qualified clinician.</p>
    </div>
  );
}
