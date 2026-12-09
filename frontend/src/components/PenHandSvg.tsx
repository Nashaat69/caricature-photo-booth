import React from 'react';

interface PenHandSvgProps {
  /** Additional rotation in degrees around the marker tip (0, 0). */
  tiltDeg?: number;
  className?: string;
}

/**
 * Clean inline SVG of an artist's hand gripping a black felt-tip marker.
 * The viewBox uses `0 -220 220 220` so the exact marker nib tip sits at `(0, 0)`
 * (the bottom-left corner of the SVG element). Applying `translate(0%, -100%)`
 * anchors the nib pixel-accurately to the wrapper's `(left, top)` coordinate.
 */
export const PenHandSvg: React.FC<PenHandSvgProps> = ({
  tiltDeg = 0,
  className = '',
}) => {
  return (
    <svg
      viewBox="0 -220 220 220"
      className={`pointer-events-none select-none overflow-visible drop-shadow-[0_8px_10px_rgba(0,0,0,0.22)] ${className}`}
      style={{
        transform: `translate(0%, -100%) rotate(${tiltDeg}deg)`,
        transformOrigin: '0% 100%',
      }}
      aria-hidden="true"
    >
      {/* Felt-tip nib precisely anchored at (0, 0) */}
      <path
        d="M 0 0 L 11 -21 L 21 -11 Z"
        fill="#141414"
        stroke="#141414"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Marker collar */}
      <path
        d="M 11 -21 L 25 -37 L 37 -25 L 21 -11 Z"
        fill="#3a3632"
        stroke="#181614"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Marker barrel extending up-right */}
      <path
        d="M 25 -37 L 122 -148 C 127 -153 135 -153 141 -147 L 147 -141 C 153 -135 153 -127 148 -122 L 37 -25 Z"
        fill="#f6f1e7"
        stroke="#181614"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Marker accent stripe */}
      <path
        d="M 48 -58 L 114 -132 L 124 -122 L 58 -48 Z"
        fill="#1e1b18"
      />

      {/* Index finger wrapping over the barrel */}
      <path
        d="M 56 -56 C 46 -78 58 -102 82 -106 L 118 -110 C 130 -111 138 -102 135 -90 C 132 -78 118 -73 102 -71 L 78 -67 Z"
        fill="#f3ccb0"
        stroke="#181614"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Fingernail detail */}
      <path
        d="M 62 -77 C 63 -84 71 -87 78 -84 C 79 -78 73 -73 65 -74 Z"
        fill="#fae6d6"
        stroke="#181614"
        strokeWidth="1.4"
      />

      {/* Thumb pressing from the side */}
      <path
        d="M 60 -42 C 74 -30 98 -32 116 -46 L 142 -66 C 150 -73 150 -86 140 -92 C 130 -98 118 -93 108 -84 L 84 -64 C 72 -55 62 -52 60 -42 Z"
        fill="#f7d7be"
        stroke="#181614"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Curled middle & ring fingers underneath */}
      <path
        d="M 88 -40 C 102 -26 125 -24 142 -36 L 160 -50 C 166 -55 166 -66 158 -72 C 149 -78 136 -74 126 -66 L 106 -52 Z"
        fill="#eab896"
        stroke="#181614"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M 110 -24 C 122 -14 141 -14 155 -24 L 168 -34 C 174 -39 173 -48 166 -54 C 158 -60 147 -57 139 -50 L 124 -38 Z"
        fill="#e1a983"
        stroke="#181614"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Palm & wrist extending to top-right */}
      <path
        d="M 122 -106 C 144 -124 176 -138 206 -146 L 220 -82 C 194 -64 172 -48 154 -34 C 142 -48 134 -68 122 -106 Z"
        fill="#f5cfb3"
        stroke="#181614"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Crisp dark sleeve cuff */}
      <path
        d="M 188 -154 L 226 -166 L 236 -76 L 204 -66 Z"
        fill="#272421"
        stroke="#181614"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M 193 -138 L 225 -148"
        stroke="#f9f3e8"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
};
