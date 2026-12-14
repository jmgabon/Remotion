import React from "react";
import { COLORS, LINE, ROUND } from "../style";

export type Point = { x: number; y: number };

/**
 * Two-segment limb pose, in degrees.
 * upper: angle of the upper segment from straight down; positive = away from the body.
 * lower: extra bend of the lower segment relative to the upper one; positive = further out/up.
 */
export type LimbPose = { upper: number; lower: number };

export type HandShape = "dot" | "fist" | "point" | "thumbsUp" | "palm";

/** side: -1 = limb on the screen-left of the body, 1 = screen-right. */
export const solveLimb = (
  origin: Point,
  side: 1 | -1,
  pose: LimbPose,
  upperLen: number,
  lowerLen: number,
) => {
  const a1 = (pose.upper * Math.PI) / 180;
  const a2 = ((pose.upper + pose.lower) * Math.PI) / 180;
  const mid = {
    x: origin.x + side * Math.sin(a1) * upperLen,
    y: origin.y + Math.cos(a1) * upperLen,
  };
  const dir = { x: side * Math.sin(a2), y: Math.cos(a2) };
  const end = { x: mid.x + dir.x * lowerLen, y: mid.y + dir.y * lowerLen };
  return { mid, end, dir };
};

export const LimbLine: React.FC<{
  from: Point;
  mid: Point;
  to: Point;
  width?: number;
}> = ({ from, mid, to, width = LINE.main }) => (
  <path
    d={`M ${from.x} ${from.y} L ${mid.x} ${mid.y} L ${to.x} ${to.y}`}
    fill="none"
    stroke={COLORS.ink}
    strokeWidth={width}
    {...ROUND}
  />
);

/** size scales the whole hand (Stix = 1, Bulb's tiny hands ~0.55). */
export const Hand: React.FC<{
  at: Point;
  dir: Point;
  shape: HandShape;
  size?: number;
}> = ({ at, dir, shape, size = 1 }) => (
  <g transform={`translate(${at.x} ${at.y}) scale(${size}) translate(${-at.x} ${-at.y})`}>
    <HandShapeAt at={at} dir={dir} shape={shape} />
  </g>
);

const HandShapeAt: React.FC<{ at: Point; dir: Point; shape: HandShape }> = ({
  at,
  dir,
  shape,
}) => {
  switch (shape) {
    case "fist":
      return <circle cx={at.x} cy={at.y} r={19} fill={COLORS.ink} />;
    case "point":
      return (
        <g>
          <circle cx={at.x} cy={at.y} r={14} fill={COLORS.ink} />
          <line
            x1={at.x}
            y1={at.y}
            x2={at.x + dir.x * 38}
            y2={at.y + dir.y * 38}
            stroke={COLORS.ink}
            strokeWidth={10}
            {...ROUND}
          />
        </g>
      );
    case "thumbsUp":
      // chunky fist + fat thumb, so it never reads as a pointing finger
      return (
        <g>
          <rect x={at.x - 22} y={at.y - 16} width={44} height={36} rx={13} fill={COLORS.ink} />
          <rect x={at.x - 22} y={at.y - 54} width={22} height={46} rx={11} fill={COLORS.ink} />
          <path
            d={`M ${at.x + 2} ${at.y - 2} L ${at.x + 16} ${at.y - 2} M ${at.x + 2} ${at.y + 9} L ${at.x + 16} ${at.y + 9}`}
            stroke={COLORS.skin}
            strokeWidth={3}
            {...ROUND}
          />
        </g>
      );
    case "palm": {
      // open flat hand (facepalm, stop): white mitten with finger lines, along the arm direction
      const a = (Math.atan2(dir.y, dir.x) * 180) / Math.PI;
      return (
        <g transform={`translate(${at.x} ${at.y}) rotate(${a})`}>
          <path
            d="M -4 -20 L 54 -36 Q 104 -40 106 -20 L 106 22 Q 104 40 54 36 L -4 20 Z"
            fill={COLORS.skin}
            stroke={COLORS.ink}
            strokeWidth={8}
            {...ROUND}
          />
          <path d="M 58 -12 L 104 -12 M 58 4 L 104 4 M 58 20 L 100 20" stroke={COLORS.ink} strokeWidth={5} {...ROUND} />
        </g>
      );
    }
    default:
      return <circle cx={at.x} cy={at.y} r={13} fill={COLORS.ink} />;
  }
};
