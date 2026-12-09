import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Download, RotateCcw } from 'lucide-react';
import { loadImageFromSrc } from '../utils/image';
import { soundEngine } from '../utils/sound';
import { PenHandSvg } from './PenHandSvg';

interface RevealResultViewProps {
  imageBase64: string;
  isMock: boolean;
  mode: 'REVEALING' | 'RESULT';
  revealKey: number;
  onRevealComplete: () => void;
  onReplay: () => void;
  onTakeAnother: () => void;
}

interface StrokePoint {
  x: number;
  y: number;
  cumLen: number;
}

interface InkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  kind: 'dust' | 'sparkle';
}

interface CelebrationParticle {
  id: number;
  angleDeg: number;
  distance: number;
  size: number;
  color: string;
  kind: 'star' | 'confetti';
  rotate: number;
}

const CANVAS_SIZE = 1024;
const REVEAL_DURATION_MS = 3000;
const BRUSH_RADIUS = 165;

const CELEBRATION_BURST: CelebrationParticle[] = Array.from({ length: 18 }, (_, i) => {
  const angleDeg = (i / 18) * 360 + ((i % 3) - 1) * 8;
  const distance = 190 + (i % 4) * 42;
  const colors = ['#1e1b18', '#f59e0b', '#fbbf24', '#57534e', '#e11d48'];
  return {
    id: i,
    angleDeg,
    distance,
    size: i % 2 === 0 ? 12 : 8,
    color: colors[i % colors.length],
    kind: i % 3 === 0 ? 'star' : 'confetti',
    rotate: (i * 47) % 360,
  };
});

function buildDiagonalRevealPath(): { points: StrokePoint[]; totalLength: number } {
  const rawPoints: Array<{ x: number; y: number }> = [];
  const step = 115;
  const pad = 110;

  let forward = true;
  for (let d = -pad; d <= CANVAS_SIZE * 2 + pad; d += step) {
    const xMin = Math.max(-pad, d - (CANVAS_SIZE + pad));
    const xMax = Math.min(CANVAS_SIZE + pad, d + pad);

    if (xMin > xMax) continue;

    const startX = forward ? xMin : xMax;
    const endX = forward ? xMax : xMin;
    const midX = (startX + endX) / 2;

    rawPoints.push({ x: startX, y: d - startX });
    rawPoints.push({
      x: midX + (forward ? 14 : -14),
      y: d - midX + (forward ? -10 : 10),
    });
    rawPoints.push({ x: endX, y: d - endX });

    forward = !forward;
  }

  const points: StrokePoint[] = [];
  let totalLength = 0;

  for (let i = 0; i < rawPoints.length; i++) {
    const p = rawPoints[i];
    if (i > 0) {
      const prev = rawPoints[i - 1];
      totalLength += Math.hypot(p.x - prev.x, p.y - prev.y);
    }
    points.push({ x: p.x, y: p.y, cumLen: totalLength });
  }

  return { points, totalLength };
}

function interpolatePathAtDistance(
  points: StrokePoint[],
  targetDist: number,
): { x: number; y: number; segmentIndex: number; dirX: number; dirY: number } {
  if (points.length === 0) {
    return { x: 0, y: 0, segmentIndex: 0, dirX: 1, dirY: 0 };
  }
  if (targetDist <= 0) {
    return { x: points[0].x, y: points[0].y, segmentIndex: 0, dirX: 1, dirY: 0 };
  }

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (curr.cumLen >= targetDist) {
      const segLen = Math.max(0.0001, curr.cumLen - prev.cumLen);
      const ratio = (targetDist - prev.cumLen) / segLen;
      const x = prev.x + (curr.x - prev.x) * ratio;
      const y = prev.y + (curr.y - prev.y) * ratio;
      return {
        x,
        y,
        segmentIndex: i,
        dirX: (curr.x - prev.x) / segLen,
        dirY: (curr.y - prev.y) / segLen,
      };
    }
  }

  const last = points[points.length - 1];
  return { x: last.x, y: last.y, segmentIndex: points.length - 1, dirX: 1, dirY: 0 };
}

