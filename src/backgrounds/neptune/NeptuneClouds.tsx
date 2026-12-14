import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, LINE, ROUND } from "../../characters/style";
import { CLOUD_PALETTES, NEPTUNE, NEPTUNE_SKY } from "../palette";
import { Cloud } from "../parts/Cloud";
import { PlanetFrame, wavyBand } from "../parts/Planet";
import { Stars } from "../space/SpaceBackdrop";

// "Standing on Neptune" scene, built like JupiterClouds (EP002):
//   <NeptuneCloudsBack />  <Stix y={NEPTUNE_CLOUDS.ground} />  <NeptuneCloudsFront />
// Flat blue ice-giant cloud deck + white wind streaks ("windiest world").
// drift: horizontal scroll in px (animate it, e.g. frame * 1.2). Wind streaks move 3x faster.

const W = 1080;
const H = 1920;

export const NEPTUNE_CLOUDS = {
  /** y where characters stand on the cloud deck */
  ground: 1580,
  seaTop: 1560,
} as const;

export type NeptuneCloudsProps = { time?: "day" | "night"; drift?: number };

type RowItem = { x: number; y: number; w: number; v: 0 | 1 | 2; flip?: boolean };

const FAR: RowItem[] = [
  { x: 150, y: 1080, w: 240, v: 1 },
  { x: 520, y: 1010, w: 210, v: 2, flip: true },
  { x: 860, y: 1120, w: 250, v: 0 },
];
const MID: RowItem[] = [
  { x: 160, y: 1400, w: 340, v: 2 },
  { x: 600, y: 1340, w: 300, v: 1, flip: true },
  { x: 960, y: 1430, w: 330, v: 0 },
];
const FRONT: RowItem[] = [
  { x: 130, y: 1840, w: 460, v: 1 },
  { x: 600, y: 1895, w: 500, v: 2, flip: true },
  { x: 1000, y: 1820, w: 420, v: 0 },
];

// Wind streaks (x = tail start, len = length to the right, curl = little loop at the front).
export type Streak = { x: number; y: number; len: number; curl?: boolean };
const SKY_STREAKS: Streak[] = [
  { x: 60, y: 640, len: 260, curl: true },
  { x: 560, y: 560, len: 200 },
  { x: 380, y: 780, len: 320, curl: true },
  { x: 820, y: 720, len: 180 },
  { x: 120, y: 920, len: 220 },
  { x: 640, y: 900, len: 280, curl: true },
  { x: 300, y: 1200, len: 240, curl: true },
  { x: 760, y: 1250, len: 200 },
];
const FRONT_STREAKS: Streak[] = [
  { x: 40, y: 1700, len: 300, curl: true },
  { x: 620, y: 1660, len: 260 },
];

const wrap = (v: number, m: number) => ((v % m) + m) % m;

const streakPath = (s: Streak) => {
  const end = s.x + s.len;
  return s.curl
    ? `M ${s.x} ${s.y} H ${end} q 34 0 34 -26 q 0 -22 -22 -22 q -18 0 -16 18`
    : `M ${s.x} ${s.y} H ${end}`;
};

/** Seamless looping wind streaks. */
export const WindStreaks: React.FC<{ items: Streak[]; offset: number; color: string; width?: number }> = ({
  items,
  offset,
  color,
  width = 9,
}) => {
  const o = wrap(offset, W);
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {[o, o - W].map((shift) => (
        <g key={shift} transform={`translate(${shift} 0)`} opacity={0.75}>
          {items.map((s, i) => (
            <path key={i} d={streakPath(s)} fill="none" stroke={color} strokeWidth={width} {...ROUND} />
          ))}
        </g>
      ))}
    </svg>
  );
};

const CloudRow: React.FC<{ items: RowItem[]; offset: number; night: boolean }> = ({ items, offset, night }) => {
  const o = wrap(offset, W);
  const palette = night ? CLOUD_PALETTES.neptuneNight : CLOUD_PALETTES.neptune;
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

export const NeptuneSky: React.FC<{ night: boolean }> = ({ night }) => {
  const bands = night ? NEPTUNE_SKY.night : NEPTUNE_SKY.day;
  const stops = [0, 520, 860, 1160, H];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {bands.map((c, i) => (
        <rect key={c} x={0} y={stops[i]} width={W} height={stops[i + 1] - stops[i]} fill={c} />
      ))}
    </svg>
  );
};

