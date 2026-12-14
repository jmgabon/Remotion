import React from "react";
import { COLORS, LINE, ROUND } from "../style";
import type { Point } from "./Limb";

// Shared face parts. Each is drawn around (0,0) and placed with `at` + `size`,
// so Stix and Bulb use the same expressions. Stroke stays LINE.detail at any size.

export type EyeStyle = "open" | "wide" | "half" | "happy" | "closed";
export type BrowStyle = "signature" | "neutral" | "up" | "angry" | "worried";
/** "talk" = speaking mouth; how wide it opens comes from Mouth's `open` (0..1). */
export type MouthStyle = "grin" | "smile" | "open" | "flat" | "frown" | "wavy" | "talk";

const place = (at: Point, size: number) =>
  `translate(${at.x} ${at.y}) scale(${size})`;

export const Eye: React.FC<{
  at: Point;
  style: EyeStyle;
  size?: number;
  look?: Point;
}> = ({ at, style, size = 1, look = { x: 0, y: 0 } }) => {
  const sw = LINE.detail / size;
  const line = { fill: "none", stroke: COLORS.ink, strokeWidth: sw, ...ROUND };
  let shape: React.ReactNode;
  switch (style) {
    case "wide":
      shape = (
        <g transform={`translate(${look.x} ${look.y})`}>
          <ellipse rx={15} ry={20} fill={COLORS.ink} />
          <circle cx={-5} cy={-7} r={4.5} fill={COLORS.skin} />
        </g>
      );
      break;
    case "half":
      shape = (
        <g transform={`translate(${look.x} 0)`}>
          <path d="M -11 -1 A 11 15 0 0 0 11 -1 Z" fill={COLORS.ink} />
          <path d="M -17 -2 L 17 -2" {...line} />
        </g>
      );
      break;
    case "happy":
      shape = <path d="M -15 6 Q 0 -14 15 6" {...line} />;
      break;
    case "closed":
      shape = <path d="M -15 0 Q 0 10 15 0" {...line} />;
      break;
    default:
      shape = (
        <ellipse cx={look.x} cy={look.y} rx={11} ry={16} fill={COLORS.ink} />
      );
  }
  return <g transform={place(at, size)}>{shape}</g>;
};

/** side: -1 = screen-left brow, 1 = screen-right brow. */
export const Brow: React.FC<{
  at: Point;
  side: 1 | -1;
  style: BrowStyle;
  size?: number;
}> = ({ at, side, style, size = 1 }) => {
  // [lift, tilt] — tilt > 0 lowers the inner end (toward the nose).
  const presets: Record<BrowStyle, [number, number]> = {
    signature: side === -1 ? [4, 6] : [-26, -4],
    neutral: [0, 0],
    up: [-22, 0],
    angry: [6, 16],
    worried: [-10, -16],
  };
  const [lift, tilt] = presets[style];
  const rot = tilt * -side; // mirror so "inner end" always means toward the middle
  return (
    <g transform={`${place(at, size)} translate(0 ${lift}) rotate(${rot}) scale(${-side} 1)`}>
      <path
        d="M -34 4 Q -4 -16 34 -2"
        fill="none"
        stroke={COLORS.ink}
        strokeWidth={(LINE.detail + 2) / size}
        {...ROUND}
      />
    </g>
  );
};

export const Mouth: React.FC<{
  at: Point;
  style: MouthStyle;
  size?: number;
  teeth?: boolean;
  /** only for style "talk": 0 = barely open, 1 = wide open */
  open?: number;
}> = ({ at, style, size = 1, teeth = true, open = 0.5 }) => {
  const sw = LINE.detail / size;
  const line = { stroke: COLORS.ink, strokeWidth: sw, ...ROUND };
  let shape: React.ReactNode;
  switch (style) {
    case "talk": {
      // D-shaped dark mouth: flat-ish top lip, round bottom. Grows wider and deeper with `open`.
      const o = Math.max(0, Math.min(1, open));
      const w = 34 + 14 * o;
      const h = 14 + 50 * o;
      const outline = `M ${-w} 0 Q 0 8 ${w} 0 C ${w} ${h * 0.75} ${w * 0.45} ${h} 0 ${h} C ${-w * 0.45} ${h} ${-w} ${h * 0.75} ${-w} 0 Z`;
      const toothH = Math.min(30, h * 0.55);
      shape = (
        <g>
          <path d={outline} fill={COLORS.ink} {...line} />
          {o > 0.45 && (
            <ellipse cx={0} cy={h * 0.8} rx={w * 0.42} ry={h * 0.16} fill={COLORS.blush} />
          )}
          {teeth && (
            <g fill={COLORS.skin} {...line}>
              <rect x={-22} y={2} width={22} height={toothH} rx={4} />
              <rect x={0} y={2} width={22} height={toothH} rx={4} />
            </g>
          )}
          <path d={`M ${-w} 0 Q 0 8 ${w} 0`} fill="none" {...line} />
        </g>
      );
      break;
    }
    case "grin":
      shape = (
        <g>
          <path
            d="M -58 -2 Q 0 18 60 -7 Q 5 100 -58 -2 Z"
            fill={COLORS.skin}
            {...line}
          />
          {teeth && (
            <g fill={COLORS.skin} {...line}>
              <rect x={-22} y={0} width={22} height={34} rx={4} />
              <rect x={0} y={-1} width={22} height={34} rx={4} />
            </g>
          )}
          {/* redraw the upper lip over the tops of the teeth */}
          <path d="M -58 -2 Q 0 18 60 -7" fill="none" {...line} />
          <path d="M -64 -10 Q -68 -3 -62 3" fill="none" {...line} />
        </g>
      );
      break;
    case "smile":
      shape = <path d="M -45 0 Q 0 32 45 0" fill="none" {...line} />;
      break;
    case "open":
      shape = <ellipse cx={0} cy={14} rx={26} ry={34} fill={COLORS.ink} />;
      break;
    case "flat":
      shape = <path d="M -30 8 L 30 8" fill="none" {...line} />;
      break;
    case "wavy":
      shape = (
        <path d="M -38 10 Q -25 -2 -12 10 Q 0 22 12 10 Q 25 -2 38 10" fill="none" {...line} />
      );
      break;
    case "frown":
      shape = <path d="M -40 18 Q 0 -10 40 18" fill="none" {...line} />;
      break;
  }
  return <g transform={place(at, size)}>{shape}</g>;
};
