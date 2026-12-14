import React from "react";
import { JUPITER as C } from "../palette";
import { PlanetFrame, wavyBand } from "../parts/Planet";

// Flat cartoon Jupiter (ref: media/jupiter.png). Bands + Great Red Spot.

const BANDS: { color: string; top: number; bot: number; amp: number }[] = [
  { color: C.light, top: -110, bot: -76, amp: 3 },
  { color: C.orange, top: -62, bot: -46, amp: 4 },
  { color: C.orange, top: -38, bot: -8, amp: 4 },
  { color: C.rust, top: -30, bot: -16, amp: 3 },
  { color: C.light, top: 8, bot: 18, amp: 2 },
  { color: C.orange, top: 30, bot: 60, amp: 4 },
  { color: C.rust, top: 37, bot: 50, amp: 3 },
  { color: C.light, top: 70, bot: 80, amp: 2 },
  { color: C.orange, top: 88, bot: 110, amp: 3 },
];

const SWIRLS: { d: string; color: string }[] = [
  { d: "M -64 -24 q 8 -6 16 0 t 16 0", color: C.cream },
  { d: "M 12 -22 q 6 -5 12 0 t 12 0", color: C.cream },
  { d: "M -72 0 q 10 -5 20 0", color: C.light },
  { d: "M 30 -2 q 8 -5 16 0 t 16 0", color: C.light },
  { d: "M -50 44 q 8 -6 16 0 t 16 0", color: C.cream },
  { d: "M -20 -54 q 8 -5 16 0", color: C.cream },
];

export type JupiterProps = {
  x: number;
  y: number;
  /** diameter in px */
  size: number;
  /** band drift in local units; animate it (e.g. frame * 0.3) for a slow spin */
  spin?: number;
  rotate?: number;
};

export const Jupiter: React.FC<JupiterProps> = ({ x, y, size, spin = 0, rotate }) => {
  const shift = -(((spin % 50) + 50) % 50);
  return (
    <PlanetFrame x={x} y={y} size={size} rotate={rotate}>
      <rect x={-100} y={-100} width={200} height={200} fill={C.cream} />
      <g transform={`translate(${shift} 0)`}>
        {BANDS.map((b, i) => (
          <path key={i} d={wavyBand(b.top, b.bot, b.amp, 25, -200, 200)} fill={b.color} />
        ))}
      </g>
      {SWIRLS.map((s, i) => (
        <path
          key={i}
          d={s.d}
          fill="none"
          stroke={s.color}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      ))}
      {/* Great Red Spot */}
      <ellipse cx={40} cy={44} rx={24} ry={14} fill={C.cream} />
      <ellipse cx={40} cy={44} rx={19} ry={10.5} fill={C.spot} stroke={C.spotDark} strokeWidth={2.5} />
      <path
        d="M 40 44 m -2 0 a 4 3 0 1 1 6 1 a 8 5 0 1 1 -14 -2 a 12 7 0 0 1 22 0"
        fill="none"
        stroke={C.spotDark}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </PlanetFrame>
  );
};
