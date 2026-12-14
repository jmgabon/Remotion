import React, { useId } from "react";
import { COLORS, LINE, svgId } from "../../characters/style";

// Shared frame for round planets, drawn in local units (-100..100, radius 96).
// Same light direction as Stix: shade crescent lower-left, glare upper-right.

export const PLANET_R = 96;

export type PlanetFrameProps = {
  /** screen centre */
  x: number;
  y: number;
  /** diameter in px */
  size: number;
  rotate?: number;
  children: React.ReactNode;
};

export const PlanetFrame: React.FC<PlanetFrameProps> = ({
  x,
  y,
  size,
  rotate = 0,
  children,
}) => {
  const clip = svgId(useId(), "planet");
  const toLocal = 200 / size;
  const outline = Math.min(LINE.main, Math.max(4, size * 0.03)) * toLocal;
  const r = PLANET_R;
  const circle = (cx: number, cy: number, rr: number) =>
    `M ${cx - rr} ${cy} A ${rr} ${rr} 0 1 0 ${cx + rr} ${cy} A ${rr} ${rr} 0 1 0 ${cx - rr} ${cy} Z`;
  const a1 = (-60 * Math.PI) / 180;
  const a2 = (-25 * Math.PI) / 180;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-100 -100 200 200"
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        overflow: "visible",
      }}
    >
      <defs>
        <clipPath id={clip}>
          <circle r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <g transform={`rotate(${rotate})`}>{children}</g>
        <path
          d={circle(0, 0, r + 2) + circle(10, -10, r - 2)}
          fillRule="evenodd"
          fill={COLORS.ink}
          opacity={0.14}
        />
      </g>
      <path
        d={`M ${Math.cos(a1) * 80} ${Math.sin(a1) * 80} A 80 80 0 0 1 ${Math.cos(a2) * 80} ${Math.sin(a2) * 80}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.6}
      />
      <circle r={r} fill="none" stroke={COLORS.ink} strokeWidth={outline} />
    </svg>
  );
};

/**
 * Horizontal band with wavy edges, from x = `from` to `to`.
 * Waves repeat every 2*step, so shifting by a multiple of 2*step looks identical (seamless scroll).
 */
export const wavyBand = (
  yTop: number,
  yBot: number,
  amp: number,
  step: number,
  from: number,
  to: number,
) => {
  let d = `M ${from} ${yTop}`;
  let k = 0;
  for (let x = from; x < to; x += step, k++) {
    d += ` Q ${x + step / 2} ${yTop + (k % 2 ? amp : -amp)} ${x + step} ${yTop}`;
  }
  d += ` L ${to} ${yBot}`;
  k = 0;
  for (let x = to; x > from; x -= step, k++) {
    d += ` Q ${x - step / 2} ${yBot + (k % 2 ? -amp : amp)} ${x - step} ${yBot}`;
  }
  return d + " Z";
};
