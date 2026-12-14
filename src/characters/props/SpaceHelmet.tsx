import React from "react";
import { COLORS, LINE, ROUND } from "../style";

// A round space helmet for Stix, in Stix coordinates (head centre 300,180, radius 150).
// Drawn inside the head group, so it tilts with the head (like the Santa hat). The glass is a plain
// circle outline, not a tinted fill, so the glasses and buck teeth stay visible through it.
// Light reflection = one flat white arc (no gradients). `pop` 0..1 scales it in from the head centre.

export const HELMET = {
  rim: "#C7D0DA",
  rimDark: "#9AA6B4",
  /** bubble radius: 26 px outside the head outline */
  r: 176,
  /** centre of the bubble (same as the head) */
  c: { x: 300, y: 180 },
} as const;

const polar = (deg: number, r: number) => ({
  x: HELMET.c.x + Math.cos((deg * Math.PI) / 180) * r,
  y: HELMET.c.y + Math.sin((deg * Math.PI) / 180) * r,
});

export const SpaceHelmet: React.FC<{ pop?: number }> = ({ pop = 1 }) => {
  if (pop <= 0) return null;
  const line = { stroke: COLORS.ink, strokeWidth: LINE.main, ...ROUND };
  const thin = { stroke: COLORS.ink, strokeWidth: LINE.detail, ...ROUND };
  const { x: cx, y: cy } = HELMET.c;
  const r = HELMET.r;
  // glare arc: one flat stroke along the upper-left inside of the glass
  const glareA = polar(214, 140);
  const glareB = polar(250, 140);
  // rim bolts near the cheeks
  const bolts = [polar(150, r), polar(30, r)];
  return (
    <g transform={`translate(${cx} ${cy}) scale(${pop}) translate(${-cx} ${-cy})`}>
      {/* antenna: a little stub and a yellow light, so it reads "space" at a glance.
          It aims up-LEFT: aimed up-right its light landed on the tape overlay's "NOV 21 2011" stamp
          at the line-1 hook zoom (EP006, frame 0). */}
      <path d={`M 226 32 L 180 -38`} {...line} fill="none" />
      <circle cx={172} cy={-50} r={14} fill={COLORS.yellow} {...thin} />
      <path d="M 184 -56 Q 172 -66 160 -54" fill="none" stroke={COLORS.glare} strokeWidth={5} {...ROUND} />
      {/* glass bubble */}
      <circle cx={cx} cy={cy} r={r} fill="none" {...line} />
      {/* metal rim just inside the bubble, broken at the top by the glare */}
      <path
        d={`M ${polar(200, r - 10).x} ${polar(200, r - 10).y} A ${r - 10} ${r - 10} 0 0 1 ${polar(340, r - 10).x} ${polar(340, r - 10).y}`}
        fill="none"
        stroke={HELMET.rim}
        strokeWidth={9}
        strokeLinecap="round"
      />
      {/* one flat white light reflection */}
      <path d={`M ${glareA.x} ${glareA.y} A 140 140 0 0 1 ${glareB.x} ${glareB.y}`} fill="none" stroke={COLORS.glare} strokeWidth={16} {...ROUND} />
      {/* rim bolts */}
      {bolts.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={9} fill={HELMET.rimDark} {...thin} strokeWidth={5} />
      ))}
    </g>
  );
};
