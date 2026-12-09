import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface ScreensaverViewProps {
  onStart: () => void;
}

interface PolaroidCardConfig {
  id: string;
  label: string;
  positionClass: string;
  baseRotate: number;
  driftY: number;
  driftX: number;
  duration: number;
  delay: number;
  portrait: React.ReactNode;
}

const SAMPLE_CARDS: PolaroidCardConfig[] = [
  {
    id: 'glasses',
    label: 'INK #01',
    positionClass: 'top-8 left-6 sm:top-12 sm:left-14 lg:left-24',
    baseRotate: -8,
    driftY: -12,
    driftX: 6,
    duration: 6.4,
    delay: 0,
    portrait: (
      <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
        <path d="M 42 146 C 48 126, 112 126, 118 146" fill="none" stroke="#181614" strokeWidth="3.8" strokeLinecap="round" />
        <path d="M 70 116 L 69 130 M 90 116 L 91 130" fill="none" stroke="#181614" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M 38 68 C 25 63, 25 94, 40 90" fill="none" stroke="#181614" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M 122 68 C 135 63, 135 94, 120 90" fill="none" stroke="#181614" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M 43 62 C 41 30, 119 30, 117 62 C 123 92, 110 119, 80 119 C 50 119, 37 92, 43 62 Z" fill="#fff" stroke="#181614" strokeWidth="3.8" />
        <path d="M 52 38 C 50 18, 78 16, 80 30 C 88 12, 114 20, 108 38" fill="none" stroke="#181614" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="62" cy="67" r="13" fill="none" stroke="#181614" strokeWidth="3.4" />
        <circle cx="98" cy="67" r="13" fill="none" stroke="#181614" strokeWidth="3.4" />
        <path d="M 75 67 Q 80 62 85 67" fill="none" stroke="#181614" strokeWidth="3" />
        <circle cx="62" cy="67" r="3.8" fill="#181614" />
        <circle cx="98" cy="67" r="3.8" fill="#181614" />
        <path d="M 77 72 C 71 84, 88 86, 84 76" fill="none" stroke="#181614" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M 56 94 Q 80 112 104 94" fill="none" stroke="#181614" strokeWidth="3.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'beret',
    label: 'INK #02',
    positionClass: 'top-10 right-6 sm:top-14 sm:right-14 lg:right-24',
    baseRotate: 7,
    driftY: 11,
    driftX: -7,
    duration: 7.1,
    delay: 0.6,
    portrait: (
      <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
        <path d="M 44 146 C 50 128, 110 128, 116 146" fill="none" stroke="#181614" strokeWidth="3.8" strokeLinecap="round" />
        {/* Beret */}
        <path d="M 38 44 C 34 22, 118 16, 126 42 C 102 48, 56 49, 38 44 Z" fill="#181614" />
        <path d="M 78 22 L 82 14" stroke="#181614" strokeWidth="3.5" strokeLinecap="round" />
        {/* Long caricature jaw */}
        <path d="M 46 50 C 44 36, 116 36, 114 50 C 118 86, 108 122, 80 122 C 52 122, 42 86, 46 50 Z" fill="#fff" stroke="#181614" strokeWidth="3.8" />
        <path d="M 54 64 Q 64 56 73 65 M 87 63 Q 97 54 107 64" fill="none" stroke="#181614" strokeWidth="3.4" strokeLinecap="round" />
        <ellipse cx="64" cy="74" rx="5.5" ry="6.5" fill="#181614" />
        <ellipse cx="96" cy="74" rx="5.5" ry="6.5" fill="#181614" />
        <path d="M 80 73 L 76 91 Q 83 95 87 89" fill="none" stroke="#181614" strokeWidth="3.2" strokeLinecap="round" />
        {/* Curled mustache */}
        <path d="M 80 99 C 70 92, 56 106, 48 96 C 54 110, 72 108, 80 102 C 88 108, 106 110, 112 96 C 104 106, 90 92, 80 99 Z" fill="#181614" />
      </svg>
    ),
  },
  {
    id: 'curly',
    label: 'INK #03',
    positionClass: 'bottom-8 left-8 hidden sm:block lg:bottom-14 lg:left-24',
    baseRotate: 5.5,
    driftY: -10,
    driftX: -5,
    duration: 6.8,
    delay: 1.1,
    portrait: (
      <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
        {/* Big fluffy curls */}
        <path d="M 38 78 C 24 62, 34 36, 52 36 C 58 20, 86 18, 94 32 C 114 22, 134 42, 122 64 C 134 78, 124 98, 112 96" fill="none" stroke="#181614" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M 46 62 C 44 102, 56 122, 80 122 C 104 122, 116 102, 114 62" fill="#fff" stroke="#181614" strokeWidth="3.8" strokeLinecap="round" />
        {/* Wink + big eye */}
        <circle cx="64" cy="74" r="6" fill="#181614" />
        <circle cx="62" cy="72" r="2" fill="#fff" />
        <path d="M 88 74 Q 97 66 106 74" fill="none" stroke="#181614" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M 78 79 C 72 90, 86 92, 83 84" fill="none" stroke="#181614" strokeWidth="3" strokeLinecap="round" />
        {/* Huge laughing mouth */}
        <path d="M 56 98 Q 80 118 104 98 Z" fill="#181614" stroke="#181614" strokeWidth="3" strokeLinejoin="round" />
        <path d="M 62 101 Q 80 105 98 101" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <path d="M 46 146 C 52 128, 108 128, 114 146" fill="none" stroke="#181614" strokeWidth="3.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'spiky',
    label: 'INK #04',
    positionClass: 'bottom-8 right-8 hidden sm:block lg:bottom-14 lg:right-24',
    baseRotate: -6,
    driftY: 12,
    driftX: 6,
    duration: 7.4,
    delay: 0.4,
    portrait: (
      <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
        <path d="M 44 146 C 50 128, 110 128, 116 146" fill="none" stroke="#181614" strokeWidth="3.8" strokeLinecap="round" />
        {/* Bowtie */}
        <polygon points="80,132 62,124 62,140" fill="none" stroke="#181614" strokeWidth="3" strokeLinejoin="round" />
        <polygon points="80,132 98,124 98,140" fill="none" stroke="#181614" strokeWidth="3" strokeLinejoin="round" />
        {/* Head */}
        <path d="M 46 66 C 44 104, 58 122, 80 122 C 102 122, 116 104, 114 66" fill="#fff" stroke="#181614" strokeWidth="3.8" strokeLinecap="round" />
        {/* Spiky hair */}
        <path d="M 44 64 L 38 44 L 56 50 L 66 24 L 80 44 L 96 22 L 104 48 L 122 40 L 115 64" fill="none" stroke="#181614" strokeWidth="3.6" strokeLinejoin="round" />
        {/* Wide expressive eyes */}
        <circle cx="64" cy="74" r="9" fill="#fff" stroke="#181614" strokeWidth="3.2" />
        <circle cx="96" cy="74" r="9" fill="#fff" stroke="#181614" strokeWidth="3.2" />
        <circle cx="65" cy="74" r="3.5" fill="#181614" />
        <circle cx="95" cy="74" r="3.5" fill="#181614" />
        <path d="M 79 80 C 74 91, 88 92, 83 84" fill="none" stroke="#181614" strokeWidth="3" strokeLinecap="round" />
        <path d="M 58 100 Q 80 112 102 100" fill="none" stroke="#181614" strokeWidth="3.6" strokeLinecap="round" />
      </svg>
    ),
  },
];

export const ScreensaverView: React.FC<ScreensaverViewProps> = ({ onStart }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space' || event.key === ' ') {
        event.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStart]);

  return (
    <motion.div
      role="button"
      tabIndex={0}
      onClick={onStart}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onStart();
      }}
      aria-label="Start Caricature Photo Booth"
      initial={{ opacity: 0, scale: 0.97, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.035, y: -20, pointerEvents: 'none' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="col-start-1 row-start-1 relative flex min-h-screen w-full cursor-pointer flex-col items-center justify-center overflow-hidden px-6 py-12 focus:outline-none"
    >
      {/* Sketch-pad red/terracotta vertical margin rule & framing border */}
      <div
        className="pointer-events-none absolute inset-y-0 left-7 w-px bg-rose-500/25 sm:left-14"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-4 rounded-2xl border-2 border-stone-800/15 sm:inset-7"
        aria-hidden="true"
      />

      {/* Continuously self-drawing SVG ink flourishes */}
      <svg
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full text-stone-800/40"
        aria-hidden="true"
      >
        {/* Top-center looping swirl */}
        <path
          d="M 430 85 C 475 35, 555 55, 535 105 C 515 150, 465 120, 495 82 C 525 45, 625 45, 680 92"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          className="doodle-stroke"
          style={{ '--dash': 490, '--dur': '7.6s', '--delay': '0s' } as React.CSSProperties}
        />

        {/* Hand-drawn camera icon */}
        <g transform="translate(860 190) rotate(11)">
          <path
            d="M 18 42 L 50 42 L 64 20 L 116 20 L 130 42 L 162 42 C 172 42 178 49 178 58 L 178 134 C 178 144 172 150 162 150 L 18 150 C 9 150 2 144 2 134 L 2 58 C 2 49 9 42 18 42 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
            className="doodle-stroke"
            style={{ '--dash': 580, '--dur': '8.4s', '--delay': '0.8s' } as React.CSSProperties}
          />
          <circle
            cx="90"
            cy="96"
            r="31"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            className="doodle-stroke"
            style={{ '--dash': 200, '--dur': '6.4s', '--delay': '1.5s' } as React.CSSProperties}
          />
          <circle
            cx="148"
            cy="64"
            r="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            className="doodle-stroke"
            style={{ '--dash': 42, '--dur': '5.2s', '--delay': '2s' } as React.CSSProperties}
          />
        </g>

        {/* Left artist pencil stroke */}
        <g transform="translate(135 390) rotate(-14)">
          <path
            d="M 0 34 L 30 16 L 154 16 L 166 34 L 154 52 L 30 52 Z M 30 16 L 30 52 M 136 16 L 136 52"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
            className="doodle-stroke"
            style={{ '--dash': 440, '--dur': '7.2s', '--delay': '1.1s' } as React.CSSProperties}
          />
          <path
            d="M -42 36 Q -22 24 -8 34"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="doodle-stroke"
            style={{ '--dash': 60, '--dur': '5.4s', '--delay': '1.6s' } as React.CSSProperties}
          />
        </g>

        {/* 5-point sketch star */}
        <path
          d="M 790 610 L 804 646 L 842 649 L 813 674 L 823 712 L 790 690 L 757 712 L 767 674 L 738 649 L 776 646 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
          className="doodle-stroke"
          style={{ '--dash': 380, '--dur': '6.8s', '--delay': '0.4s' } as React.CSSProperties}
        />

        {/* Ink sparkle & squiggle */}
        <path
          d="M 320 595 Q 328 625 358 633 Q 328 641 320 671 Q 312 641 282 633 Q 312 625 320 595 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
          className="doodle-stroke"
          style={{ '--dash': 260, '--dur': '5.9s', '--delay': '1.8s' } as React.CSSProperties}
        />
        <path
          d="M 460 705 Q 495 675 530 705 T 600 705 T 670 705"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          className="doodle-stroke"
          style={{ '--dash': 290, '--dur': '6.2s', '--delay': '2.1s' } as React.CSSProperties}
        />
        <path
          d="M 275 185 C 315 155, 365 200, 330 240 C 300 272, 255 235, 285 205"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="doodle-stroke"
          style={{ '--dash': 280, '--dur': '7s', '--delay': '2.4s' } as React.CSSProperties}
        />
      </svg>

      {/* 4 floating, tilted sample caricature Polaroid/sketch cards */}
      {SAMPLE_CARDS.map((card) => (
        <motion.div
          key={card.id}
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.9, rotate: card.baseRotate }}
          animate={{
            opacity: 0.94,
            scale: 1,
            y: [0, card.driftY, 0],
            x: [0, card.driftX, 0],
            rotate: [card.baseRotate, card.baseRotate + 2.4, card.baseRotate],
          }}
          transition={{
            opacity: { duration: 0.5, delay: card.delay * 0.25 },
            scale: { duration: 0.5, delay: card.delay * 0.25 },
            y: { duration: card.duration, repeat: Infinity, ease: 'easeInOut', delay: card.delay },
            x: { duration: card.duration * 1.15, repeat: Infinity, ease: 'easeInOut', delay: card.delay },
            rotate: { duration: card.duration * 1.1, repeat: Infinity, ease: 'easeInOut', delay: card.delay },
          }}
          className={`polaroid-card pointer-events-none absolute z-0 w-28 rounded-lg bg-[#fffdf8] p-2 pb-2.5 sm:w-36 sm:p-2.5 sm:pb-3 ${card.positionClass}`}
        >
          {/* Masking tape accent */}
          <div className="mx-auto -mt-4 mb-1.5 h-3 w-10 -rotate-2 rounded-[2px] border border-amber-900/15 bg-amber-200/75 shadow-xs" />
          <div className="aspect-square w-full overflow-hidden rounded border border-stone-300 bg-white p-1">
            {card.portrait}
          </div>
          <p className="mt-1.5 text-center text-[9px] font-bold tracking-[0.2em] text-stone-500 uppercase sm:text-[10px]">
            {card.label}
          </p>
        </motion.div>
      ))}

      {/* Center hero card/composition */}
      <div className="relative z-10 flex max-w-lg flex-col items-center rounded-3xl border-2 border-stone-900/15 bg-[#fffdf8]/80 px-7 py-9 text-center shadow-[0_20px_50px_-20px_rgba(34,24,12,0.18)] backdrop-blur-[2px] sm:px-11 sm:py-11">
        <div className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border border-stone-900/25 bg-[#f8f1e3] px-3.5 py-1 text-xs font-bold tracking-[0.16em] text-stone-700 uppercase">
          <Sparkles className="h-3.5 w-3.5 text-amber-700" />
          Artist&apos;s Sketchbook Studio
        </div>

        <h1 className="text-4xl font-black tracking-tight text-stone-900 sm:text-5xl">
          Caricature Photo Booth
        </h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-stone-700 sm:text-lg">
          Strike a pose and watch our ink artist exaggerate your features live on textured paper.
        </p>

        {/* Tactile hand-drawn ink button with hover lift and pulsing sketch outline */}
        <div className="relative mt-9 inline-flex items-center justify-center">
          {/* Pulsing hand-drawn SVG sketch outline aligned evenly around button + ink shadow */}
          <svg
            viewBox="0 0 260 100"
            preserveAspectRatio="none"
            className="sketch-pulse-ring pointer-events-none absolute -top-3 -left-3 h-[calc(100%+29px)] w-[calc(100%+29px)] text-stone-900"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 16 4 C 82 2, 182 2, 244 4 C 254 5, 257 12, 257 22 C 258 42, 258 58, 257 78 C 257 88, 253 95, 243 96 C 180 98, 80 98, 17 96 C 7 95, 3 88, 3 78 C 2 58, 2 42, 3 22 C 3 12, 7 5, 16 4 Z"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeDasharray="9 6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStart();
            }}
            whileHover={{ y: -3, x: -1.5, scale: 1.02 }}
            whileTap={{ y: 2, x: 2, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className="relative inline-flex items-center gap-3 rounded-xl border-[2.5px] border-stone-900 bg-amber-300 px-9 py-4 text-lg font-extrabold tracking-wide text-stone-950 shadow-[5px_5px_0px_0px_#1e1b18] transition-colors hover:bg-amber-200 focus:outline-none"
          >
            <span>Start Booth</span>
            <span aria-hidden="true" className="text-xl leading-none">
              &rarr;
            </span>
          </motion.button>
        </div>

        <p className="mt-6 text-xs font-semibold tracking-[0.16em] text-stone-500 uppercase">
          Click anywhere or press Space to begin
        </p>
      </div>
    </motion.div>
  );
};