/** Triton, Neptune's big moon: pinkish-grey with darker patches. */
export const Triton: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <PlanetFrame x={x} y={y} size={size}>
    <rect x={-100} y={-100} width={200} height={200} fill={NEPTUNE.triton} />
    <path d="M -100 30 C -40 10 10 60 100 30 L 100 100 L -100 100 Z" fill={NEPTUNE.tritonDark} />
    <ellipse cx={-30} cy={-30} rx={16} ry={10} fill={NEPTUNE.tritonDark} />
    <ellipse cx={30} cy={-50} rx={10} ry={7} fill={NEPTUNE.tritonDark} />
    <ellipse cx={45} cy={-5} rx={13} ry={8} fill={NEPTUNE.tritonDark} />
  </PlanetFrame>
);

// Night: Triton. Day: a tiny, very far-away Sun (smaller than Jupiter's).
export const NeptuneSkyObjects: React.FC<{ night: boolean }> = ({ night }) =>
  night ? (
    <Triton x={790} y={330} size={190} />
  ) : (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <circle cx={830} cy={300} r={20} fill="#FFF6D8" stroke={COLORS.ink} strokeWidth={5} />
    </svg>
  );

const CloudDeck: React.FC<{ night: boolean; offset: number }> = ({ night, offset }) => {
  const top = NEPTUNE_CLOUDS.seaTop;
  const bump = 70;
  const from = -1200;
  const to = W + 1200;
  // Lower, longer bumps than Jupiter's sea: a flatter, wind-combed deck.
  let edge = `M ${from} ${H + 20} L ${from} ${top}`;
  for (let x = from; x < to; x += bump * 2) edge += ` A ${bump * 1.4} ${bump} 0 0 1 ${x + bump * 2} ${top}`;
  edge += ` L ${to} ${H + 20} Z`;
  const body = night ? CLOUD_PALETTES.neptuneNight.body : CLOUD_PALETTES.neptune.body;
  const stripes = night ? ["#5367AC", "#3F5194", "#5367AC"] : [NEPTUNE.light, NEPTUNE.deep, NEPTUNE.mid];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <g transform={`translate(${wrap(offset, bump * 2)} 0)`}>
        <path d={edge} fill={body} />
        <path d={wavyBand(1650, 1680, 6, 70, from, to)} fill={stripes[0]} />
        <path d={wavyBand(1740, 1764, 5, 70, from, to)} fill={stripes[1]} />
        <path d={wavyBand(1830, 1872, 6, 70, from, to)} fill={stripes[2]} />
        <path d={edge} fill="none" stroke={COLORS.ink} strokeWidth={LINE.main} strokeLinejoin="round" />
      </g>
    </svg>
  );
};

export const NeptuneCloudsBack: React.FC<NeptuneCloudsProps> = ({ time = "day", drift = 0 }) => {
  const night = time === "night";
  const streak = night ? "#8FA2E0" : NEPTUNE.streak;
  return (
    <AbsoluteFill>
      <NeptuneSky night={night} />
      {night && <Stars count={45} maxY={1000} seed="neptune-night" />}
      <NeptuneSkyObjects night={night} />
      <WindStreaks items={SKY_STREAKS} offset={drift * 3} color={streak} />
      <CloudRow items={FAR} offset={drift * 0.4} night={night} />
      <CloudRow items={MID} offset={drift * 0.8} night={night} />
      <CloudDeck night={night} offset={drift} />
    </AbsoluteFill>
  );
};

export const NeptuneCloudsFront: React.FC<NeptuneCloudsProps> = ({ time = "day", drift = 0 }) => {
  const night = time === "night";
  return (
    <AbsoluteFill>
      <WindStreaks items={FRONT_STREAKS} offset={drift * 4} color={night ? "#8FA2E0" : NEPTUNE.streak} />
      <CloudRow items={FRONT} offset={drift * 1.6} night={night} />
    </AbsoluteFill>
  );
};
