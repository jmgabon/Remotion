import React from "react";
import { COLORS } from "../../characters/style";
import { EARTH as C } from "../palette";
import { PlanetFrame } from "../parts/Planet";

// Flat cartoon Earth, Atlantic view (ref: media/earth.png). Simplified continents.

const LAND = {
  northAmerica:
    "M -72 -70 C -60 -78 -44 -76 -36 -66 C -30 -56 -38 -48 -34 -40 C -36 -30 -44 -24 -46 -16 C -48 -10 -46 -6 -50 -6 C -54 -12 -60 -12 -66 -8 C -62 -2 -58 4 -52 10 C -58 10 -70 0 -78 -10 C -88 -22 -96 -36 -94 -50 C -90 -62 -82 -68 -72 -70 Z",
  greenland:
    "M -26 -80 C -18 -86 2 -84 2 -76 C 0 -68 -8 -60 -16 -54 C -22 -58 -28 -68 -26 -80 Z",
  southAmerica:
    "M -52 14 C -40 10 -28 18 -22 26 C -18 34 -26 42 -32 52 C -38 62 -44 72 -48 82 C -52 76 -52 64 -56 54 C -60 42 -66 32 -64 24 C -62 18 -58 15 -52 14 Z",
  eurasia:
    "M 6 -26 C 4 -36 12 -42 18 -44 C 16 -54 24 -64 34 -66 C 50 -72 76 -74 104 -62 L 104 4 C 94 6 88 10 84 16 C 78 6 72 -4 64 -8 C 56 -14 50 -20 40 -24 C 28 -20 18 -22 6 -26 Z",
  africa:
    "M -2 -14 C 10 -22 30 -20 40 -18 C 50 -16 58 -12 60 -4 C 66 2 64 10 56 16 C 50 26 50 36 44 46 C 40 54 34 60 30 58 C 24 50 24 40 20 30 C 14 22 6 20 0 16 C -6 8 -6 -6 -2 -14 Z",
};

const DESERTS = [
  "M 4 -10 C 16 -16 40 -14 54 -8 C 56 0 48 4 30 4 C 16 4 6 2 4 -10 Z",
  "M 48 -22 C 60 -28 80 -30 92 -24 C 92 -14 80 -10 66 -10 C 56 -12 50 -16 48 -22 Z",
];

const CLOUDS: { x: number; y: number; s: number }[] = [
  { x: -36, y: -30, s: 1 },
  { x: -72, y: 54, s: 1.2 },
  { x: 74, y: -52, s: 0.9 },
  { x: 62, y: 66, s: 1 },
  { x: 0, y: 74, s: 0.8 },
];

export type EarthProps = { x: number; y: number; size: number; rotate?: number };

export const Earth: React.FC<EarthProps> = ({ x, y, size, rotate }) => {
  const lands: string[] = [LAND.northAmerica, LAND.greenland, LAND.southAmerica, LAND.eurasia, LAND.africa];
  const ink = Math.max(1.2, 1600 / size); // ~detail line in screen px, never vanishing
  return (
    <PlanetFrame x={x} y={y} size={size} rotate={rotate}>
      <rect x={-100} y={-100} width={200} height={200} fill={C.ocean} />
      {/* shallow-water halo */}
      {lands.map((d, i) => (
        <path key={`h${i}`} d={d} fill={C.shallow} stroke={C.shallow} strokeWidth={9} strokeLinejoin="round" />
      ))}
      {lands.map((d, i) => (
        <path key={`l${i}`} d={d} fill={i === 1 ? C.ice : C.land} />
      ))}
      {DESERTS.map((d, i) => (
        <path key={`d${i}`} d={d} fill={C.desert} />
      ))}
      {lands.map((d, i) => (
        <path key={`o${i}`} d={d} fill="none" stroke={COLORS.ink} strokeWidth={ink} strokeLinejoin="round" />
      ))}
      <ellipse cx={0} cy={102} rx={64} ry={16} fill={C.ice} stroke={COLORS.ink} strokeWidth={ink} />
      {CLOUDS.map((c, i) => (
        <path
          key={`c${i}`}
          transform={`translate(${c.x} ${c.y}) scale(${c.s})`}
          d="M -14 4 C -17 -4 -9 -8 -4 -4 C -2 -12 10 -12 12 -4 C 18 -6 22 2 16 6 Z"
          fill={C.cloud}
          stroke={COLORS.ink}
          strokeWidth={ink / c.s}
          strokeLinejoin="round"
        />
      ))}
    </PlanetFrame>
  );
};
