import React from "react";
import { COLORS, ROUND } from "../style";

// Our own key monsters for the "Jupiter Incident 2011" tape (no reference to any existing design):
// a silly-angry old key that walks on two tiny legs, bow first, key bit trailing behind.
// Drawn as an SVG <g> in local units (bow centre 0,0), so a scene can place several of them.
// `flip` turns the key around (bow faces the other way, the shaft trails the other way).

export const KEY = {
  metal: { body: "#C7CFDA", shade: "#8E99A6" },
  brass: { body: "#F0C060", shade: "#C99A34" },
  mouth: "#5A1E1E",
} as const;

export type KeyMonsterProps = {
  x: number;
  y: number;
  /** bow centre scale (1 ≈ 200 px wide incl. the shaft) */
  scale?: number;
  flip?: boolean;
  /** frame number: the walk bob and the eye jitter use it (cheap, no random) */
  t?: number;
  /** offsets the bob so a swarm does not move in sync */
  seed?: number;
  tone?: "metal" | "brass";
};

export const KeyMonster: React.FC<KeyMonsterProps> = ({
  x,
  y,
  scale = 1,
  flip = false,
  t = 0,
  seed = 0,
  tone = "metal",
}) => {
  const c = KEY[tone];
  const ink = { stroke: COLORS.ink, strokeWidth: 9, ...ROUND };
  const detail = { stroke: COLORS.ink, strokeWidth: 6, ...ROUND };
  const bob = Math.sin(t / 4 + seed * 1.7) * 3;
  const jitter = Math.sin(t / 2.3 + seed * 2.1) * 1.2;
  const step = Math.sin(t / 5 + seed) * 4;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* legs: two little stubs under the bow, stepping out of phase */}
      <path d={`M -18 40 L ${-24 + step} 62`} stroke={COLORS.ink} strokeWidth={8} {...ROUND} fill="none" />
      <path d={`M ${-24 + step} 62 l -10 0`} stroke={COLORS.ink} strokeWidth={8} {...ROUND} fill="none" />
      <path d={`M 16 40 L ${22 - step} 62`} stroke={COLORS.ink} strokeWidth={8} {...ROUND} fill="none" />
      <path d={`M ${22 - step} 62 l 10 0`} stroke={COLORS.ink} strokeWidth={8} {...ROUND} fill="none" />

      {/* shaft + bit: the key body, trailing behind the bow */}
      <path d="M 38 -9 L 152 -9 L 152 9 L 38 9 Z" fill={c.body} {...ink} />
      <path d="M 46 3 L 146 3" stroke={c.shade} strokeWidth={6} {...ROUND} fill="none" />
      <rect x={116} y={6} width={17} height={24} rx={4} fill={c.body} {...detail} />
      <rect x={138} y={6} width={17} height={17} rx={4} fill={c.body} {...detail} />

      {/* bow (the head) */}
      <circle cx={0} cy={0} r={44} fill={c.body} {...ink} />
      <path d="M -37 17 A 41 41 0 0 0 4 41" fill="none" stroke={c.shade} strokeWidth={9} {...ROUND} />

      {/* angry brows + eyes */}
      <path d="M -30 -24 L -10 -17" stroke={COLORS.ink} strokeWidth={9} {...ROUND} fill="none" />
      <path d="M 28 -24 L 8 -17" stroke={COLORS.ink} strokeWidth={9} {...ROUND} fill="none" />
      <circle cx={-16 + jitter} cy={-4} r={11} fill="#FFFFFF" {...detail} strokeWidth={4} />
      <circle cx={12 + jitter} cy={-4} r={11} fill="#FFFFFF" {...detail} strokeWidth={4} />
      <circle cx={-19 + jitter} cy={-3} r={4.5} fill={COLORS.ink} />
      <circle cx={9 + jitter} cy={-3} r={4.5} fill={COLORS.ink} />

      {/* little angry mouth with two buck teeth */}
      <path d="M -19 14 Q 0 34 19 14 Q 0 21 -19 14 Z" fill={KEY.mouth} {...detail} strokeWidth={5} />
      <path d="M -12 15 L -4 15 L -8 25 Z" fill="#FFFFFF" />
      <path d="M 3 15 L 11 15 L 7 25 Z" fill="#FFFFFF" />
    </g>
  );
};
