import type { HandShape, LimbPose } from "../characters/parts/Limb";
import type { StixExpression } from "../characters/stix/Stix";
import { STIX } from "../characters/stix/Stix";
import { dribbleLift, reach, rotateAround } from "./motion";

// Gesture library for Stix. Each gesture is a target pose (blended in/out by the actor)
// plus optional secondary motion and face overrides while it is held.
// Arms: R = screen-right arm. Flip the actor to gesture the other way.

export const GESTURES = ["headTilt", "point", "facepalm", "shrug", "thumbsUp", "sixSeven", "dribble"] as const;
export type Gesture = (typeof GESTURES)[number];

type Arm = LimbPose & { hand?: HandShape };

export type GestureDef = {
  armL?: Arm;
  armR?: Arm;
  headTilt?: number;
  /** extra motion while held; t = frames since start, w = blend weight. armL/armR = degrees added on top */
  secondary?: (t: number, w: number) => { headTilt?: number; dy?: number; armL?: Partial<LimbPose>; armR?: Partial<LimbPose> };
  face?: StixExpression;
};

const ARM_LEN = { upper: 140, lower: 125 };
const FACEPALM_TILT = 10;
// palm lands over the right lens; target follows the tilted head
const facepalmTarget = rotateAround(
  { x: STIX.lensRight.x + 30, y: STIX.lensRight.y + 80 },
  STIX.neck,
  FACEPALM_TILT,
);

export const GESTURE_DEFS: Record<Gesture, GestureDef> = {
  headTilt: {
    headTilt: 14,
    secondary: (t, w) => ({ headTilt: Math.sin(t * 0.12) * 2 * w }),
  },
  point: {
    armR: { upper: 84, lower: 6, hand: "point" },
    headTilt: 4,
    face: { look: { x: 6, y: 0 } },
  },
  facepalm: {
    armR: { ...reach(STIX.shoulders, 1, facepalmTarget, ARM_LEN.upper, ARM_LEN.lower), hand: "palm" },
    headTilt: FACEPALM_TILT,
    // slow disappointed head shake once the hand lands
    secondary: (t, w) => ({ headTilt: t > 8 ? Math.sin((t - 8) * 0.35) * 3 * w : 0 }),
    face: { eyes: "closed", mouth: "frown", brows: "worried" },
  },
  shrug: {
    armL: { upper: 22, lower: 108, hand: "dot" },
    armR: { upper: 22, lower: 108, hand: "dot" },
    headTilt: -6,
    secondary: (t, w) => ({ dy: -Math.max(0, Math.sin(Math.min(t, 10) / 10 * Math.PI)) * 14 * w }),
    face: { brows: "up", mouth: "flat", eyes: "half" },
  },
  thumbsUp: {
    armR: { upper: 100, lower: 60, hand: "thumbsUp" },
    headTilt: -5,
    face: { eyes: "happy", mouth: "grin" },
  },
  // dribble: right hand pushes the ball down and follows it up; Basketball.tsx draws the ball
  // (DribbleBall) on the same rhythm, so the hand meets it at the top of every bounce.
  dribble: {
    armR: { upper: 32, lower: 22, hand: "palm" },
    headTilt: -3,
    secondary: (t, w) => {
      const lift = dribbleLift(t);
      return { armR: { upper: lift * 12, lower: -lift * 4 }, headTilt: Math.sin(t * 0.18) * 1.5 * w };
    },
    face: { look: { x: 4, y: 7 } },
  },
  // "6-7": both hands up in front at chest height, palms up, bobbing out of phase (the meme)
  sixSeven: {
    armL: { upper: 70, lower: 85, hand: "palm" },
    armR: { upper: 70, lower: 85, hand: "palm" },
    secondary: (t, w) => {
      const s = Math.sin(t * 0.34) * 17 * w;
      return { armL: { upper: s }, armR: { upper: -s } };
    },
  },
};
