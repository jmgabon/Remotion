import React from "react";
import { COLORS, LINE, ROUND } from "../style";
import { Hand, HandShape, LimbLine, LimbPose, Point, solveLimb } from "../parts/Limb";
import { Brow, BrowStyle, Eye, EyeStyle, Mouth, MouthStyle } from "../parts/Face";

// Bulb's own coordinate system (scale 1). Anchor = centre of the glass.
export const BULB = {
  width: 260,
  height: 240,
  glassCenter: { x: 130, y: 100 },
  glassRadius: 62,
  shoulderL: { x: 74, y: 124 },
  shoulderR: { x: 186, y: 124 },
  eyeL: { x: 110, y: 104 },
  eyeR: { x: 150, y: 104 },
  mouth: { x: 130, y: 134 },
} as const;

const ARM = { upper: 38, lower: 34 };
const FACE_SIZE = 0.6;

export type BulbExpression = {
  eyes?: EyeStyle;
  /** Bulb has no brows by default; set one to show them */
  brows?: BrowStyle | "none";
  mouth?: MouthStyle;
  /** how open the "talk" mouth is, 0..1 */
  mouthOpen?: number;
  look?: Point;
};

export type BulbPose = {
  armL?: LimbPose & { hand?: HandShape };
  armR?: LimbPose & { hand?: HandShape };
  /** degrees, positive = clockwise, around the glass centre */
  tilt?: number;
};

export const BULB_DEFAULT_EXPRESSION: Required<BulbExpression> = {
  eyes: "half",
  brows: "none",
  mouth: "flat",
  mouthOpen: 0,
  look: { x: 0, y: 0 },
};

export const BULB_DEFAULT_POSE: Required<BulbPose> = {
  armL: { upper: 30, lower: -10, hand: "dot" },
  armR: { upper: 30, lower: -10, hand: "dot" },
  tilt: 0,
};

export type BulbProps = {
  /** screen position of the centre of the glass */
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  /** "on" = lit glass (default), "off" = grey glass (bored / switched off) */
  light?: "on" | "off";
  /** idea rays around the glass */
  rays?: boolean;
  expression?: BulbExpression;
  pose?: BulbPose;
  children?: React.ReactNode;
};

const RAY_ANGLES = [-90, -52, -128, -18, -162];

export const Bulb: React.FC<BulbProps> = ({
  x,
  y,
  scale = 1,
  flip = false,
  light = "on",
  rays = false,
  expression,
  pose,
  children,
}) => {
  const ex = { ...BULB_DEFAULT_EXPRESSION, ...expression };
  const p = { ...BULB_DEFAULT_POSE, ...pose };
  const { glassCenter: gc, glassRadius: gr } = BULB;
  const armL = solveLimb(BULB.shoulderL, -1, p.armL, ARM.upper, ARM.lower);
  const armR = solveLimb(BULB.shoulderR, 1, p.armR, ARM.upper, ARM.lower);
  const outline = { stroke: COLORS.ink, strokeWidth: LINE.main, ...ROUND };
  const detail = { stroke: COLORS.ink, strokeWidth: LINE.detail, ...ROUND };

  return (
    <svg
      width={BULB.width * scale}
      height={BULB.height * scale}
      viewBox={`0 0 ${BULB.width} ${BULB.height}`}
      style={{
        position: "absolute",
        left: x - gc.x * scale,
        top: y - gc.y * scale,
        overflow: "visible",
      }}
    >
      <g transform={flip ? `translate(${BULB.width} 0) scale(-1 1)` : undefined}>
        <g transform={`rotate(${p.tilt} ${gc.x} ${gc.y})`}>
          {rays &&
            RAY_ANGLES.map((a) => {
              const r = (a * Math.PI) / 180;
              const c = Math.cos(r);
              const s = Math.sin(r);
              return (
                <path
                  key={a}
                  d={`M ${gc.x + c * (gr + 22)} ${gc.y + s * (gr + 22)} L ${gc.x + c * (gr + 46)} ${gc.y + s * (gr + 46)}`}
                  {...detail}
                />
              );
            })}

          {/* arms (behind the glass) */}
          {[
            { arm: armL, from: BULB.shoulderL, hand: p.armL.hand ?? "dot" },
            { arm: armR, from: BULB.shoulderR, hand: p.armR.hand ?? "dot" },
          ].map(({ arm, from, hand }, i) => (
            <g key={i}>
              <LimbLine from={from} mid={arm.mid} to={arm.end} width={LINE.detail} />
              <Hand at={arm.end} dir={arm.dir} shape={hand} size={0.55} />
            </g>
          ))}

          {/* screw base */}
          <g fill={COLORS.bulbBase} {...detail}>
            <rect x={100} y={166} width={60} height={22} rx={6} />
            <rect x={103} y={188} width={54} height={17} rx={5} />
            <rect x={106} y={205} width={48} height={15} rx={5} />
          </g>
          <path d="M 117 220 Q 130 236 143 220 Z" fill={COLORS.ink} {...detail} />

          {/* glass */}
          <path
            d={`M 104 172 C 104 148 ${gc.x - gr} 140 ${gc.x - gr} ${gc.y} A ${gr} ${gr} 0 0 1 ${gc.x + gr} ${gc.y} C ${gc.x + gr} 140 156 148 156 172 Z`}
            fill={light === "on" ? COLORS.bulbOn : COLORS.bulbOff}
            {...outline}
          />
          <path
            d="M 86 86 Q 90 62 112 52"
            fill="none"
            stroke={COLORS.glare}
            strokeWidth={8}
            {...ROUND}
          />

          {/* face */}
          {[BULB.eyeL, BULB.eyeR].map((e) => (
            <Eye key={e.x} at={e} style={ex.eyes} size={FACE_SIZE} look={ex.look} />
          ))}
          {ex.brows !== "none" && (
            <>
              <Brow at={{ x: BULB.eyeL.x, y: BULB.eyeL.y - 22 }} side={-1} style={ex.brows} size={0.5} />
              <Brow at={{ x: BULB.eyeR.x, y: BULB.eyeR.y - 22 }} side={1} style={ex.brows} size={0.5} />
            </>
          )}
          <Mouth at={BULB.mouth} style={ex.mouth} size={FACE_SIZE} open={ex.mouthOpen * 0.45} teeth={ex.mouth !== "talk"} />
        </g>
        {children}
      </g>
    </svg>
  );
};
