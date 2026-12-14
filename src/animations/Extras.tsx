import React from "react";
import { COLORS, LINE, ROUND } from "../characters/style";
import type { Point } from "../characters/parts/Limb";

// Emotion extras ("manpu"): drawn around (0,0), placed with `at`. `t` = frames since
// the extra appeared, `pop` = 0→1 entrance spring. Positions for Stix live in emotions.ts.

type ExtraProps = { at: Point; t: number; pop: number; scale?: number };

const placed = (at: Point, s: number, extra = "") =>
  `translate(${at.x} ${at.y}) scale(${s})${extra}`;

/** Sweat drop that slides down the side of the head, then restarts. */
export const SweatDrop: React.FC<ExtraProps> = ({ at, t, pop, scale = 1 }) => {
  const cycle = 24;
  const local = t % cycle;
  const slide = (local / cycle) * 34;
  const fade = local > cycle - 5 ? (cycle - local) / 5 : 1;
  return (
    <g transform={placed({ x: at.x, y: at.y + slide }, scale * pop)} opacity={fade}>
      <path
        d="M 0 -30 C 8 -14 20 -2 20 12 A 20 20 0 0 1 -20 12 C -20 -2 -8 -14 0 -30 Z"
        fill={COLORS.sweat}
        stroke={COLORS.ink}
        strokeWidth={LINE.detail}
        {...ROUND}
      />
      <path d="M -8 8 Q -9 16 -3 20" fill="none" stroke={COLORS.skin} strokeWidth={5} {...ROUND} />
    </g>
  );
};

/** Red "vein" cross-popping mark; throbs. */
export const AngerMark: React.FC<ExtraProps> = ({ at, t, pop, scale = 1 }) => {
  const throb = 1 + 0.14 * Math.max(0, Math.sin(t * 0.9));
  const arm = "M -8 -30 Q -8 -8 -30 -8";
  return (
    <g transform={placed(at, scale * pop * throb, " rotate(12)")}>
      {[0, 90, 180, 270].map((r) => (
        <path
          key={r}
          d={arm}
          transform={`rotate(${r})`}
          fill="none"
          stroke={COLORS.blush}
          strokeWidth={11}
          {...ROUND}
        />
      ))}
    </g>
  );
};

/** Bobbing question mark. */
export const QuestionMark: React.FC<ExtraProps> = ({ at, t, pop, scale = 1 }) => {
  const bob = Math.sin(t * 0.25) * 6;
  const wobble = Math.sin(t * 0.18) * 8;
  return (
    <g transform={placed({ x: at.x, y: at.y + bob }, scale * pop, ` rotate(${wobble})`)}>
      <path
        d="M -24 -34 Q -24 -64 4 -64 Q 32 -64 32 -38 Q 32 -18 6 -10 L 6 8"
        fill="none"
        stroke={COLORS.ink}
        strokeWidth={16}
        {...ROUND}
      />
      <circle cx={6} cy={34} r={10} fill={COLORS.ink} />
    </g>
  );
};

/** Radial "!" lines bursting around the top of the head. at = head centre, r = head radius. */
export const ShockLines: React.FC<ExtraProps & { r: number }> = ({ at, t, pop, r }) => {
  const angles = [-155, -125, -90, -55, -25];
  const flick = t % 4 < 2 ? 0 : 8;
  return (
    <g>
      {angles.map((a, i) => {
        const rad = (a * Math.PI) / 180;
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        const r0 = r + 26 + (i % 2 ? flick : 8 - flick);
        const r1 = r0 + 46 * pop;
        return (
          <path
            key={a}
            d={`M ${at.x + c * r0} ${at.y + s * r0} L ${at.x + c * r1} ${at.y + s * r1}`}
            stroke={COLORS.ink}
            strokeWidth={LINE.main}
            {...ROUND}
          />
        );
      })}
    </g>
  );
};

/** Two pink cheek ovals. */
export const Blush: React.FC<{ left: Point; right: Point; pop: number; scale?: number }> = ({
  left,
  right,
  pop,
  scale = 1,
}) => (
  <g fill="#FFB0B2">
    {[left, right].map((p) => (
      <ellipse key={p.x} cx={p.x} cy={p.y} rx={28 * scale * pop} ry={14 * scale * pop} />
    ))}
  </g>
);
