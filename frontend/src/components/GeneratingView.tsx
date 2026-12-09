import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { PenHandSvg } from './PenHandSvg';

interface GeneratingViewProps {
  error: string | null;
  onRetry: () => void;
  onBackToCapture: () => void;
}

const SKETCH_STATUS_MESSAGES = [
  'Studying your features...',
  'Exaggerating the smile...',
  'Inking the outlines...',
];

export const GeneratingView: React.FC<GeneratingViewProps> = ({
  error,
  onRetry,
  onBackToCapture,
}) => {
  const [penPos, setPenPos] = useState({ x: 50, y: 46, tilt: 0 });
  const [statusIndex, setStatusIndex] = useState(0);

  useEffect(() => {
    if (error) return;
    const interval = window.setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % SKETCH_STATUS_MESSAGES.length);
    }, 1800);
    return () => window.clearInterval(interval);
  }, [error]);

  useEffect(() => {
    if (error) return;

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      const t = (now - startTime) / 1000;
      const x = 50 + Math.sin(t * 2.15) * 20 + Math.cos(t * 4.3) * 4.5;
      const y = 46 + Math.sin(t * 4.3) * 11 + Math.cos(t * 2.15) * 8;
      const dx = Math.cos(t * 2.15) * 20 * 2.15;
      const tilt = Math.max(-10, Math.min(10, dx * 0.22));
      setPenPos({ x, y, tilt });
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [error]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -14, pointerEvents: 'none' }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="col-start-1 row-start-1 flex min-h-screen w-full flex-col items-center justify-center px-4 py-8"
    >
      <div className="w-full max-w-xl">
        <div className="sketch-frame relative rounded-2xl bg-[#fffdf8] p-4 sm:p-6">
          <div className="paper-canvas-grain relative aspect-square w-full overflow-hidden rounded-xl border-2 border-stone-900">
            {/* Faint animated pencil construction guidelines */}
            <svg
              viewBox="0 0 400 400"
              className="h-full w-full text-stone-500/45"
              aria-hidden="true"
            >
              {/* Loose multi-pass hand-sketched head oval */}
              <path
                d="M 198 68 C 258 66, 294 114, 290 184 C 286 254, 248 308, 200 308 C 150 308, 112 256, 110 186 C 108 116, 144 70, 204 68"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                className="pencil-guideline"
              />
              <path
                d="M 204 72 C 254 74, 286 122, 285 186 C 284 248, 245 301, 198 303 C 154 305, 118 250, 116 184 C 114 120, 152 72, 204 72"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="8 5"
                className="pencil-guideline"
                style={{ animationDelay: '0.25s' }}
              />

              {/* Vertical & horizontal center crosshairs */}
              <line
                x1="200"
                y1="42"
                x2="200"
                y2="348"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="6 6"
                className="pencil-guideline"
                style={{ animationDelay: '0.35s' }}
              />
              <line
                x1="88"
                y1="176"
                x2="312"
                y2="176"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="6 6"
                className="pencil-guideline"
                style={{ animationDelay: '0.55s' }}
              />

              {/* Eye-socket & smile construction arcs */}
              <circle
                cx="162"
                cy="174"
                r="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeDasharray="4 5"
                className="pencil-guideline"
                style={{ animationDelay: '0.7s' }}
              />
              <circle
                cx="238"
                cy="174"
                r="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeDasharray="4 5"
                className="pencil-guideline"
                style={{ animationDelay: '0.85s' }}
              />
              <path
                d="M 152 238 Q 200 264 248 238"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                className="pencil-guideline"
                style={{ animationDelay: '1s' }}
              />

              {/* Shoulder & collar sketch arc */}
              <path
                d="M 110 364 Q 200 318 290 364"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="pencil-guideline"
                style={{ animationDelay: '1.15s' }}
              />
            </svg>

            {/* Looping sketching pen-hand */}
            {!error && (
              <div
                className="pointer-events-none absolute w-[34%]"
                style={{
                  left: `${penPos.x}%`,
                  top: `${penPos.y}%`,
                }}
              >
                <PenHandSvg tiltDeg={penPos.tilt} className="h-auto w-full" />
              </div>
            )}

            {/* Error state overlay */}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-[#fffdf8]/95 p-6 text-center"
              >
                <p className="text-lg font-extrabold text-stone-900">
                  Oops — Ink Spill!
                </p>
                <p className="mt-2 max-w-sm text-sm text-stone-700">{error}</p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onRetry}
                    className="sketch-btn inline-flex items-center gap-2 rounded-xl bg-amber-300 px-5 py-2.5 text-sm font-extrabold text-stone-950 hover:bg-amber-200"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Retry
                  </button>
                  <button
                    type="button"
                    onClick={onBackToCapture}
                    className="sketch-btn rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-stone-900 hover:bg-stone-100"
                  >
                    Back to Camera
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          <div className="mt-5 text-center">
            {error ? (
              <p className="text-lg font-extrabold text-stone-900">
                Generation paused
              </p>
            ) : (
              <div className="flex h-7 items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={statusIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="text-lg font-extrabold text-stone-900"
                  >
                    {SKETCH_STATUS_MESSAGES[statusIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            )}
            <p className="mt-1 text-sm text-stone-600">
              {error
                ? 'Check that the FastAPI backend is running on port 8000.'
                : 'Pencil construction lines are down — preparing final ink reveal'}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
