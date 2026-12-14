import React from "react";
import { interpolate } from "remotion";
import { COLORS, ROUND } from "../../characters/style";
import { HAT } from "../../characters/props/SantaHat";
import { Mini, MiniPose } from "./Mini";
import type { ScreenCue } from "../shop/ShopApp";
import type { BoardCue } from "../school/Classroom";
import type { FeedCue } from "../phonefeed/PhoneFeed";
import type { KeyCue } from "./KeysOverlay";
import type { CourtMoment } from "../court/Court";

// Background extras: little side stories playing behind the main cast, so there is always something to look at.
// Script top-level "extras": "christmas" (see SCRIPT-GUIDE.md). Scenes draw them into three slots, in scene
// coordinates (the camera moves them with the background):
//   sky    — after the sky, before the hills      (sleigh flying past the moon)
//   behind — before the far hill                  (heads that pop up from behind the hill)
//   far    — on the far hill, before the near hill (kids in a snowball fight)
// Placement rule: keep extras out of the middle of the frame (Stix x 90–590, Bulb's body x 710–930, y 760–1040) and
// mostly above the caption band (y 1170–1370), and keep them small and slow so the cast stays the focus.
// Zoom shots blow the far hill up ~3x around Bulb (view ~x 640–1000), so the kids stand at x 650 / 985 and the popper
// pops up at x 1045: on a Bulb zoom they sit at the frame edges or off it, never on him.
// A script line with "cue": "sleigh" times the sleigh to that line (dives past Bulb while it plays).

export const EXTRAS = ["christmas", "none"] as const;
export type ExtrasName = (typeof EXTRAS)[number];
export type ExtrasSlot = "sky" | "behind" | "far";

/** Line cues a script can give the extras ("cue" on a line). */
export const EXTRA_CUES = ["sleigh"] as const;
export type ExtraCue = (typeof EXTRA_CUES)[number];

/** Line cues for the decorated pine of the snow backgrounds (no "extras" needed): "broken" = on the line's
 *  key word the lights pop out one by one and the star topples off; it stays broken for the rest of the episode. */
export const TREE_CUES = ["broken"] as const;
export type TreeCue = (typeof TREE_CUES)[number];

/** What the episode tells the extras (React context, so the background layers need no new props). */
export type ExtrasCues = {
  /** sleigh passes timed to script lines: it dives past Bulb between `from` and `to` (frames). None = a pass every 10 s. */
  sleighs: { from: number; to: number }[];
  /** shop-app screen moments ("stock" / "rush" / "return") timed to script lines */
  screen: ScreenCue[];
  /** "broken" tree moments: `key` = frame of the line's key word */
  tree?: { key: number }[];
  /** school chalkboard moments (see SCHOOL_CUES): the drawing lands on `key` */
  board?: BoardCue[];
  /** key-monster moments (cue "keys"): the episode's first one is the swarm, later ones a single peeking key */
  keys?: KeyCue[];
  /** phone-feed screen moments (see PHONE_CUES): each card acts on `key` */
  phone?: FeedCue[];
  /** court-night moments (see COURT_CUES): party / credit / remix / flash land on `key` */
  court?: CourtMoment[];
};
export const ExtrasCuesContext = React.createContext<ExtrasCues>({ sleighs: [], screen: [] });

// y of the far hill's top edge at x (same curve as EarthSurface: M -40 1260 Q 220 1090 520 1250 Q 760 1120 1120 1230)
const quad = (p0: number, p1: number, p2: number, t: number) => (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t ** 2 * p2;
export const farHillY = (x: number) => {
  const seg = x < 520 ? [[-40, 1260], [220, 1090], [520, 1250]] : [[520, 1250], [760, 1120], [1120, 1230]];
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const d = Math.abs(quad(seg[0][0], seg[1][0], seg[2][0], t) - x);
    if (d < bestD) [bestD, best] = [d, quad(seg[0][1], seg[1][1], seg[2][1], t)];
  }
  return best;
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- snowball fight (far hill, both kids clear of Bulb's body) ----------
const KID_A = { x: 650, s: 0.95 };
const KID_B = { x: 985, s: 0.95 };
const POPPER_X = 1045; // pops up behind B, right of Bulb
const THROW = 90; // frames per throw; 3 throws per cycle: A→B, B→A, A→B who ducks, so it hits a head popping up behind
const FLY = [12, 34] as const; // ball leaves the hand / arrives

type Throw = { from: number; to: number; k: number; kind: 0 | 1 | 2 };
const throwAt = (t: number): Throw => {
  const k = ((t % (THROW * 3)) + THROW * 3) % (THROW * 3);
  const kind = Math.floor(k / THROW) as 0 | 1 | 2;
  const local = k % THROW;
  if (kind === 0) return { from: KID_A.x, to: KID_B.x, k: local, kind };
  if (kind === 1) return { from: KID_B.x, to: KID_A.x, k: local, kind };
  return { from: KID_A.x, to: POPPER_X, k: local, kind };
};

const headY = (x: number, s: number) => farHillY(x) + 18 - 124 * s;

const Puff: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  if (k < 0 || k > 10) return null;
  const r = interpolate(k, [0, 10], [6, 26]);
  return (
    <g opacity={interpolate(k, [0, 10], [1, 0])}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * r} cy={y + Math.sin((a * Math.PI) / 180) * r} r={9} fill="#FFFFFF" stroke={COLORS.ink} strokeWidth={4} />
      ))}
    </g>
  );
};

