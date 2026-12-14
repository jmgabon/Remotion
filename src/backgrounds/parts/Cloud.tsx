import React, { useId } from "react";
import { COLORS, LINE, svgId } from "../../characters/style";
import { CloudPalette } from "../palette";

// Puffy outlined cloud (ref: media/jupiter clouds.png). Local units: 220 wide, centre (0,0).

const SHAPES = [
  "M 0 38 L -88 38 C -110 38 -108 6 -76 4 C -76 -28 -38 -40 -20 -18 C -10 -50 42 -50 46 -12 C 66 -26 98 -10 88 10 C 108 14 106 38 86 38 Z",
  "M 0 38 L -92 38 C -112 38 -110 8 -82 8 C -76 -14 -50 -20 -36 -6 C -26 -28 6 -32 16 -10 C 26 -24 52 -22 58 -4 C 76 -10 98 2 94 18 C 110 22 106 38 90 38 Z",
  "M 0 40 L -70 40 C -96 40 -92 4 -66 4 C -70 -30 -30 -44 -14 -24 C -4 -60 52 -56 52 -18 C 76 -22 88 4 74 16 C 92 22 90 40 70 40 Z",
];

export type CloudProps = {
  /** screen centre */
  x: number;
  y: number;
  /** width in px */
  width: number;
  palette: CloudPalette;
  variant?: 0 | 1 | 2;
  flip?: boolean;
};

export const Cloud: React.FC<CloudProps> = ({
  x,
  y,
  width,
  palette,
  variant = 0,
  flip = false,
}) => {
  const clip = svgId(useId(), "cloud");
  const k = 220 / width; // px → local units
  const d = SHAPES[variant];
  const h = width * (120 / 220);
  return (
    <svg
      width={width}
      height={h}
      viewBox="-110 -70 220 120"
      style={{ position: "absolute", left: x - width / 2, top: y - h * (70 / 120), overflow: "visible" }}
    >
      <defs>
        <clipPath id={clip}>
          <path d={d} />
        </clipPath>
      </defs>
      <g transform={flip ? "scale(-1 1)" : undefined}>
        <path d={d} fill={palette.body} />
        <path
          d="M -120 20 C -60 10 40 10 120 20 L 120 60 L -120 60 Z"
          fill={palette.shade}
          clipPath={`url(#${clip})`}
        />
        <path
          d="M 4 22 c 4 -12 22 -10 20 2 c -2 6 -10 6 -10 0"
          fill="none"
          stroke={palette.swirl}
          strokeWidth={LINE.detail * 0.7 * k}
          strokeLinecap="round"
        />
        <path d={d} fill="none" stroke={COLORS.ink} strokeWidth={LINE.main * k} strokeLinejoin="round" />
      </g>
    </svg>
  );
};
