import React, { useId } from "react";
import { COLORS, LINE, ROUND, svgId } from "../style";
import {
  Hand,
  HandShape,
  LimbLine,
  LimbPose,
  Point,
  solveLimb,
} from "../parts/Limb";
import { Brow, BrowStyle, Eye, EyeStyle, Mouth, MouthStyle } from "../parts/Face";

// Stix's own coordinate system (scale 1): 600 wide, feet on y = GROUND.
export const STIX = {
  width: 600,
  height: 880,
  ground: 864,
  headCenter: { x: 300, y: 180 },
  headRadius: 150,
  neck: { x: 300, y: 330 },
  shoulders: { x: 300, y: 400 },
  hips: { x: 300, y: 590 },
  lensLeft: { x: 226, y: 178 },
  lensRight: { x: 374, y: 178 },
  lensRadius: 60,
  mouth: { x: 300, y: 262 },
} as const;

const ARM = { upper: 140, lower: 125 };
const LEG = { upper: 135, lower: 135 };

export type StixExpression = {
  eyes?: EyeStyle;
  brows?: BrowStyle;
  mouth?: MouthStyle;
  /** how open the "talk" mouth is, 0..1 */
  mouthOpen?: number;
  /** pupil offset, about -6..6 each way */
  look?: Point;
};

/** L/R = screen-left / screen-right. */
export type StixPose = {
  armL?: LimbPose & { hand?: HandShape };
  armR?: LimbPose & { hand?: HandShape };
  legL?: LimbPose;
  legR?: LimbPose;
  /** degrees, positive = clockwise */
  headTilt?: number;
};

export const STIX_DEFAULT_EXPRESSION: Required<StixExpression> = {
  eyes: "open",
  brows: "signature",
  mouth: "grin",
  mouthOpen: 0,
  look: { x: 3, y: 1 },
};

export const STIX_DEFAULT_POSE: Required<StixPose> = {
  armL: { upper: 22, lower: -8, hand: "dot" },
  armR: { upper: 22, lower: -8, hand: "dot" },
  legL: { upper: 10, lower: -10 },
  legR: { upper: 10, lower: -10 },
  headTilt: 0,
};

export type StixProps = {
  /** screen position of the point between his feet */
  x: number;
  y: number;
  scale?: number;
  /** mirror horizontally (face the other way) */
  flip?: boolean;
  expression?: StixExpression;
  pose?: StixPose;
  /** extra props drawn in Stix coordinates (see STIX anchors), e.g. a diaper or a hat */
  children?: React.ReactNode;
  /** like children, but drawn inside the head so they tilt with it (sweat, blush, "?") */
  headExtras?: React.ReactNode;
  /** clothing drawn over legs + torso but under the arms (e.g. a diaper) */
  wear?: React.ReactNode;
  /** headwear drawn on the head (tilts with it), under headExtras (e.g. a Santa hat) */
  hat?: React.ReactNode;
};

