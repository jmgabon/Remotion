import { Easing, interpolate } from "remotion";
import type { LimbPose } from "../characters/parts/Limb";
import type { HandShape } from "../characters/parts/Limb";

// Whole-body actions for Stix (script field "action"). Pure timing maths, shared by the actor
// (pose / position) and the episode (which background to draw, clipping, dust).
//
//   strain → drop → fall      "action": "fall"  — knees buckle, he drops through the floor at the
//                                                 line's last word, then keeps falling (scene scrolls)
//   fall → land → stand       "action": "land"  — falls in from the sky and lands just before the line
//   stand                     "action": "none"  — back to normal

export type ActionMode = "stand" | "strain" | "drop" | "fall" | "land";
export type ActionBeat = { at: number; action: ActionMode };

export const ACTION_TIMING = {
  /** frames the drop through the floor takes (off the bottom of the screen) */
  drop: 10,
  /** frames Stix takes to fall into view at the start of the falling scene */
  enter: 10,
  /** frames of falling through the new sky before the landing scene (land action) */
  landSky: 14,
  /** frames from the top of the landing scene to the ground */
  landDrop: 10,
  /** frames of squash after touching down */
  impact: 12,
} as const;

/** Where Stix's feet are while falling (scene coords). */
export const FALL_Y = 1560;

export const actionAt = (beats: ActionBeat[], frame: number) => {
  let cur: ActionBeat = { at: -1000, action: "stand" };
  for (const b of beats) if (b.at <= frame && b.at >= cur.at) cur = b;
  return { mode: cur.action, since: frame - cur.at, at: cur.at };
};

type Arm = LimbPose & { hand?: HandShape };
export type ActionPose = {
  /** offset from the actor's resting y (px, + = down) */
  dy: number;
  /** body rotation in degrees around the hips */
  rotate: number;
  /** y of the floor clip: parts of Stix below this scene y are hidden (drop through the floor) */
  clipBelow?: number;
  /** horizontal offset from the actor's x (px), e.g. the wind sway */
  dx?: number;
  /** override the actor's resting y (e.g. FALL_Y while falling) */
  y?: number;
  armL?: Arm;
  armR?: Arm;
  legL?: LimbPose;
  legR?: LimbPose;
  /** shake in px */
  shakeX: number;
};

