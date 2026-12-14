import React from "react";
import { AbsoluteFill, random } from "remotion";
import { COLORS, LINE, ROUND } from "../../characters/style";
import { CLOUD_PALETTES } from "../palette";
import { Cloud } from "../parts/Cloud";
import { Stars } from "../space/SpaceBackdrop";
import { ExtrasCuesContext, ExtrasName, SceneExtras } from "../extras/SceneExtras";

// Generic "back on Earth" outdoor scene: sky, sun/moon, clouds, hills, a tree, grass.
// Two layers, like JupiterClouds:
//   <EarthSurfaceBack />  <Stix y={EARTH_SURFACE.ground} />  <EarthSurfaceFront />
// drift: horizontal cloud scroll in px (loops).

const W = 1080;
const H = 1920;

export const EARTH_SURFACE = {
  /** y where characters stand */
  ground: 1520,
} as const;

const PAL = {
  day: {
    sky: ["#7EC8F5", "#93D2F7", "#A8DCF9", "#BDE6FB"],
    hillFar: "#A9DB97",
    hill: "#8FCF7B",
    ground: "#7CC36A",
    grass: "#5FAE55",
    trunk: "#A86B3C",
    leaves: "#5FAE55",
    leavesLight: "#7CC36A",
    flower: ["#FF5A5F", "#FFD23F", "#FFFFFF"],
  },
  night: {
    sky: ["#1B1836", "#241F45", "#2E2754", "#3A3166"],
    hillFar: "#4F6E63",
    hill: "#46665A",
    ground: "#3F5F4C",
    grass: "#324C3D",
    trunk: "#6B4A33",
    leaves: "#35503F",
    leavesLight: "#41604C",
    flower: ["#B05A6A", "#B8A35A", "#B9BFD0"],
  },
} as const;

// Snowy versions (EP003 Christmas): same sky, white ground with cool shade, a decorated pine instead of the round tree.
const SNOW = {
  day: { hillFar: "#E4EEF8", hill: "#F2F7FC", ground: "#FFFFFF", groundShade: "#DCE8F4", pine: "#2F7A55", pineDark: "#23603F" },
  night: { hillFar: "#7D86B4", hill: "#9AA3CB", ground: "#B9C1E0", groundShade: "#A3ACD2", pine: "#2A4A45", pineDark: "#203A36" },
} as const;
const LIGHTS = ["#FF5A5F", "#FFD23F", "#3A86FF", "#7CDB8A"];

/** Earth sky bands (top → horizon), for scenes that reuse the sky without the ground. */
export const EARTH_SKY = { day: PAL.day.sky, night: PAL.night.sky } as const;

export type EarthSurfaceProps = {
  time?: "day" | "night";
  drift?: number;
  /** snowy ground, a decorated pine and falling snow */
  snow?: boolean;
  /** frame, for the falling snow, twinkling lights and extras */
  t?: number;
  /** background extras (little side stories behind the cast) */
  extras?: ExtrasName;
};

const wrap = (v: number, m: number) => ((v % m) + m) % m;
const line = { stroke: COLORS.ink, strokeWidth: LINE.main, ...ROUND };

const CLOUDS: { x: number; y: number; w: number; v: 0 | 1 | 2; flip?: boolean }[] = [
  { x: 180, y: 560, w: 300, v: 0 },
  { x: 620, y: 470, w: 240, v: 2, flip: true },
  { x: 940, y: 720, w: 280, v: 1 },
];

const Sky: React.FC<{ night: boolean; drift: number }> = ({ night, drift }) => {
  const p = night ? PAL.night : PAL.day;
  const stops = [0, 520, 860, 1160, H];
  const o = wrap(drift * 0.5, W);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {p.sky.map((c, i) => (
          <rect key={c} x={0} y={stops[i]} width={W} height={stops[i + 1] - stops[i]} fill={c} />
        ))}
      </svg>
      {night && <Stars count={50} maxY={1100} seed="earth-night" />}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {night ? (
          // crescent moon
          <path
            d="M 860 230 A 80 80 0 1 0 900 380 A 64 64 0 1 1 860 230 Z"
            fill="#FFF6D8"
            {...line}
          />
        ) : (
          <g>
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i * Math.PI) / 4;
              return (
                <path
                  key={i}
                  d={`M ${840 + Math.cos(a) * 100} ${300 + Math.sin(a) * 100} L ${840 + Math.cos(a) * 130} ${300 + Math.sin(a) * 130}`}
                  {...line}
                  strokeWidth={LINE.detail}
                />
              );
            })}
            <circle cx={840} cy={300} r={72} fill={COLORS.yellow} {...line} />
          </g>
        )}
      </svg>
      {[o, o - W].map((shift) =>
        CLOUDS.map((c, i) => (
          <Cloud
            key={`${shift}-${i}`}
            x={c.x + shift}
            y={c.y}
            width={c.w}
            variant={c.v}
            flip={c.flip}
            palette={night ? CLOUD_PALETTES.jupiterNight : CLOUD_PALETTES.earth}
          />
        )),
      )}
    </>
  );
};