export const Stix: React.FC<StixProps> = ({
  x,
  y,
  scale = 1,
  flip = false,
  expression,
  pose,
  children,
  headExtras,
  wear,
  hat,
}) => {
  const id = useId();
  const clipId = svgId(id, "stix-head");
  const ex = { ...STIX_DEFAULT_EXPRESSION, ...expression };
  const p = { ...STIX_DEFAULT_POSE, ...pose };

  const armL = solveLimb(STIX.shoulders, -1, p.armL, ARM.upper, ARM.lower);
  const armR = solveLimb(STIX.shoulders, 1, p.armR, ARM.upper, ARM.lower);
  const legL = solveLimb(STIX.hips, -1, p.legL, LEG.upper, LEG.lower);
  const legR = solveLimb(STIX.hips, 1, p.legR, LEG.upper, LEG.lower);

  const { headCenter: hc, headRadius: hr, lensLeft, lensRight, lensRadius: lr } =
    STIX;
  const eyeOffset = { x: 4, y: 4 };
  const frame = {
    fill: "none",
    stroke: COLORS.ink,
    strokeWidth: LINE.detail,
    ...ROUND,
  };

  return (
    <svg
      width={STIX.width * scale}
      height={STIX.height * scale}
      viewBox={`0 0 ${STIX.width} ${STIX.height}`}
      style={{
        position: "absolute",
        left: x - (STIX.width / 2) * scale,
        top: y - STIX.ground * scale,
        overflow: "visible",
      }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx={hc.x} cy={hc.y} r={hr} />
        </clipPath>
      </defs>
      <g transform={flip ? `translate(${STIX.width} 0) scale(-1 1)` : undefined}>
        {/* legs + feet */}
        {[
          { leg: legL, side: -1 },
          { leg: legR, side: 1 },
        ].map(({ leg, side }) => (
          <g key={side}>
            <LimbLine from={STIX.hips} mid={leg.mid} to={leg.end} />
            <path
              d={`M ${leg.end.x} ${leg.end.y} l ${side * 30} 0`}
              stroke={COLORS.ink}
              strokeWidth={LINE.main}
              {...ROUND}
            />
          </g>
        ))}

        {/* torso */}
        <path
          d={`M ${STIX.neck.x} ${STIX.neck.y - 10} L ${STIX.hips.x} ${STIX.hips.y}`}
          stroke={COLORS.ink}
          strokeWidth={LINE.main}
          {...ROUND}
        />

        {wear}

        {/* head */}
        <g transform={`rotate(${p.headTilt} ${STIX.neck.x} ${STIX.neck.y})`}>
          <circle cx={hc.x} cy={hc.y} r={hr} fill={COLORS.shade} />
          <circle
            cx={hc.x + 12}
            cy={hc.y - 12}
            r={hr - 4}
            fill={COLORS.skin}
            clipPath={`url(#${clipId})`}
          />
          <circle
            cx={hc.x}
            cy={hc.y}
            r={hr}
            fill="none"
            stroke={COLORS.ink}
            strokeWidth={LINE.main}
          />

          {/* glasses (crooked) with eyes behind the lenses */}
          <g transform={`rotate(-4 ${hc.x} ${lensLeft.y})`}>
            <path d="M 166 172 L 140 166 Q 126 166 128 184" {...frame} />
            <path d="M 434 172 L 452 168" {...frame} />
            <path d="M 286 176 Q 300 162 314 176" {...frame} />
            {[lensLeft, lensRight].map((c) => (
              <g key={c.x}>
                <circle cx={c.x} cy={c.y} r={lr} fill={COLORS.lens} />
                <Eye
                  at={{ x: c.x + eyeOffset.x, y: c.y + eyeOffset.y }}
                  style={ex.eyes}
                  look={ex.look}
                />
                <path
                  d={`M ${c.x + 10} ${c.y - 42} L ${c.x + 36} ${c.y - 16}`}
                  stroke={COLORS.glare}
                  strokeWidth={7}
                  {...ROUND}
                />
                <path
                  d={`M ${c.x + 26} ${c.y - 44} L ${c.x + 42} ${c.y - 28}`}
                  stroke={COLORS.glare}
                  strokeWidth={4}
                  {...ROUND}
                />
                <circle cx={c.x} cy={c.y} r={lr} {...frame} />
              </g>
            ))}
          </g>

          <Brow at={{ x: lensLeft.x, y: lensLeft.y - lr - 6 }} side={-1} style={ex.brows} />
          <Brow at={{ x: lensRight.x, y: lensRight.y - lr - 6 }} side={1} style={ex.brows} />
          <Mouth at={STIX.mouth} style={ex.mouth} open={ex.mouthOpen} />
          {hat}
          {headExtras}
        </g>

        {/* bow tie */}
        <g stroke={COLORS.ink} strokeWidth={LINE.detail} {...ROUND}>
          <path d="M 300 352 L 254 330 Q 242 352 254 374 Z" fill={COLORS.bowTie} />
          <path d="M 300 352 L 346 330 Q 358 352 346 374 Z" fill={COLORS.bowTie} />
          <rect x={287} y={339} width={26} height={26} rx={8} fill={COLORS.bowTieDark} />
        </g>

        {/* arms + hands */}
        {[
          { arm: armL, hand: p.armL.hand ?? "dot" },
          { arm: armR, hand: p.armR.hand ?? "dot" },
        ].map(({ arm, hand }, i) => (
          <g key={i}>
            <LimbLine from={STIX.shoulders} mid={arm.mid} to={arm.end} />
            <Hand at={arm.end} dir={arm.dir} shape={hand} />
          </g>
        ))}

        {children}
      </g>
    </svg>
  );
};
