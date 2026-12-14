import React from "react";
import { AbsoluteFill, random } from "remotion";
import { COLORS, ROUND } from "../../characters/style";
import { EARTH_SKY } from "../earth/EarthSurface";
import { SkyObjects } from "../jupiter/JupiterClouds";
import { windSway } from "../../animations/actions";
import { NeptuneSkyObjects } from "../neptune/NeptuneClouds";
import { CLOUD_PALETTES, CloudPalette, JUPITER_SKY, NEPTUNE_SKY, SPACE } from "../palette";
import { Cloud } from "../parts/Cloud";
import { Stars } from "../space/SpaceBackdrop";

// "Falling through the sky" version of a scene: the sky of that background (no ground),
// clouds and speed lines streaming upwards. Two layers like the other scenes:
//   <FallBack/> → falling character → <FallFront/>
// t = frames since the fall started (drives the scroll, loops forever).

const W = 1080;
const H = 1920;

export type FallSkyName =
  | "jupiter-day"
  | "jupiter-night"
  | "earth-day"
  | "earth-night"
  | "earth-snow-day"
  | "earth-snow-night"
  | "space"
  | "space-neptune"
  | "neptune-day"
  | "neptune-night"
  | "shop-app"
  | "phone-feed"
  | "school"
  | "court-night";

type Look = { bands: readonly string[]; clouds: CloudPalette; stars: boolean; lines: string };
const LOOKS: Record<FallSkyName, Look> = {
  "jupiter-day": { bands: JUPITER_SKY.day, clouds: CLOUD_PALETTES.jupiter, stars: false, lines: "#FBE3B8" },
  "jupiter-night": { bands: JUPITER_SKY.night, clouds: CLOUD_PALETTES.jupiterNight, stars: true, lines: "#9C8BB8" },
  "earth-day": { bands: EARTH_SKY.day, clouds: CLOUD_PALETTES.earth, stars: false, lines: "#FFFFFF" },
  "earth-night": { bands: EARTH_SKY.night, clouds: CLOUD_PALETTES.jupiterNight, stars: true, lines: "#9C8BB8" },
  "earth-snow-day": { bands: EARTH_SKY.day, clouds: CLOUD_PALETTES.earth, stars: false, lines: "#FFFFFF" },
  "earth-snow-night": { bands: EARTH_SKY.night, clouds: CLOUD_PALETTES.jupiterNight, stars: true, lines: "#9C8BB8" },
  space: { bands: [SPACE.sky, SPACE.sky, SPACE.sky, SPACE.sky], clouds: CLOUD_PALETTES.jupiterNight, stars: true, lines: "#9C8BB8" },
  "space-neptune": { bands: [SPACE.sky, SPACE.sky, SPACE.sky, SPACE.sky], clouds: CLOUD_PALETTES.neptuneNight, stars: true, lines: "#8FA2E0" },
  "neptune-day": { bands: NEPTUNE_SKY.day, clouds: CLOUD_PALETTES.neptune, stars: false, lines: "#F2F7FF" },
  "neptune-night": { bands: NEPTUNE_SKY.night, clouds: CLOUD_PALETTES.neptuneNight, stars: true, lines: "#8FA2E0" },
  "shop-app": { bands: EARTH_SKY.day, clouds: CLOUD_PALETTES.earth, stars: false, lines: "#FFFFFF" }, // falls into a daytime sky
  "phone-feed": { bands: EARTH_SKY.day, clouds: CLOUD_PALETTES.earth, stars: false, lines: "#FFFFFF" }, // falls into the pale feed backdrop
  school: { bands: EARTH_SKY.day, clouds: CLOUD_PALETTES.earth, stars: false, lines: "#FFFFFF" }, // falls into the pale classroom sky
  "court-night": { bands: ["#0F1733", "#151F43", "#1B2854", "#223264"], clouds: CLOUD_PALETTES.jupiterNight, stars: true, lines: "#9C8BB8" }, // falls into the night court sky
};

const wrap = (v: number, m: number) => ((v % m) + m) % m;