const Kid: React.FC<{ who: "A" | "B"; t: number; skin: string }> = ({ who, t, skin }) => {
  const me = who === "A" ? KID_A : KID_B;
  const th = throwAt(t);
  const throwing = th.from === me.x && th.kind !== 2 ? true : who === "A" && th.kind === 2;
  const hit = th.to === me.x && th.k >= FLY[1] && th.k < FLY[1] + 22;
  let pose: MiniPose = { armL: { a: -20, b: 10 }, armR: { a: 20, b: -10 } };
  let mouth: "smile" | "o" | "flat" = "smile";
  if (throwing) {
    // wind up (arm back) then fling forward on FLY[0]
    const wind = interpolate(th.k, [0, FLY[0] - 2, FLY[0] + 4, FLY[0] + 20], [20, 150, -30, 20], clamp);
    pose = { ...pose, armR: { a: wind, b: -20 }, tilt: interpolate(th.k, [0, FLY[0], FLY[0] + 10, 40], [0, 8, -6, 0], clamp) };
  } else if (hit) {
    const k = th.k - FLY[1];
    pose = { armL: { a: -120, b: 20 }, armR: { a: 120, b: -20 }, tilt: interpolate(k, [0, 4, 22], [0, -22, 0], clamp) };
    mouth = "o";
  } else {
    // scoop snow now and then
    const scoop = Math.max(0, Math.sin(t / 14 + (who === "A" ? 0 : 2)));
    pose = { ...pose, armR: { a: 20 + scoop * 30, b: -10 }, tilt: scoop * 6 };
  }
  // B ducks (squashes down) under the popper throw, so the ball sails over him
  const duck = who === "B" && th.kind === 2 ? interpolate(th.k, [FLY[0] - 4, FLY[0] + 4, FLY[1] + 8, FLY[1] + 20], [0, 1, 1, 0], clamp) : 0;
  if (duck > 0) mouth = "o";
  const y = farHillY(me.x) + 18;
  // A faces right, B faces left (flip)
  return (
    <g transform={`translate(${me.x} ${y}) scale(1 ${1 - duck * 0.45}) translate(${-me.x} ${-y})`}>
      <Mini x={me.x} y={y} scale={me.s} flip={who === "B"} pose={pose} skin={skin} hat="beanie" color={who === "A" ? "#FF5A5F" : "#3A86FF"} mouth={mouth} />
    </g>
  );
};

const Snowball: React.FC<{ t: number }> = ({ t }) => {
  const th = throwAt(t);
  const toY = th.kind === 2 ? farHillY(POPPER_X) - 70 : headY(th.to, KID_A.s);
  const fromY = headY(th.from, KID_A.s) + 20;
  const hitX = th.to + (th.to > th.from ? -14 : 14);
  if (th.k >= FLY[0] && th.k < FLY[1]) {
    const p = (th.k - FLY[0]) / (FLY[1] - FLY[0]);
    const x = th.from + (hitX - th.from) * p;
    const y = fromY + (toY - fromY) * p - Math.sin(p * Math.PI) * 70;
    return <circle cx={x} cy={y} r={10} fill="#FFFFFF" stroke={COLORS.ink} strokeWidth={4} />;
  }
  return <Puff x={hitX} y={toY} k={th.k - FLY[1]} />;
};

// A head pops up from behind the far hill right as the third snowball arrives, gets hit, ducks back down.
const Popper: React.FC<{ t: number; skin: string }> = ({ t, skin }) => {
  const th = throwAt(t);
  if (th.kind !== 2) return null;
  const rise = interpolate(th.k, [FLY[1] - 14, FLY[1] - 4, FLY[1] + 10, FLY[1] + 22], [0, 1, 1, 0], clamp);
  if (rise <= 0) return null;
  const hit = th.k >= FLY[1];
  const base = farHillY(POPPER_X) + 60;
  return (
    <Mini
      x={POPPER_X}
      y={base - rise * 120}
      scale={0.95}
      pose={{ armL: { a: -150, b: 10 }, armR: { a: 150, b: -10 }, tilt: hit ? -12 : 0 }}
      skin={skin}
      hat="santa"
      mouth={hit ? "o" : "smile"}
    />
  );
};

