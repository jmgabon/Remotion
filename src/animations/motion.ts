import { Easing, interpolate, random, spring } from "remotion";
import type { LimbPose, Point } from "../characters/parts/Limb";

// Small, dependency-free motion helpers shared by the actors and the camera.

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Idle body bob in px: a slow breathing sine, phase-shifted per character. */
export const idleBob = (frame: number, seed: string, amp = 4, periodFrames = 66) =>
  Math.sin((frame / periodFrames) * Math.PI * 2 + random(`${seed}-bob`) * 6.28) * amp;

/** Very slow sway in degrees, used for head / Bulb tilt while idle. */
export const idleSway = (frame: number, seed: string, amp = 1.5, periodFrames = 140) =>
  Math.sin((frame / periodFrames) * Math.PI * 2 + random(`${seed}-sway`) * 6.28) * amp;

const BLINK_FRAMES = 4;

/**
 * Deterministic random blinking: a blink every ~2–4.5 s, sometimes a double blink.
 * Returns true on the frames where the eyes should be shut.
 */
export const isBlinking = (frame: number, seed: string) => {
  let t = 10 + Math.floor(random(`${seed}-blink-0`) * 20);
  for (let i = 1; t <= frame; i++) {
    const local = frame - t;
    if (local < BLINK_FRAMES) return local > 0;
    const double = random(`${seed}-dbl-${i}`) < 0.25;
    if (double && local >= BLINK_FRAMES + 2 && local < BLINK_FRAMES * 2 + 2) {
      return local > BLINK_FRAMES + 2;
    }
    t += 60 + Math.floor(random(`${seed}-blink-${i}`) * 75);
  }
  return false;
};

/** Spring 0 → ~1 (with a little overshoot) starting at `from`. */
export const pop = (frame: number, from: number, fps: number, damping = 11) =>
  frame < from
    ? 0
    : spring({ frame: frame - from, fps, config: { damping, stiffness: 180, mass: 0.6 } });

/** Weight of a gesture held from `from` until `until`: springs in, eases out over `outFrames`. */
export const holdWeight = (
  frame: number,
  from: number,
  until: number,
  fps: number,
  outFrames = 6,
) => {
  if (frame < from || frame >= until) return 0;
  // a gesture that starts on frame 0 is already being held on frame 0: springing it in would leave
  // the opening frame with the default pose (EP007: no ball in Stix's hand on the first frame)
  const inW = from <= 0 ? 1 : pop(frame, from, fps, 12);
  const outW = interpolate(frame, [until - outFrames, until], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  return inW * outW;
};

/** Damped side-to-side shake (px or degrees). */
export const shake = (frame: number, from: number, amp: number, frames = 18) => {
  const t = frame - from;
  if (t < 0 || t > frames) return 0;
  return Math.sin(t * 2.4) * amp * (1 - t / frames);
};

/** Quick upward hop that lands back at 0 (negative = up). */
export const hop = (frame: number, from: number, height: number, frames = 12) => {
  const t = frame - from;
  if (t < 0 || t > frames) return 0;
  return -Math.sin((t / frames) * Math.PI) * height;
};

export const lerpLimb = (a: LimbPose, b: LimbPose, t: number): LimbPose => ({
  upper: lerp(a.upper, b.upper, t),
  lower: lerp(a.lower, b.lower, t),
});

/** Dribble bounce rhythm: 0 = ball on the floor, 1 = at the top of the bounce. */
export const DRIBBLE_BEAT = 0.42;
// start at the top so frame 0 shows the ball in his hand, then let it fall into the bounce
export const dribbleLift = (t: number) => Math.abs(Math.cos(t * DRIBBLE_BEAT));

/**
 * Two-bone IK in the limb convention of Limb.tsx (angles from straight down,
 * positive = away from the body). elbowOut keeps the elbow on the outer side.
 */
export const reach = (
  origin: Point,
  side: 1 | -1,
  target: Point,
  upperLen: number,
  lowerLen: number,
  elbowOut = true,
): LimbPose => {
  const dx = side * (target.x - origin.x);
  const dy = target.y - origin.y;
  const d = Math.min(Math.hypot(dx, dy), upperLen + lowerLen - 0.5);
  const toTarget = Math.atan2(dx, dy);
  const alpha = Math.acos(
    clamp01((upperLen ** 2 + d ** 2 - lowerLen ** 2) / (2 * upperLen * d)),
  );
  const beta = Math.acos(
    Math.max(-1, Math.min(1, (upperLen ** 2 + lowerLen ** 2 - d ** 2) / (2 * upperLen * lowerLen))),
  );
  const deg = (r: number) => (r * 180) / Math.PI;
  return elbowOut
    ? { upper: deg(toTarget - alpha), lower: 180 - deg(beta) }
    : { upper: deg(toTarget + alpha), lower: -(180 - deg(beta)) };
};

/** Rotate p around c by deg (clockwise in screen space, like SVG rotate). */
export const rotateAround = (p: Point, c: Point, deg: number): Point => {
  const r = (deg * Math.PI) / 180;
  const x = p.x - c.x;
  const y = p.y - c.y;
  return { x: c.x + x * Math.cos(r) - y * Math.sin(r), y: c.y + x * Math.sin(r) + y * Math.cos(r) };
};