const ease = (frame: number, a: number, b: number, from: number, to: number, e = Easing.linear) =>
  interpolate(frame, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** Flailing arms + kicking legs (free fall), animated by t. */
const flail = (t: number): Pick<ActionPose, "armL" | "armR" | "legL" | "legR"> => {
  const s = Math.sin(t * 0.55);
  const c = Math.cos(t * 0.55);
  return {
    armL: { upper: 150 + s * 18, lower: 25 + c * 25, hand: "palm" },
    armR: { upper: 150 - s * 18, lower: 25 - c * 25, hand: "palm" },
    legL: { upper: 30 + c * 12, lower: -55 + s * 25 },
    legR: { upper: 30 - c * 12, lower: -55 - s * 25 },
  };
};

/**
 * Pose for the current action. `ground` is the scene's floor y, `groundY` the actor's resting y.
 * `t` = frames since the action beat started; `frame` = absolute frame (for loops).
 */
export type ActionOptions = {
  /** windy planet (Neptune): the fall becomes a falling-leaf sway, blown side to side */
  wind?: boolean;
};

/** Neptune fall: swings side to side in an arc (highest at the ends), body tilts with the
 *  swing, arms and legs trail behind like a flag. One swing = WIND_SWING frames. */
export const WIND_SWING = 28;
/** Same gust rhythm for everything else in the wind (clouds, Bulb). lag in frames, so they trail Stix. */
export const windSway = (frame: number, lag = 0) => Math.sin(((frame - lag) * Math.PI) / WIND_SWING);
export const windLean = (frame: number, lag = 0) => Math.cos(((frame - lag) * Math.PI) / WIND_SWING);
const windFall = (t: number, frame: number): ActionPose => {
  const ph = (frame * Math.PI) / WIND_SWING;
  const s = Math.sin(ph); // position: -1 left … 1 right
  const v = Math.cos(ph); // velocity: + = moving right
  const enter = ease(t, 0, ACTION_TIMING.enter, -1500, 0, Easing.out(Easing.cubic));
  const f = flail(frame);
  const flap = Math.sin(frame * 0.9); // fast flapping hands
  return {
    y: FALL_Y,
    dx: s * 105,
    dy: enter + Math.cos(2 * ph) * 45,
    rotate: -v * 20,
    shakeX: Math.sin(frame * 1.7) * 3,
    // arms up and out beside the head (never over the face), trailing the swing
    armL: { upper: 110 - v * 12, lower: 15 + flap * 15, hand: "palm" },
    armR: { upper: 110 + v * 12, lower: 15 - flap * 15, hand: "palm" },
    legL: f.legL && { ...f.legL, upper: f.legL.upper - v * 25 },
    legR: f.legR && { ...f.legR, upper: f.legR.upper + v * 25 },
  };
};

export const actionPose = (
  mode: ActionMode,
  t: number,
  frame: number,
  ground: number,
  opts: ActionOptions = {},
): ActionPose => {
  const T = ACTION_TIMING;
  switch (mode) {
    case "strain": {
      // knees slowly buckle under the weight, trembling more and more
      const k = Math.min(1, t / 60);
      return {
        dy: k * 70,
        rotate: 0,
        shakeX: Math.sin(frame * 2.1) * (2 + k * 6),
        legL: { upper: 10 + k * 30, lower: -10 - k * 60 },
        legR: { upper: 10 + k * 30, lower: -10 - k * 60 },
        armL: { upper: 30 + k * 10, lower: 40, hand: "fist" },
        armR: { upper: 30 + k * 10, lower: 40, hand: "fist" },
      };
    }
    case "drop":
      // plunges through the floor, accelerating; arms fly up
      return {
        dy: 70 + ease(t, 0, T.drop, 0, 1400, Easing.in(Easing.quad)),
        rotate: ease(t, 0, T.drop, 0, -8),
        clipBelow: ground + 6,
        shakeX: 0,
        armL: { upper: 165, lower: 10, hand: "palm" },
        armR: { upper: 165, lower: 10, hand: "palm" },
        legL: { upper: 20, lower: -20 },
        legR: { upper: 20, lower: -20 },
      };
    case "fall": {
      if (opts.wind) return windFall(t, frame);
      // falls into view from above, then flails in place while the scene streams up
      const enter = ease(t, 0, T.enter, -1500, 0, Easing.out(Easing.cubic));
      return {
        y: FALL_Y,
        dy: enter + Math.sin(frame * 0.18) * 18,
        rotate: Math.sin(frame * 0.09) * 7,
        shakeX: Math.sin(frame * 1.7) * 3,
        ...flail(frame),
      };
    }
    case "land": {
      // falls from the top of the scene, hits the ground, squashes and stands up
      if (t < T.landDrop) {
        return {
          dy: ease(t, 0, T.landDrop, -1700, 0, Easing.in(Easing.quad)),
          rotate: Math.sin(frame * 0.09) * 6,
          shakeX: 0,
          ...flail(frame),
        };
      }
      const k = t - T.landDrop; // 0 at touchdown
      const squash = k < T.impact ? Math.sin((k / T.impact) * Math.PI) : 0;
      return {
        dy: squash * 60,
        rotate: 0,
        shakeX: 0,
        legL: { upper: 10 + squash * 35, lower: -10 - squash * 70 },
        legR: { upper: 10 + squash * 35, lower: -10 - squash * 70 },
        armL: { upper: 22 + squash * 50, lower: -8 + squash * 30, hand: "dot" },
        armR: { upper: 22 + squash * 50, lower: -8 + squash * 30, hand: "dot" },
      };
    }
    default:
      return { dy: 0, rotate: 0, shakeX: 0 };
  }
};

/** Frame of touchdown for a land beat that starts at `at`. */
export const touchdownAt = (landBeatAt: number) => landBeatAt + ACTION_TIMING.landDrop;
