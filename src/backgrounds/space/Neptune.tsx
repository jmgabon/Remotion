import React from "react";
import { NEPTUNE as C } from "../palette";
import { PlanetFrame, wavyBand } from "../parts/Planet";

// Flat cartoon Neptune (EP002): soft blue bands, Great Dark Spot with its white
// companion cloud, a few white wind streaks. Same frame as Jupiter.

const BANDS: { color: string; top: number; bot: number; amp: number }[] = [
  { color: C.deep, top: -110, bot: -72, amp: 3 },
  { color: C.light, top: -50, bot: -40, amp: 2 },
  { color: C.deep, top: -18, bot: 6, amp: 3 },
  { color: C.light, top: 26, bot: 34, amp: 2 },
  { color: C.deep, top: 66, bot: 110, amp: 3 },
];

const STREAKS: string[] = [
  "M -70 -60 h 34",
  "M 10 -32 h 46",
  "M -60 18 h 28",
  "M 20 50 h 40",
  "M -40 80 h 30",
];

export type NeptuneProps = {
  x: number;
  y: number;
  /** diameter in px */
  size: number;
  /** band drift in local units; animate it (e.g. frame * 0.3) */
  spin?: number;
  rotate?: number;
};

export const Neptune: React.FC<NeptuneProps> = ({ x, y, size, spin = 0, rotate }) => {
  const shift = -(((spin % 50) + 50) % 50);
  return (
    <PlanetFrame x={x} y={y} size={size} rotate={rotate}>
      <rect x={-100} y={-100} width={200} height={200} fill={C.mid} />
      <g transform={`translate(${shift} 0)`}>
        {BANDS.map((b, i) => (
          <path key={i} d={wavyBand(b.top, b.bot, b.amp, 25, -200, 200)} fill={b.color} />
        ))}
      </g>
      {STREAKS.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={C.streak} strokeWidth={4} strokeLinecap="round" opacity={0.85} />
      ))}
      {/* Great Dark Spot + white companion cloud */}
      <ellipse cx={-18} cy={-4} rx={22} ry={12} fill={C.spot} stroke={C.dark} strokeWidth={2.5} />
      <path d="M -30 -20 q 14 -8 30 -2" fill="none" stroke={C.streak} strokeWidth={4} strokeLinecap="round" />
    </PlanetFrame>
  );
};
