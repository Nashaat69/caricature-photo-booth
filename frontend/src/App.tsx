import { useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { CaptureView } from './components/CaptureView';
import { GeneratingView } from './components/GeneratingView';
import { RevealResultView } from './components/RevealResultView';
import { ScreensaverView } from './components/ScreensaverView';
import type { BoothState, GenerateResponse } from './types';
import { soundEngine } from './utils/sound';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export function App() {
  const [boothState, setBoothState] = useState<BoothState>('IDLE');
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [resultImage, setResultImage] = useState<string>('');
  const [isMockResult, setIsMockResult] = useState<boolean>(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [revealKey, setRevealKey] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const requestCaricature = useCallback(async (jpegBlob: Blob) => {
    setCapturedBlob(jpegBlob);
    setGenerateError(null);
    setBoothState('GENERATING');

    const formData = new FormData();
    formData.append('image', jpegBlob, 'portrait.jpg');

    try {
      const response = await fetch(`${API_BASE_URL}/api/generate`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let message = `Server error (${response.status})`;
        try {
          const errBody = (await response.json()) as { detail?: string };
          if (errBody.detail) message = errBody.detail;
        } catch {
          // Use generic status message
        }
        throw new Error(message);
      }

      const data = (await response.json()) as GenerateResponse;
      if (!data.image_base64) {
        throw new Error('Backend response did not include an image.');
      }

      setResultImage(data.image_base64);
      setIsMockResult(Boolean(data.mock));
      setRevealKey((prev) => prev + 1);
      setBoothState('REVEALING');
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Failed to generate caricature.',
      );
    }
  }, []);

  const handleRevealComplete = useCallback(() => {
    setBoothState('RESULT');
  }, []);

  const handleReplay = useCallback(() => {
    setRevealKey((prev) => prev + 1);
    setBoothState('REVEALING');
  }, []);

  const handleTakeAnother = useCallback(() => {
    soundEngine.stopPencilScratch();
    setResultImage('');
    setCapturedBlob(null);
    setGenerateError(null);
    setBoothState('CAPTURE');
  }, []);

  return (
    <main className="paper-grain relative min-h-screen w-full overflow-x-hidden text-stone-900">
      {/* Subtle top-right sound mute/unmute toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleMute();
        }}
        aria-label={muted ? 'Unmute studio sound effects' : 'Mute studio sound effects'}
        title={muted ? 'Unmute sound effects' : 'Mute sound effects'}
        className="sketch-btn fixed top-4 right-4 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#fffdf8]/95 text-stone-800 hover:bg-amber-100 sm:top-6 sm:right-6"
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      <div className="grid min-h-screen w-full">
        <AnimatePresence initial={false}>
          {boothState === 'IDLE' && (
            <ScreensaverView
              key="idle"
              onStart={() =>
                setBoothState((prev) => (prev === 'IDLE' ? 'CAPTURE' : prev))
              }
            />
          )}

          {boothState === 'CAPTURE' && (
            <CaptureView
              key="capture"
              onBack={() =>
                setBoothState((prev) => (prev === 'CAPTURE' ? 'IDLE' : prev))
              }
              onCapture={requestCaricature}
            />
          )}

          {boothState === 'GENERATING' && (
            <GeneratingView
              key="generating"
              error={generateError}
              onRetry={() => {
                if (capturedBlob) {
                  requestCaricature(capturedBlob);
                } else {
                  setBoothState('CAPTURE');
                }
              }}
              onBackToCapture={() => {
                setGenerateError(null);
                setBoothState('CAPTURE');
              }}
            />
          )}

          {(boothState === 'REVEALING' || boothState === 'RESULT') && resultImage && (
            <RevealResultView
              key="artwork-stage"
              imageBase64={resultImage}
              isMock={isMockResult}
              mode={boothState}
              revealKey={revealKey}
              onRevealComplete={handleRevealComplete}
              onReplay={handleReplay}
              onTakeAnother={handleTakeAnother}
            />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

export default App;
