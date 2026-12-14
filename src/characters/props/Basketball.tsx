import React from "react";
import { dribbleLift } from "../../animations/motion";
import { LINE, ROUND } from "../style";
import { STIX } from "../stix/Stix";

// Basketball for Stix's dribble. Drawn in Stix coordinates (scale 1), so the same numbers work
// on every scene scale and mirror with him when the actor is flipped.

export const BALL_RADIUS = 54;

const BALL = {
  body: "#E8863A",
  shade: "#C96A28",
  seam: "#7A3A1A",
  shine: "#FFD8A8",
} as const;

export const Basketball: React.FC<{
  /** centre, Stix coordinates */
  x: number;
  y: number;
  r?: number;
  /** degrees */
  spin?: number;
  /** 0 = round, 1 = squashed on the floor */
  squash?: number;
}> = ({ x, y, r = BALL_RADIUS, spin = 0, squash = 0 }) => {
  const seam = { stroke: BALL.seam, strokeWidth: 7, ...ROUND };
  return (
    <g transform={`translate(${x} ${y}) rotate(${spin}) scale(${1 + squash * 0.18} ${1 - squash * 0.18})`}>
      <circle r={r} fill={BALL.body} stroke="#1A1A1A" strokeWidth={LINE.detail} />
      {/* flat seam shading: one darker half so the ball reads at thumbnail size */}
      <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} Z`} fill={BALL.shade} opacity={0.55} />
      <line x1={-r} y1={0} x2={r} y2={0} {...seam} />
      <line x1={0} y1={-r} x2={0} y2={r} {...seam} />
      <path d={`M ${-r * 0.62} ${-r * 0.78} Q ${-r * 0.18} 0 ${-r * 0.62} ${r * 0.78}`} fill="none" {...seam} />
      <path d={`M ${r * 0.62} ${-r * 0.78} Q ${r * 0.18} 0 ${r * 0.62} ${r * 0.78}`} fill="none" {...seam} />
      <ellipse cx={-r * 0.3} cy={-r * 0.38} rx={r * 0.2} ry={r * 0.11} fill={BALL.shine} opacity={0.9} transform={`rotate(-28 ${-r * 0.3} ${-r * 0.38})`} />
      <circle r={r} fill="none" stroke="#1A1A1A" strokeWidth={LINE.detail} />
    </g>
  );
};

/** The ball bouncing beside Stix while the `dribble` gesture is held. */
export const DribbleBall: React.FC<{ t: number; weight: number }> = ({ t, weight }) => {
  const lift = dribbleLift(t);
  const pitch = Math.min(1, lift * 5); // near the floor → squash
  const x = 500 + lift * 9;
  const y = STIX.ground - BALL_RADIUS - lift * 195;
  return (
    <g transform={`translate(${x} ${y}) scale(${weight})`} opacity={Math.min(1, weight * 1.4)}>
      <Basketball x={0} y={0} spin={t * 9} squash={(1 - pitch) * 0.9} />
    </g>
  );
};
