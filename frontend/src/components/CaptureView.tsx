import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Camera, Upload } from 'lucide-react';
import { loadImageFile, normalizeTo1024Jpeg } from '../utils/image';
import { soundEngine } from '../utils/sound';

interface CaptureViewProps {
  onBack: () => void;
  onCapture: (jpegBlob: Blob) => void;
}

export const CaptureView: React.FC<CaptureViewProps> = ({ onBack, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Webcam API is unavailable in this browser. You can upload a photo instead.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 1280 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraReady(true);
      } catch {
        if (!cancelled) {
          setCameraError('Could not access webcam. Allow camera permission or upload a photo below.');
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const stopCameraTracks = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const handleTakePhoto = () => {
    if (!cameraReady || countdown !== null || busy) return;
    setCountdown(3);
  };

  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      const timer = window.setTimeout(() => {
        setCountdown((prev) => (prev !== null ? prev - 1 : null));
      }, 850);
      return () => window.clearTimeout(timer);
    }

    // countdown === 0: trigger realistic camera flash + shutter click + capture frame
    setCountdown(null);
    setFlashActive(true);
    setBusy(true);
    soundEngine.playShutterClick();

    const captureFrame = async () => {
      try {
        if (!videoRef.current) {
          throw new Error('Video element unavailable.');
        }
        const blob = await normalizeTo1024Jpeg(videoRef.current, true);
        window.setTimeout(() => {
          stopCameraTracks();
          onCapture(blob);
        }, 420);
      } catch (err) {
        setBusy(false);
        setFlashActive(false);
        setCameraError(err instanceof Error ? err.message : 'Failed to capture photo.');
      }
    };

    captureFrame();
  }, [countdown, onCapture]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setCameraError(null);
    try {
      const img = await loadImageFile(file);
      const blob = await normalizeTo1024Jpeg(img, false);
      stopCameraTracks();
      onCapture(blob);
    } catch (err) {
      setBusy(false);
      setCameraError(err instanceof Error ? err.message : 'Unable to read selected image.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 18, pointerEvents: 'none' }}
      transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
      className="col-start-1 row-start-1 flex min-h-screen w-full flex-col items-center justify-center px-4 py-8"
    >
      <div className="w-full max-w-xl">
        {/* Top bar with subtle Back to Home button */}
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              stopCameraTracks();
              onBack();
            }}
            disabled={busy || countdown !== null}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-stone-600 transition-colors hover:bg-stone-900/5 hover:text-stone-900 disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </button>
          <span className="text-xs font-bold tracking-[0.16em] text-stone-500 uppercase">
            1 : 1 Portrait Frame
          </span>
        </div>

        {/* Main paper-framed capture card */}
        <div className="sketch-frame rounded-2xl bg-[#fffdf8] p-4 sm:p-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border-2 border-stone-900 bg-stone-900">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full -scale-x-100 object-cover transition-opacity duration-300 ${
                cameraReady ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Crisp Viewfinder Overlay */}
            {cameraReady && (
              <>
                <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/25 bg-stone-950/55 px-2.5 py-1 text-[10px] font-bold tracking-[0.18em] text-amber-100 uppercase backdrop-blur-xs">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                    Viewfinder
                  </span>
                  <span className="rounded-md border border-white/20 bg-stone-950/45 px-2 py-1 font-mono text-[10px] font-semibold tracking-wider text-white/80 backdrop-blur-xs">
                    1024&times;1024
                  </span>
                </div>

                <svg
                  viewBox="0 0 400 400"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {/* Subtle rule-of-thirds hairline ticks */}
                  <g stroke="rgba(255,253,248,0.22)" strokeWidth="1">
                    <line x1="133" y1="24" x2="133" y2="376" strokeDasharray="3 7" />
                    <line x1="267" y1="24" x2="267" y2="376" strokeDasharray="3 7" />
                    <line x1="24" y1="133" x2="376" y2="133" strokeDasharray="3 7" />
                    <line x1="24" y1="267" x2="376" y2="267" strokeDasharray="3 7" />
                  </g>

                  {/* Center alignment crosshair */}
                  <g stroke="rgba(255,253,248,0.6)" strokeWidth="1.5" strokeLinecap="round">
                    <line x1="191" y1="185" x2="209" y2="185" />
                    <line x1="200" y1="176" x2="200" y2="194" />
                  </g>

                  {/* Face-framing oval guide */}
                  <ellipse
                    cx="200"
                    cy="185"
                    rx="96"
                    ry="126"
                    fill="none"
                    stroke="rgba(255,253,248,0.72)"
                    strokeWidth="2.2"
                    strokeDasharray="10 8"
                  />

                  {/* Crisp corner viewfinder L-brackets */}
                  <path
                    d="M 24 62 L 24 24 L 62 24 M 338 24 L 376 24 L 376 62 M 24 338 L 24 376 L 62 376 M 338 376 L 376 376 L 376 338"
                    fill="none"
                    stroke="rgba(255,253,248,0.9)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </>
            )}

            {/* Loading / unavailable fallback */}
            {!cameraReady && (
              <div className="paper-canvas-grain absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <Camera className="mb-3 h-10 w-10 text-stone-500" />
                <p className="max-w-xs text-sm font-medium text-stone-700">
                  {cameraError ?? 'Warming up studio webcam...'}
                </p>
              </div>
            )}

            {/* Popping spring-animated 3-2-1 countdown */}
            <AnimatePresence mode="popLayout">
              {countdown !== null && countdown > 0 && (
                <motion.div
                  key={`countdown-${countdown}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center bg-stone-950/30 backdrop-blur-[1.5px]"
                >
                  <motion.div
                    initial={{ scale: 2.2, opacity: 0, rotate: -8 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.55, opacity: 0, rotate: 6 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                    className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-stone-900 bg-amber-300 shadow-[6px_6px_0px_0px_#1e1b18]"
                  >
                    <span className="text-7xl font-black text-stone-950 select-none">
                      {countdown}
                    </span>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Realistic white camera-flash fade */}
            <AnimatePresence>
              {flashActive && (
                <motion.div
                  key="camera-flash"
                  initial={{ opacity: 0.98 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-0 bg-white"
                />
              )}
            </AnimatePresence>
          </div>

          {cameraError && cameraReady && (
            <p className="mt-3 text-center text-sm font-medium text-red-700">{cameraError}</p>
          )}

          {/* Action buttons */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleTakePhoto}
              disabled={!cameraReady || countdown !== null || busy}
              className="sketch-btn flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-300 px-5 py-3.5 text-base font-extrabold text-stone-950 hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Camera className="h-5 w-5" />
              {countdown !== null ? `Capturing in ${countdown}...` : 'Take Photo'}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={countdown !== null || busy}
              className="sketch-btn flex items-center justify-center gap-2 rounded-xl bg-[#fffdf8] px-5 py-3.5 text-base font-bold text-stone-900 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Upload className="h-5 w-5" />
              Upload Photo
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