type LandProps = { night: boolean; t: number; extras: ExtrasName };

const Land: React.FC<LandProps> = ({ night, t, extras }) => {
  const p = night ? PAL.night : PAL.day;
  const g = EARTH_SURFACE.ground;
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <SceneExtras name={extras} slot="behind" t={t} night={night} />
      {/* far hills */}
      <path d={`M -40 ${H} L -40 1260 Q 220 1090 520 1250 Q 760 1120 1120 1230 L 1120 ${H} Z`} fill={p.hillFar} {...line} />
      <SceneExtras name={extras} slot="far" t={t} night={night} />
      <path d={`M -40 ${H} L -40 1380 Q 300 1260 640 1390 Q 900 1300 1120 1360 L 1120 ${H} Z`} fill={p.hill} {...line} />

      {/* tree (left) */}
      <path d="M 150 1470 L 160 1250 L 200 1250 L 212 1470 Z" fill={p.trunk} {...line} />
      <g {...line}>
        <circle cx={110} cy={1180} r={90} fill={p.leaves} />
        <circle cx={260} cy={1170} r={95} fill={p.leaves} />
        <circle cx={185} cy={1080} r={110} fill={p.leavesLight} />
      </g>

      {/* ground */}
      <path d={`M -40 ${H + 20} L -40 ${g - 40} Q 540 ${g - 90} 1120 ${g - 30} L 1120 ${H + 20} Z`} fill={p.ground} {...line} />
      <path d={`M -40 ${H + 20} L -40 1760 Q 540 1720 1120 1780 L 1120 ${H + 20} Z`} fill={p.grass} />

      {/* grass tufts */}
      {[
        [90, 1600], [330, 1560], [700, 1590], [930, 1540], [520, 1700], [180, 1720], [860, 1700],
      ].map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          d={`M ${x - 14} ${y} L ${x - 8} ${y - 22} M ${x} ${y} L ${x} ${y - 30} M ${x + 14} ${y} L ${x + 8} ${y - 22}`}
          stroke={p.grass}
          strokeWidth={LINE.detail}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

// "broken" cue timing (frames after the key word): lights pop out one by one, the star wobbles, then falls
const BREAK = { popEvery: 2, spark: 5, wobble: 7, gravity: 3.2, driftX: 3, spin: 11, bounce: 8 };
const LIGHT_ORDER = [4, 0, 7, 2, 5, 8, 1, 6, 3]; // pop order of the 9 lights (scattered, not top to bottom)

// Decorated pine: three stacked triangles with snow caps, light bulbs that twinkle, a star on top.
// With a "broken" cue the lights pop out and the star topples into the snow (and it stays like that).
const Pine: React.FC<{ x: number; base: number; night: boolean; t: number }> = ({ x, base, night, t }) => {
  const p = night ? SNOW.night : SNOW.day;
  const breaks = React.useContext(ExtrasCuesContext).tree ?? [];
  const brokeAt = breaks.length ? breaks[0].key : null;
  const k = brokeAt === null ? -1 : t - brokeAt; // frames since the break (< 0 = still whole)
  // star: wobble on its tip, then fall with gravity, spin, bounce once and lie in the snow
  const starY0 = base - 470;
  const restY = base - 22;
  const fallFrames = Math.sqrt((2 * (restY - starY0)) / BREAK.gravity);
  let star = { dx: 0, dy: 0, rot: 0 };
  if (k >= 0 && k < BREAK.wobble) star = { dx: 0, dy: 0, rot: Math.sin(k * 1.7) * 20 };
  else if (k >= BREAK.wobble) {
    const f = Math.min(k - BREAK.wobble, fallFrames);
    const b = k - BREAK.wobble - fallFrames; // frames since it hit the snow
    const hop = b > 0 && b < BREAK.bounce ? Math.sin((Math.PI * b) / BREAK.bounce) * 34 : 0;
    star = { dx: f * BREAK.driftX + Math.max(0, Math.min(b, BREAK.bounce)) * 2, dy: 0.5 * BREAK.gravity * f * f - hop, rot: f * BREAK.spin + Math.max(0, Math.min(b, BREAK.bounce)) * 3 };
  }
  const landed = k >= BREAK.wobble + fallFrames ? k - BREAK.wobble - fallFrames : -1;
  const tiers = [
    { y: base - 120, w: 170, h: 170 },
    { y: base - 230, w: 140, h: 150 },
    { y: base - 330, w: 105, h: 130 },
  ];
  const lights: [number, number][] = [
    [x - 110, base - 140], [x - 40, base - 128], [x + 40, base - 128], [x + 110, base - 140],
    [x - 80, base - 250], [x, base - 240], [x + 80, base - 250],
    [x - 45, base - 352], [x + 45, base - 352],
  ];
  return (
    <g>
      <rect x={x - 20} y={base - 120} width={40} height={120} fill={PAL.day.trunk} {...line} />
      {tiers.map((r, i) => (
        <g key={i}>
          <path d={`M ${x - r.w} ${r.y} L ${x} ${r.y - r.h} L ${x + r.w} ${r.y} Z`} fill={i % 2 ? p.pineDark : p.pine} {...line} />
          {/* snow cap along the bottom edge */}
          <path
            d={`M ${x - r.w} ${r.y} Q ${x - r.w * 0.5} ${r.y - 26} ${x} ${r.y - 8} Q ${x + r.w * 0.5} ${r.y - 26} ${x + r.w} ${r.y}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={14}
            {...ROUND}
          />
        </g>
      ))}
      {lights.map(([lx, ly], i) => {
        const popAt = 1 + LIGHT_ORDER.indexOf(i) * BREAK.popEvery;
        const sinceOut = k - popAt;
        const out = sinceOut >= 0;
        const on = !out && Math.floor(t / 12 + i) % 3 !== 0;
        const r = sinceOut >= 0 && sinceOut < 2 ? 15 : 11; // little swell as it blows
        return (
          <g key={i}>
            <circle cx={lx} cy={ly} r={r} fill={on ? LIGHTS[i % LIGHTS.length] : "#4A4F6A"} stroke={COLORS.ink} strokeWidth={5} />
            {sinceOut >= 0 && sinceOut < BREAK.spark &&
              [0, 1, 2, 3].map((j) => {
                const a = Math.PI / 4 + (j * Math.PI) / 2;
                const d0 = 16 + sinceOut * 5;
                return (
                  <line
                    key={j}
                    x1={lx + Math.cos(a) * d0}
                    y1={ly + Math.sin(a) * d0}
                    x2={lx + Math.cos(a) * (d0 + 14)}
                    y2={ly + Math.sin(a) * (d0 + 14)}
                    stroke={COLORS.yellow}
                    strokeWidth={6}
                    {...ROUND}
                  />
                );
              })}
          </g>
        );
      })}
      {/* snow puffs where the star lands */}
      {landed >= 0 && landed < 10 &&
        [-1, 0, 1].map((j) => (
          <circle
            key={j}
            cx={x + star.dx + j * (30 + landed * 4)}
            cy={restY + 20 - landed * 2}
            r={14 - landed}
            fill="#FFFFFF"
            stroke={COLORS.ink}
            strokeWidth={4}
          />
        ))}
      {/* star */}
      <path
        transform={`translate(${star.dx} ${star.dy}) rotate(${star.rot} ${x} ${starY0 + (k >= 0 && k < BREAK.wobble ? 40 : 0)})`}
        d={Array.from({ length: 10 }, (_, i) => {
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const r = i % 2 ? 18 : 42;
          return `${i ? "L" : "M"} ${x + Math.cos(a) * r} ${base - 470 + Math.sin(a) * r}`;
        }).join(" ") + " Z"}
        fill={COLORS.yellow}
        {...line}
        strokeWidth={LINE.detail}
      />
    </g>
  );
};

const SnowLand: React.FC<LandProps> = ({ night, t, extras }) => {
  const p = night ? SNOW.night : SNOW.day;
  const g = EARTH_SURFACE.ground;
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      <SceneExtras name={extras} slot="behind" t={t} night={night} />
      <path d={`M -40 ${H} L -40 1260 Q 220 1090 520 1250 Q 760 1120 1120 1230 L 1120 ${H} Z`} fill={p.hillFar} {...line} />
      <SceneExtras name={extras} slot="far" t={t} night={night} />
      <path d={`M -40 ${H} L -40 1380 Q 300 1260 640 1390 Q 900 1300 1120 1360 L 1120 ${H} Z`} fill={p.hill} {...line} />
      <Pine x={180} base={1470} night={night} t={t} />
      <path d={`M -40 ${H + 20} L -40 ${g - 40} Q 540 ${g - 90} 1120 ${g - 30} L 1120 ${H + 20} Z`} fill={p.ground} {...line} />
      {/* soft drifts: one shade colour, no gradient */}
      <path d={`M -40 ${H + 20} L -40 1760 Q 540 1720 1120 1780 L 1120 ${H + 20} Z`} fill={p.groundShade} />
      {[[120, 1640, 90], [600, 1660, 120], [960, 1620, 80]].map(([x, y, w]) => (
        <path key={x} d={`M ${x - w} ${y} Q ${x} ${y - 34} ${x + w} ${y}`} fill="none" stroke={p.groundShade} strokeWidth={LINE.detail} {...ROUND} />
      ))}
    </svg>
  );
};

/** Falling snow, deterministic. `layer` back = small slow flakes, front = fewer, bigger, faster. */
export const Snowfall: React.FC<{ t: number; layer: "back" | "front"; night: boolean }> = ({ t, layer, night }) => {
  const front = layer === "front";
  const n = front ? 14 : 46;
  const fill = night ? "#E8ECFA" : "#FFFFFF";
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {Array.from({ length: n }, (_, i) => {
        const k = `${layer}-${i}`;
        const r = front ? 9 + random(`sr-${k}`) * 7 : 4 + random(`sr-${k}`) * 4;
        const speed = front ? 4 + random(`sv-${k}`) * 2 : 1.6 + random(`sv-${k}`) * 1.4;
        const y = wrap(random(`sy-${k}`) * (H + 100) + t * speed, H + 100) - 50;
        const x = wrap(random(`sx-${k}`) * W + Math.sin(t / (30 + random(`sp-${k}`) * 30) + i) * 24 - t * 0.4, W);
        // front flakes keep clear of the middle so they never sit on a face for long
        if (front && x > 300 && x < 780 && y > 500 && y < 1100) return null;
        return <circle key={k} cx={x} cy={y} r={r} fill={fill} stroke={front ? COLORS.ink : undefined} strokeWidth={front ? 4 : 0} />;
      })}
    </svg>
  );
};

export const EarthSurfaceBack: React.FC<EarthSurfaceProps> = ({ time = "day", drift = 0, snow = false, t = 0, extras = "none" }) => {
  const night = time === "night";
  return (
    <AbsoluteFill>
      <Sky night={night} drift={drift} />
      <SceneExtras name={extras} slot="sky" t={t} night={night} />
      {snow && <Snowfall t={t} layer="back" night={night} />}
      {snow ? <SnowLand night={night} t={t} extras={extras} /> : <Land night={night} t={t} extras={extras} />}
    </AbsoluteFill>
  );
};

// Flowers + a bush in the foreground, drawn over the characters' feet area edges.
export const EarthSurfaceFront: React.FC<EarthSurfaceProps> = ({ time = "day", snow = false, t = 0 }) => {
  if (snow) {
    const night = time === "night";
    const sp = night ? SNOW.night : SNOW.day;
    return (
      <AbsoluteFill>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* snow bank in the corner instead of the bush + flowers */}
          <path
            d={`M 740 ${H + 20} Q 760 1770 860 1776 Q 910 1700 1000 1730 Q 1080 1700 1120 1760 L 1120 ${H + 20} Z`}
            fill={sp.ground}
            {...line}
          />
          <path d="M 800 1840 Q 900 1810 1000 1830" fill="none" stroke={sp.groundShade} strokeWidth={LINE.detail} {...ROUND} />
        </svg>
        <Snowfall t={t} layer="front" night={night} />
      </AbsoluteFill>
    );
  }
  const p = time === "night" ? PAL.night : PAL.day;
  const flowers: [number, number, number][] = [
    [60, 1830, 0], [140, 1870, 1], [960, 1850, 2], [1030, 1800, 0], [880, 1890, 1],
  ];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <path
          d={`M 760 ${H + 20} Q 760 1760 860 1770 Q 900 1690 990 1720 Q 1080 1690 1120 1760 L 1120 ${H + 20} Z`}
          fill={p.leaves}
          {...line}
        />
        {flowers.map(([x, y, c]) => (
          <g key={`${x}-${y}`}>
            <path d={`M ${x} ${y} L ${x} ${y + 60}`} {...line} strokeWidth={LINE.detail} stroke={p.grass} />
            {[0, 72, 144, 216, 288].map((a) => (
              <circle
                key={a}
                cx={x + Math.cos((a * Math.PI) / 180) * 16}
                cy={y + Math.sin((a * Math.PI) / 180) * 16}
                r={12}
                fill={p.flower[c]}
                stroke={COLORS.ink}
                strokeWidth={5}
              />
            ))}
            <circle cx={x} cy={y} r={9} fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth={5} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