// ---------- sleigh flyby (sky) ----------
const SLEIGH_EVERY = 300; // a pass every 10 s
const SLEIGH_START = 70; // first pass after the hook card is gone
const SLEIGH_CROSS = 150; // frames to cross the screen

const Reindeer: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const kick = Math.sin(t / 3) * 25;
  const ink = { stroke: COLORS.ink, strokeWidth: 6, ...ROUND };
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-28, -10, 14, 30].map((lx, i) => (
        <path key={lx} d={`M ${lx} 10 l ${Math.sin(((i % 2 ? kick : -kick) * Math.PI) / 180) * 24} 26`} {...ink} fill="none" />
      ))}
      <ellipse cx={0} cy={0} rx={42} ry={20} fill="#A86B3C" {...ink} />
      <path d="M 34 -8 L 50 -34" {...ink} fill="none" />
      <ellipse cx={58} cy={-40} rx={16} ry={12} fill="#A86B3C" {...ink} />
      <path d="M 52 -50 L 46 -72 M 48 -64 L 38 -70 M 62 -52 L 66 -74 M 65 -66 L 76 -70" {...ink} fill="none" />
      <circle cx={74} cy={-38} r={5} fill={COLORS.ink} />
    </g>
  );
};

// Cued pass: flies in high over the wide shot, then dives to just above Bulb's head (y ~700, inside a Bulb zoom
// shot) and crosses behind him slowly while the cued line plays (DIVE_IN/DIVE_OUT = the Bulb zoom view's edges).
const DIVE_IN = 640;
const DIVE_OUT = 1010;
const LEAD = 60; // frames of high flight before the cued line starts
const cuedPass = (t: number, c: { from: number; to: number }) => {
  if (t < c.from - LEAD || t > c.to + 40) return null;
  const x = interpolate(t, [c.from - LEAD, c.from + 6, c.to, c.to + 40], [-320, DIVE_IN, DIVE_OUT, 1500], clamp);
  const y = interpolate(x, [-320, 420, DIVE_IN, 1500], [330, 330, 700, 660], clamp) + Math.sin(t / 6) * 6;
  const s = interpolate(x, [420, DIVE_IN], [0.85, 0.42], clamp);
  return { x, y, s };
};
const loopPass = (t: number) => {
  if (t < SLEIGH_START) return null;
  const k = (t - SLEIGH_START) % SLEIGH_EVERY;
  if (k > SLEIGH_CROSS) return null;
  const x = interpolate(k, [0, SLEIGH_CROSS], [-320, 1400]);
  const y = 330 - (k / SLEIGH_CROSS) * 60 + Math.sin(k / 6) * 8;
  return { x, y, s: 0.85 };
};

const Sleigh: React.FC<{ t: number; skin: string; cues: ExtrasCues["sleighs"] }> = ({ t, skin, cues }) => {
  const pass = cues.length ? cues.map((c) => cuedPass(t, c)).find((p) => p) : loopPass(t);
  if (!pass) return null;
  const { x, y, s } = pass;
  const ink = { stroke: COLORS.ink, strokeWidth: 6, ...ROUND };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 40 -6 L 120 -22" stroke="#6B4A33" strokeWidth={4} fill="none" />
      <Reindeer x={160} y={-24} t={t} />
      <Mini x={-10} y={-4} scale={0.7} skin={skin} hat="santa" color={HAT.red} pose={{ armR: { a: 110, b: -30 }, armL: { a: -30, b: 10 } }} />
      {/* sleigh body + runner */}
      <path d="M -70 -40 L -70 8 Q -70 24 -50 24 L 30 24 Q 50 24 52 0 L 56 -20" fill={HAT.red} {...ink} />
      <path d="M -84 40 L 40 40 Q 66 40 66 20" fill="none" {...ink} />
      <path d="M -50 24 L -50 40 M 20 24 L 20 40" {...ink} fill="none" />
      {/* sack of presents */}
      <circle cx={-56} cy={-46} r={20} fill="#C9A66B" {...ink} />
    </g>
  );
};

// ---------- the set ----------
export const SceneExtras: React.FC<{ name: ExtrasName; slot: ExtrasSlot; t: number; night: boolean }> = ({ name, slot, t, night }) => {
  const cues = React.useContext(ExtrasCuesContext);
  if (name !== "christmas") return null;
  const skin = night ? "#D9DDF0" : COLORS.skin;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {slot === "sky" && <Sleigh t={t} skin={skin} cues={cues.sleighs} />}
      {slot === "behind" && <Popper t={t} skin={skin} />}
      {slot === "far" && (
        <>
          <Kid who="A" t={t} skin={skin} />
          <Kid who="B" t={t} skin={skin} />
          <Snowball t={t} />
        </>
      )}
    </svg>
  );
};
