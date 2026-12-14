import React from "react";
import { COLORS, ROUND } from "../../characters/style";
import { HAT } from "../../characters/props/SantaHat";

// Background extras: tiny generic stick people (NOT Stix: no glasses, no bow tie), so the main cast stays the focus.
// Own coordinates: feet at (0,0), up is negative, ~150 px tall at scale 1. Drawn in scene coordinates by
// SceneExtras, so the camera moves them with the background.

export const MINI = { head: { x: 0, y: -124 }, headR: 30, neck: -94, hips: -54, shoulders: -84 } as const;

export type MiniLimb = { a: number; b?: number }; // degrees from straight down (positive = towards screen-right)
export type MiniPose = { armL?: MiniLimb; armR?: MiniLimb; legL?: MiniLimb; legR?: MiniLimb; tilt?: number };
export type MiniHat = "santa" | "beanie" | "none";

const rad = (d: number) => (d * Math.PI) / 180;
const limb = (from: [number, number], l: MiniLimb, len: number) => {
  const a1 = rad(l.a);
  const mid: [number, number] = [from[0] + Math.sin(a1) * len, from[1] + Math.cos(a1) * len];
  const a2 = rad(l.a + (l.b ?? 0));
  const end: [number, number] = [mid[0] + Math.sin(a2) * len, mid[1] + Math.cos(a2) * len];
  return `M ${from[0]} ${from[1]} L ${mid[0]} ${mid[1]} L ${end[0]} ${end[1]}`;
};

export type MiniProps = {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  pose?: MiniPose;
  /** head fill: white by day, a cool grey at night so extras sit back */
  skin?: string;
  hat?: MiniHat;
  /** scarf / beanie colour */
  color?: string;
  mouth?: "smile" | "o" | "flat";
  /** extra drawing in Mini coordinates (e.g. a present in the hands) */
  children?: React.ReactNode;
};

export const Mini: React.FC<MiniProps> = ({
  x,
  y,
  scale = 1,
  flip,
  pose = {},
  skin = COLORS.skin,
  hat = "none",
  color = "#3A86FF",
  mouth = "smile",
  children,
}) => {
  const ink = { stroke: COLORS.ink, strokeWidth: 7, fill: "none", ...ROUND };
  const { head, headR } = MINI;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g transform={`rotate(${pose.tilt ?? 0} 0 ${MINI.hips})`}>
        <path d={limb([0, MINI.hips], pose.legL ?? { a: -12, b: 6 }, 28)} {...ink} />
        <path d={limb([0, MINI.hips], pose.legR ?? { a: 12, b: -6 }, 28)} {...ink} />
        <path d={`M 0 ${MINI.neck} L 0 ${MINI.hips}`} {...ink} />
        {/* scarf */}
        <path d={`M -14 ${MINI.neck - 2} L 14 ${MINI.neck - 2} M 8 ${MINI.neck} L 14 ${MINI.neck + 20}`} stroke={color} strokeWidth={9} {...ROUND} />
        <circle cx={head.x} cy={head.y} r={headR} fill={skin} stroke={COLORS.ink} strokeWidth={7} />
        <circle cx={-10} cy={head.y - 2} r={4} fill={COLORS.ink} />
        <circle cx={10} cy={head.y - 2} r={4} fill={COLORS.ink} />
        {mouth === "o" ? (
          <circle cx={0} cy={head.y + 14} r={6} fill={COLORS.ink} />
        ) : (
          <path d={mouth === "flat" ? `M -8 ${head.y + 14} L 8 ${head.y + 14}` : `M -10 ${head.y + 10} Q 0 ${head.y + 20} 10 ${head.y + 10}`} {...ink} strokeWidth={5} />
        )}
        {hat === "santa" && (
          <g stroke={COLORS.ink} strokeWidth={6} {...ROUND}>
            <path d={`M -28 ${head.y - 16} Q -10 ${head.y - 62} 26 ${head.y - 56} Q 44 ${head.y - 44} 40 ${head.y - 26} L 26 ${head.y - 16} Z`} fill={HAT.red} />
            <circle cx={40} cy={head.y - 22} r={9} fill={HAT.fur} />
            <path d={`M -32 ${head.y - 16} Q 0 ${head.y - 26} 32 ${head.y - 16}`} stroke={HAT.fur} strokeWidth={12} fill="none" />
          </g>
        )}
        {hat === "beanie" && (
          <g stroke={COLORS.ink} strokeWidth={6} {...ROUND}>
            <path d={`M -29 ${head.y - 10} Q -26 ${head.y - 46} 0 ${head.y - 46} Q 26 ${head.y - 46} 29 ${head.y - 10} Z`} fill={color} />
            <circle cx={0} cy={head.y - 50} r={8} fill={color} />
          </g>
        )}
        {/* arms last, so hands raised over the head stay visible */}
        <path d={limb([0, MINI.shoulders], pose.armL ?? { a: -24, b: 10 }, 26)} {...ink} />
        <path d={limb([0, MINI.shoulders], pose.armR ?? { a: 24, b: -10 }, 26)} {...ink} />
        {children}
      </g>
    </g>
  );
};