/** Clouds rising past the camera. speed = px per frame (faster = closer). */
const RisingClouds: React.FC<{ t: number; seed: string; count: number; speed: number; w: [number, number]; palette: CloudPalette; avoidX?: [number, number]; sway?: number }> = ({
  t,
  seed,
  count,
  speed,
  w,
  palette,
  avoidX,
  sway = 0,
}) => {
  const span = H + 700;
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        let x = random(`${seed}-x-${i}`) * W;
        // keep big front clouds off the character's body most of the time
        if (avoidX && x > avoidX[0] && x < avoidX[1]) x = x < (avoidX[0] + avoidX[1]) / 2 ? avoidX[0] - 60 : avoidX[1] + 60;
        // windy planet: blown side to side in the same gusts as Stix (each cloud slightly out of step)
        if (sway) x += windSway(t, 3 + i * 3) * sway;
        const y0 = (i / count) * span + random(`${seed}-y-${i}`) * 200;
        const y = wrap(y0 - t * speed, span) - 350;
        const width = w[0] + random(`${seed}-w-${i}`) * (w[1] - w[0]);
        return (
          <Cloud
            key={i}
            x={x}
            y={y}
            width={width}
            variant={(i % 3) as 0 | 1 | 2}
            flip={random(`${seed}-f-${i}`) > 0.5}
            palette={palette}
          />
        );
      })}
    </>
  );
};

/** Speed lines: thin rounded strokes rushing upwards. slant > 0 = blown sideways (x per y). */
const SpeedLines: React.FC<{ t: number; color: string; count?: number; slant?: number }> = ({ t, color, count = 14, slant = 0 }) => {
  const span = H + 600;
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {Array.from({ length: count }, (_, i) => {
        const len = 160 + random(`speed-l-${i}`) * 260;
        const y = wrap(random(`speed-y-${i}`) * span - t * 95, span) - 300;
        const x0 = 40 + random(`speed-x-${i}`) * (W - 80);
        // slanted lines travel along their own direction, wrapping sideways
        const x = slant ? wrap(x0 - t * 95 * slant + 300, W + 600) - 300 : x0;
        return <line key={i} x1={x} y1={y} x2={x + len * slant} y2={y + len} stroke={color} strokeWidth={8} opacity={0.75} {...ROUND} />;
      })}
    </svg>
  );
};

export const FallBack: React.FC<{ name: FallSkyName; t: number }> = ({ name, t }) => {
  const look = LOOKS[name];
  const stops = [0, 520, 860, 1160, H];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {look.bands.map((c, i) => (
          <rect key={i} x={0} y={stops[i]} width={W} height={stops[i + 1] - stops[i]} fill={c} />
        ))}
      </svg>
      {look.stars && <Stars count={50} maxY={1500} seed={`fall-${name}`} />}
      {name.startsWith("jupiter") && <SkyObjects night={name === "jupiter-night"} />}
      {name.startsWith("neptune") && <NeptuneSkyObjects night={name === "neptune-night"} />}
      <RisingClouds t={t} seed={`fall-far-${name}`} count={6} speed={22} w={[160, 240]} palette={look.clouds} sway={name.startsWith("neptune") ? 45 : 0} />
      <SpeedLines t={t} color={look.lines} slant={name.startsWith("neptune") ? -0.45 : 0} count={name.startsWith("neptune") ? 18 : 14} />
    </AbsoluteFill>
  );
};

// Neptune: big front clouds stay at the screen edges and gust in and out (never parked on Bulb).
export const FallFront: React.FC<{ name: FallSkyName; t: number; avoidX?: [number, number] }> = ({ name, t, avoidX }) => (
  <AbsoluteFill>
    <RisingClouds t={t} seed={`fall-near-${name}`} count={3} speed={70} w={[380, 520]} palette={LOOKS[name].clouds} avoidX={name.startsWith("neptune") ? [60, 1020] : avoidX} sway={name.startsWith("neptune") ? 110 : 0} />
  </AbsoluteFill>
);

/** Little dust/cloud puffs where Stix touches down. k = frames since touchdown. */
export const LandingPuffs: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  if (k < 0 || k > 22) return null;
  const p = k / 22;
  const spread = 60 + p * 220;
  const size = 120 + p * 80;
  return (
    <AbsoluteFill style={{ opacity: 1 - p * p }}>
      {[-1, 1].map((s) => (
        <Cloud key={s} x={x + s * spread} y={y - 30 - p * 40} width={size} variant={s < 0 ? 0 : 2} flip={s > 0} palette={CLOUD_PALETTES.earth} />
      ))}
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {[-1, 1].map((s) => (
          <line key={s} x1={x + s * 90} y1={y - 120} x2={x + s * (130 + p * 60)} y2={y - 190 - p * 50} stroke={COLORS.ink} strokeWidth={8} {...ROUND} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
