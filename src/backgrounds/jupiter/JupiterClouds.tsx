import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, LINE } from "../../characters/style";
import { CLOUD_PALETTES, JUPITER, JUPITER_SKY } from "../palette";
import { Cloud } from "../parts/Cloud";
import { wavyBand } from "../parts/Planet";
import { Stars } from "../space/SpaceBackdrop";

// "Standing on Jupiter" scene, in two layers so characters can sink into the clouds:
//   <JupiterCloudsBack />  <Stix y={JUPITER_CLOUDS.ground} />  <JupiterCloudsFront />
// drift: horizontal scroll in px (animate it, e.g. frame * 2). Every layer loops seamlessly.

const W = 1080;
const H = 1920;

export const JUPITER_CLOUDS = {
  /** y where characters stand on the cloud sea */
  ground: 1580,
  seaTop: 1560,
} as const;

export type JupiterCloudsProps = { time?: "day" | "night"; drift?: number };

type RowItem = { x: number; y: number; w: number; v: 0 | 1 | 2; flip?: boolean };

const FAR: RowItem[] = [
  { x: 120, y: 1060, w: 230, v: 1 },
  { x: 460, y: 980, w: 200, v: 0 },
  { x: 780, y: 1100, w: 260, v: 2 },
  { x: 1010, y: 1000, w: 180, v: 1, flip: true },
];
const MID: RowItem[] = [
  { x: 200, y: 1380, w: 360, v: 0 },
  { x: 640, y: 1320, w: 320, v: 2, flip: true },
  { x: 990, y: 1420, w: 340, v: 1 },
];
const FRONT: RowItem[] = [
  { x: 110, y: 1830, w: 460, v: 2 },
  { x: 560, y: 1890, w: 520, v: 0, flip: true },
  { x: 970, y: 1810, w: 440, v: 1 },
];

const wrap = (v: number, m: number) => ((v % m) + m) % m;

const CloudRow: React.FC<{ items: RowItem[]; offset: number; night: boolean }> = ({
  items,
  offset,
  night,
}) => {
  const o = wrap(offset, W);
  const palette = night ? CLOUD_PALETTES.jupiterNight : CLOUD_PALETTES.jupiter;
  return (
    <>
      {[o, o - W].map((shift) =>
        items.map((c, i) => (
          <Cloud
            key={`${shift}-${i}`}
            x={c.x + shift}
            y={c.y}
            width={c.w}
            variant={c.v}
            flip={c.flip}
            palette={palette}
          />
        )),
      )}
    </>
  );
};

export const Sky: React.FC<{ night: boolean }> = ({ night }) => {
  const bands = night ? JUPITER_SKY.night : JUPITER_SKY.day;
  const stops = [0, 520, 860, 1160, H];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {bands.map((c, i) => (
        <rect key={c} x={0} y={stops[i]} width={W} height={stops[i + 1] - stops[i]} fill={c} />
      ))}
    </svg>
  );
};

// Jupiter's moons at night (Io, Europa, Ganymede), a tiny far-away Sun by day.
export const SkyObjects: React.FC<{ night: boolean }> = ({ night }) => (
  <svg width={W} height={H} style={{ position: "absolute" }}>
    {night ? (
      <g stroke={COLORS.ink} strokeWidth={6}>
        <circle cx={210} cy={300} r={34} fill="#F4D35E" />
        <circle cx={860} cy={440} r={24} fill="#E8E1D3" />
        <circle cx={640} cy={200} r={42} fill="#B8AFA3" />
      </g>
    ) : (
      <circle cx={820} cy={320} r={38} fill="#FFF6D8" stroke={COLORS.ink} strokeWidth={6} />
    )}
  </svg>
);

const CloudSea: React.FC<{ night: boolean; offset: number }> = ({ night, offset }) => {
  const top = JUPITER_CLOUDS.seaTop;
  const bump = 60;
  const from = -1200;
  const to = W + 1200;
  let edge = `M ${from} ${H + 20} L ${from} ${top}`;
  for (let x = from; x < to; x += bump * 2) edge += ` A ${bump} ${bump} 0 0 1 ${x + bump * 2} ${top}`;
  edge += ` L ${to} ${H + 20} Z`;
  const body = night ? CLOUD_PALETTES.jupiterNight.body : JUPITER.cream;
  const stripes = night
    ? ["#7A6A9E", "#5E4F84", "#7A6A9E"]
    : [JUPITER.light, JUPITER.rust, JUPITER.orange];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <g transform={`translate(${wrap(offset, bump * 2)} 0)`}>
        <path d={edge} fill={body} />
        <path d={wavyBand(1650, 1685, 8, 60, from, to)} fill={stripes[0]} />
        <path d={wavyBand(1740, 1768, 7, 60, from, to)} fill={stripes[1]} />
        <path d={wavyBand(1830, 1870, 8, 60, from, to)} fill={stripes[2]} />
        <path d={edge} fill="none" stroke={COLORS.ink} strokeWidth={LINE.main} strokeLinejoin="round" />
      </g>
    </svg>
  );
};

export const JupiterCloudsBack: React.FC<JupiterCloudsProps> = ({ time = "day", drift = 0 }) => {
  const night = time === "night";
  return (
    <AbsoluteFill>
      <Sky night={night} />
      {night && <Stars count={45} maxY={1000} seed="jupiter-night" />}
      <SkyObjects night={night} />
      <CloudRow items={FAR} offset={drift * 0.3} night={night} />
      <CloudRow items={MID} offset={drift * 0.6} night={night} />
      <CloudSea night={night} offset={drift} />
    </AbsoluteFill>
  );
};

export const JupiterCloudsFront: React.FC<JupiterCloudsProps> = ({ time = "day", drift = 0 }) => (
  <AbsoluteFill>
    <CloudRow items={FRONT} offset={drift * 1.4} night={time === "night"} />
  </AbsoluteFill>
);