export const RevealResultView: React.FC<RevealResultViewProps> = ({
  imageBase64,
  isMock,
  mode,
  revealKey,
  onRevealComplete,
  onReplay,
  onTakeAnother,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [penTip, setPenTip] = useState<{ x: number; y: number; tilt: number }>({
    x: 120,
    y: 120,
    tilt: 0,
  });

  const revealPath = useMemo(() => buildDiagonalRevealPath(), []);

  useEffect(() => {
    let active = true;
    loadImageFromSrc(imageBase64)
      .then((img) => {
        if (active) setLoadedImage(img);
      })
      .catch(() => {
        // Fallback handled if image fails
      });
    return () => {
      active = false;
    };
  }, [imageBase64]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const particleCanvas = particleCanvasRef.current;
    if (!canvas || !loadedImage) return;

    const ctx = canvas.getContext('2d');
    const pCtx = particleCanvas?.getContext('2d') ?? null;
    if (!ctx) return;

    if (mode === 'RESULT') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.drawImage(loadedImage, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
      pCtx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      soundEngine.stopPencilScratch();
      return;
    }

    if (!maskCanvasRef.current) {
      const offscreen = document.createElement('canvas');
      offscreen.width = CANVAS_SIZE;
      offscreen.height = CANVAS_SIZE;
      maskCanvasRef.current = offscreen;
    }
    const maskCanvas = maskCanvasRef.current;
    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;

    maskCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    pCtx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const stopScratch = soundEngine.startPencilScratch();

    let rafId = 0;
    const startTime = performance.now();
    let prevTime = startTime;
    let smoothedTilt = 0;
    const particles: InkParticle[] = [];

    const drawFrame = (now: number) => {
      const dtMs = Math.min(48, Math.max(8, now - prevTime));
      prevTime = now;

      const elapsed = now - startTime;
      const linearT = Math.min(1, elapsed / REVEAL_DURATION_MS);
      const easedT = 1 - Math.pow(1 - linearT, 1.35);

      const targetDist = easedT * revealPath.totalLength;
      const tip = interpolatePathAtDistance(revealPath.points, targetDist);

      // Organic damped wrist rotation/tilt driven by stroke movement direction
      const targetTilt = Math.max(
        -15,
        Math.min(
          15,
          tip.dirX * 11 + tip.dirY * 4.5 + Math.sin(elapsed * 0.018) * 2.4,
        ),
      );
      smoothedTilt += (targetTilt - smoothedTilt) * 0.24;

      const clampedX = Math.max(0, Math.min(CANVAS_SIZE, tip.x));
      const clampedY = Math.max(0, Math.min(CANVAS_SIZE, tip.y));

      setPenTip({
        x: clampedX,
        y: clampedY,
        tilt: smoothedTilt,
      });

      // Spawn short-lived graphite-dust & ink-sparkle particles trailing from nib
      if (linearT < 0.99 && clampedX > 0 && clampedX < CANVAS_SIZE && clampedY > 0 && clampedY < CANVAS_SIZE) {
        const spawnCount = Math.random() < 0.45 ? 3 : 2;
        for (let i = 0; i < spawnCount; i++) {
          const jitterAngle = (Math.random() - 0.5) * 2.2;
          const speed = 0.09 + Math.random() * 0.18;
          particles.push({
            x: clampedX + (Math.random() - 0.5) * 10,
            y: clampedY + (Math.random() - 0.5) * 10,
            vx: (-tip.dirX * 0.14 + Math.cos(jitterAngle) * speed) * dtMs * 0.12,
            vy: (-tip.dirY * 0.14 + Math.sin(jitterAngle) * speed - 0.04) * dtMs * 0.12,
            size: Math.random() < 0.28 ? 4.5 + Math.random() * 3.5 : 2 + Math.random() * 2.4,
            life: 0,
            maxLife: 240 + Math.random() * 190,
            kind: Math.random() < 0.24 ? 'sparkle' : 'dust',
          });
        }
      }

      // Update & render trailing particles on particle canvas
      if (pCtx) {
        pCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dtMs;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.03;

          const alpha = Math.max(0, 1 - p.life / p.maxLife);
          pCtx.save();
          if (p.kind === 'sparkle') {
            pCtx.fillStyle = `rgba(217, 119, 6, ${alpha * 0.85})`;
            pCtx.translate(p.x, p.y);
            pCtx.beginPath();
            const r = p.size * (0.7 + 0.3 * alpha);
            pCtx.moveTo(0, -r);
            pCtx.lineTo(r * 0.32, -r * 0.32);
            pCtx.lineTo(r, 0);
            pCtx.lineTo(r * 0.32, r * 0.32);
            pCtx.lineTo(0, r);
            pCtx.lineTo(-r * 0.32, r * 0.32);
            pCtx.lineTo(-r, 0);
            pCtx.lineTo(-r * 0.32, -r * 0.32);
            pCtx.closePath();
            pCtx.fill();
          } else {
            pCtx.fillStyle = `rgba(28, 25, 23, ${alpha * 0.65})`;
            pCtx.beginPath();
            pCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            pCtx.fill();
          }
          pCtx.restore();
        }
      }

      // Draw cumulative reveal mask
      maskCtx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      maskCtx.save();
      maskCtx.lineCap = 'round';
      maskCtx.lineJoin = 'round';
      maskCtx.lineWidth = BRUSH_RADIUS;
      maskCtx.strokeStyle = '#000000';
      maskCtx.beginPath();

      const pts = revealPath.points;
      if (pts.length > 0) {
        maskCtx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < tip.segmentIndex; i++) {
          maskCtx.lineTo(pts[i].x, pts[i].y);
        }
        maskCtx.lineTo(tip.x, tip.y);
      }
      maskCtx.stroke();
      maskCtx.restore();

      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(maskCanvas, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.drawImage(loadedImage, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.globalCompositeOperation = 'source-over';

      if (linearT < 1) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        ctx.drawImage(loadedImage, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
        pCtx?.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        stopScratch();
        onRevealComplete();
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
      stopScratch();
    };
  }, [loadedImage, mode, revealKey, revealPath, onRevealComplete]);

  const handleDownload = () => {
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = CANVAS_SIZE;
    exportCanvas.height = CANVAS_SIZE;
    const ctx = exportCanvas.getContext('2d');
    if (ctx && loadedImage) {
      ctx.fillStyle = '#fffdf8';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(loadedImage, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
      ctx.globalCompositeOperation = 'source-over';
    }

    const dataUrl = loadedImage ? exportCanvas.toDataURL('image/png') : imageBase64;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `caricature-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -14, pointerEvents: 'none' }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="col-start-1 row-start-1 relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-8"
    >
      {/* Celebratory confetti & ink-star burst when RESULT completes */}
      <AnimatePresence>
        {mode === 'RESULT' && (
          <div
            key={`burst-${revealKey}`}
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
            aria-hidden="true"
          >
            {CELEBRATION_BURST.map((item) => {
              const rad = (item.angleDeg * Math.PI) / 180;
              const tx = Math.cos(rad) * item.distance;
              const ty = Math.sin(rad) * item.distance;
              return (
                <motion.div
                  key={item.id}
                  initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
                  animate={{
                    x: tx,
                    y: ty,
                    scale: [0.4, 1.15, 0.7],
                    opacity: [0, 1, 0],
                    rotate: item.rotate,
                  }}
                  transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute"
                >
                  {item.kind === 'star' ? (
                    <svg
                      width={item.size * 1.4}
                      height={item.size * 1.4}
                      viewBox="0 0 24 24"
                      fill={item.color}
                    >
                      <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
                    </svg>
                  ) : (
                    <span
                      className="block rounded-[2px]"
                      style={{
                        width: item.size,
                        height: item.size * 0.55,
                        backgroundColor: item.color,
                      }}
                    />
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      <div className="relative z-10 w-full max-w-xl">
        <div className="mb-3 flex items-center justify-between px-1">
          <AnimatePresence mode="wait">
            <motion.span
              key={mode}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="text-xs font-bold tracking-[0.16em] text-stone-600 uppercase"
            >
              {mode === 'REVEALING' ? 'Inking Portrait...' : 'Finished Caricature'}
            </motion.span>
          </AnimatePresence>
          {isMock && (
            <span className="rounded-full border border-stone-800/20 bg-[#fffdf8] px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
              Mock Mode
            </span>
          )}
        </div>

        {/* Framed sketchbook card with subtle lift & taped corners in RESULT */}
        <motion.div
          animate={
            mode === 'RESULT'
              ? { scale: 1, rotate: -0.4 }
              : { scale: 0.995, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="sketch-frame relative rounded-2xl bg-[#fffdf8] p-4 sm:p-6"
        >
          {/* Taped-corner masking tape strips on RESULT */}
          <AnimatePresence>
            {mode === 'RESULT' && (
              <>
                <motion.div
                  key="tape-left"
                  initial={{ opacity: 0, scale: 1.25, y: -6 }}
                  animate={{ opacity: 0.92, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 20, delay: 0.05 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-5 z-20 h-5 w-14 -rotate-12 rounded-[2px] border border-amber-900/20 bg-amber-200/80 shadow-xs"
                />
                <motion.div
                  key="tape-right"
                  initial={{ opacity: 0, scale: 1.25, y: -6 }}
                  animate={{ opacity: 0.92, scale: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 340, damping: 20, delay: 0.12 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 right-5 z-20 h-5 w-14 rotate-12 rounded-[2px] border border-amber-900/20 bg-amber-200/80 shadow-xs"
                />
              </>
            )}
          </AnimatePresence>

          <div className="paper-canvas-grain relative aspect-square w-full overflow-hidden rounded-xl border-2 border-stone-900">
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              className="h-full w-full mix-blend-multiply"
            />

            {/* Graphite-dust & ink-sparkle particle layer */}
            <canvas
              ref={particleCanvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />

            {/* Pen-hand SVG smoothly enters/exits around the REVEALING phase */}
            <AnimatePresence>
              {mode === 'REVEALING' && (
                <motion.div
                  key="reveal-pen-hand"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92, y: -14 }}
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="pointer-events-none absolute w-[34%]"
                  style={{
                    left: `${(penTip.x / CANVAS_SIZE) * 100}%`,
                    top: `${(penTip.y / CANVAS_SIZE) * 100}%`,
                  }}
                >
                  <PenHandSvg tiltDeg={penTip.tilt} className="h-auto w-full" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Result action bar */}
          <motion.div
            animate={{
              opacity: mode === 'RESULT' ? 1 : 0.45,
              y: mode === 'RESULT' ? 0 : 4,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <button
              type="button"
              onClick={onReplay}
              disabled={mode === 'REVEALING'}
              className="sketch-btn flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#fffdf8] px-4 py-3 text-sm font-bold text-stone-900 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" />
              Replay Drawing
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={mode === 'REVEALING'}
              className="sketch-btn flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#fffdf8] px-4 py-3 text-sm font-bold text-stone-900 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </button>

            <button
              type="button"
              onClick={onTakeAnother}
              disabled={mode === 'REVEALING'}
              className="sketch-btn flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-300 px-4 py-3 text-sm font-extrabold text-stone-950 hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Camera className="h-4 w-4" />
              Take Another
            </button>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};
