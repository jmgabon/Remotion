import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Stix, STIX, STIX_DEFAULT_POSE, StixExpression, StixPose } from "../characters/stix/Stix";
import { Bulb, BulbProps } from "../characters/bulb/Bulb";
import { EMOTION_DEFS, Emotion, Extra } from "./emotions";
import { GESTURE_DEFS, Gesture } from "./gestures";
import { ActionBeat, actionAt, actionPose, windLean, windSway } from "./actions";
import { Diaper } from "../characters/props/Diaper";
import { DribbleBall } from "../characters/props/Basketball";
import { SantaHat } from "../characters/props/SantaHat";
import { SpaceHelmet } from "../characters/props/SpaceHelmet";
import { AngerMark, Blush, QuestionMark, ShockLines, SweatDrop } from "./Extras";
import { mouthOpenAt, TimedLine } from "../voice/episodeAudio";
import { hop, holdWeight, idleBob, idleSway, isBlinking, lerp, lerpLimb, pop, shake } from "./motion";

/**
 * A beat on a character's timeline (frames are relative to the enclosing Sequence).
 * emotion: switches the face from `at` onwards. gesture: held from `at` until `until`.
 */
export type Wear = "diaper" | "santa-hat" | "helmet" | "none";
export type Beat = { at: number; emotion?: Emotion; gesture?: Gesture; until?: number; wear?: Wear };

/** The last `wear` beat at or before `frame` (Stix starts with nothing on). */
const currentWear = (beats: Beat[], frame: number) => {
  let cur: { wear: Wear; at: number } = { wear: "none", at: -1000 };
  for (const b of beats) if (b.wear && b.at <= frame && b.at >= cur.at) cur = { wear: b.wear, at: b.at };
  return cur;
};

const currentEmotion = (beats: Beat[], frame: number) => {
  let cur: { emotion: Emotion; at: number } = { emotion: "neutral", at: -1000 };
  for (const b of beats) if (b.emotion && b.at <= frame && b.at >= cur.at) cur = { emotion: b.emotion, at: b.at };
  return cur;
};

const BLINKABLE = new Set(["open", "wide", "half"]);

export type SpeechProps = {
  timeline: TimedLine[];
  /** absolute frame where the enclosing Sequence starts (0 when the actor is not in one) */
  from?: number;
  /** which script character this actor voices; defaults to "stix" / "bulb" */
  character?: string;
};

/** While the character's own line is loud enough, swap the emotion's mouth for the talking one. */
const talkingMouth = (speech: SpeechProps | undefined, fallback: string, frame: number) => {
  if (!speech) return {};
  const open = mouthOpenAt(speech.timeline, speech.character ?? fallback, frame + (speech.from ?? 0));
  return open > 0 ? { mouth: "talk" as const, mouthOpen: open } : {};
};

const bodyReaction = (kind: string | undefined, t: number) => {
  switch (kind) {
    case "bounce":
      return { dx: 0, dy: hop(t, 0, 16, 8) + hop(t, 8, 10, 8) };
    case "jump":
      return { dx: 0, dy: hop(t, 0, 56, 12) };
    case "shake":
      return { dx: shake(t, 0, 10, 20), dy: 0 };
    default:
      return { dx: 0, dy: 0 };
  }
};

// Where each extra sits on Stix's head (Stix coordinates, tilts with the head).
const StixExtras: React.FC<{ extras: Extra[]; t: number; p: number }> = ({ extras, t, p }) => (
  <>
    {extras.indexOf("blush") >= 0 && <Blush left={{ x: 188, y: 262 }} right={{ x: 412, y: 262 }} pop={p} />}
    {extras.indexOf("sweat") >= 0 && <SweatDrop at={{ x: 468, y: 96 }} t={t} pop={p} scale={1.3} />}
    {extras.indexOf("anger") >= 0 && <AngerMark at={{ x: 148, y: 42 }} t={t} pop={p} scale={1.4} />}
    {extras.indexOf("question") >= 0 && <QuestionMark at={{ x: 500, y: -10 }} t={t} pop={p} scale={1.5} />}
    {extras.indexOf("shock") >= 0 && <ShockLines at={STIX.headCenter} r={STIX.headRadius} t={t} pop={p} />}
  </>
);

export type StixActorProps = {
  x: number;
  y: number;
  scale?: number;
  flip?: boolean;
  beats?: Beat[];
  /** seed for idle/blink timing, so two Stixes never blink in sync */
  seed?: string;
  /** episode timeline: the mouth moves on this character's lines only */
  speech?: SpeechProps;
  /** whole-body actions (fall / land, see actions.ts); `y` is the floor they start from */
  actions?: ActionBeat[];
  /** windy scene (Neptune): a fall sways side to side, see actions.ts */
  wind?: boolean;
  children?: React.ReactNode;
};

/** Stix with idle, blinking, emotions (+extras) and gestures driven by beats. */
export const StixActor: React.FC<StixActorProps> = ({
  x,
  y,
  scale = 1,
  flip,
  beats = [],
  seed = "stix",
  speech,
  actions = [],
  wind,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const act = actionAt(actions, frame);
  const ap = actionPose(act.mode, act.since, frame, y, { wind });

  const emo = currentEmotion(beats, frame);
  const def = EMOTION_DEFS[emo.emotion];
  const since = frame - emo.at;
  const emoPop = pop(frame, emo.at, fps);

  // gestures: blend every active one (normally just one)
  let pose: Required<StixPose> = {
    ...STIX_DEFAULT_POSE,
    ...(ap.armL && { armL: ap.armL }),
    ...(ap.armR && { armR: ap.armR }),
    ...(ap.legL && { legL: ap.legL }),
    ...(ap.legR && { legR: ap.legR }),
  };
  let face: StixExpression = {};
  let gTilt = 0;
  let gDy = 0;
  let dribble = { weight: 0, t: 0 };
  for (const b of beats) {
    if (!b.gesture) continue;
    const until = b.until ?? b.at + 30;
    const w = holdWeight(frame, b.at, until, fps);
    if (w <= 0) continue;
    if (b.gesture === "dribble" && w > dribble.weight) dribble = { weight: w, t: frame - b.at };
    const g = GESTURE_DEFS[b.gesture];
    const sec = g.secondary?.(frame - b.at, w) ?? {};
    // gesture target, then its secondary motion (extra degrees on the upper/lower segment)
    const arm = (rest: typeof pose.armL, tgt: typeof g.armL, d?: { upper?: number; lower?: number }) => {
      const p = tgt ? { ...lerpLimb(rest, tgt, w), hand: w > 0.45 ? tgt.hand : rest.hand } : rest;
      return d ? { ...p, upper: p.upper + (d.upper ?? 0), lower: p.lower + (d.lower ?? 0) } : p;
    };
    pose = { ...pose, armL: arm(pose.armL, g.armL, sec.armL), armR: arm(pose.armR, g.armR, sec.armR) };
    gTilt += (g.headTilt ?? 0) * w + (sec.headTilt ?? 0);
    gDy += sec.dy ?? 0;
    if (w > 0.45 && g.face) face = { ...face, ...g.face };
  }

  const expression: StixExpression = { ...def.stix, ...face, ...talkingMouth(speech, "stix", frame) };
  if (isBlinking(frame, seed) && BLINKABLE.has(expression.eyes ?? "open")) expression.eyes = "closed";

  const react = bodyReaction(def.body, since);
  const wearNow = currentWear(beats, frame);
  pose.headTilt = idleSway(frame, seed) + lerp(0, def.tilt ?? 0, Math.min(1, emoPop)) + gTilt;

  const baseY = ap.y ?? y;
  const sx = x + (react.dx + ap.shakeX + (ap.dx ?? 0)) * scale;
  const sy = baseY + (idleBob(frame, seed, 3) + react.dy + gDy + ap.dy) * scale;
  const hipY = sy - (STIX.ground - STIX.hips.y) * scale;
  const stix = (
    <Stix
      x={sx}
      y={sy}
      scale={scale}
      flip={flip}
      expression={expression}
      pose={pose}
      headExtras={<StixExtras extras={def.extras} t={since} p={emoPop} />}
      wear={wearNow.wear === "diaper" ? <Diaper pop={Math.min(1, pop(frame, wearNow.at, fps))} /> : null}
      hat={
        wearNow.wear === "santa-hat" ? (
          <SantaHat
            pop={wearNow.at <= 0 ? 1 : Math.min(1, pop(frame, wearNow.at, fps))}
            swing={Math.sin(frame / 9) * 6 - (pose.headTilt ?? 0) * 0.8}
          />
        ) : wearNow.wear === "helmet" ? (
          <SpaceHelmet pop={wearNow.at <= 0 ? 1 : Math.min(1, pop(frame, wearNow.at, fps))} />
        ) : null
      }
    >
      {children}
      {dribble.weight > 0.01 && <DribbleBall t={dribble.t} weight={dribble.weight} />}
    </Stix>
  );
  if (!ap.rotate && ap.clipBelow === undefined) return stix;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        clipPath: ap.clipBelow !== undefined ? `inset(0 0 ${1920 - ap.clipBelow}px 0)` : undefined,
      }}
    >
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${sx}px ${hipY}px`, transform: `rotate(${ap.rotate}deg)` }}>
        {stix}
      </div>
    </div>
  );
};

export type BulbActorProps = Omit<BulbProps, "expression" | "pose" | "rays"> & {
  beats?: Beat[];
  seed?: string;
  speech?: SpeechProps;
  /** frames since a wind started (Neptune fall); Bulb sways with it but keeps his face. undefined = calm */
  windSince?: number;
};

/** Bulb floats, blinks and reacts to emotion beats (rays on happy / shocked). */
export const BulbActor: React.FC<BulbActorProps> = ({ x, y, beats = [], seed = "bulb", speech, windSince, ...rest }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const emo = currentEmotion(beats, frame);
  const def = EMOTION_DEFS[emo.emotion];
  const since = frame - emo.at;
  const react = bodyReaction(def.body, since);
  const expression = { ...def.bulb, ...talkingMouth(speech, "bulb", frame) };
  if (isBlinking(frame, seed) && BLINKABLE.has(expression.eyes ?? "half")) expression.eyes = "closed";
  const scale = rest.scale ?? 1;
  // wind: blown side to side a little behind Stix (lag 6), ramps in over 15 frames
  const gust = windSince === undefined ? 0 : Math.min(1, Math.max(0, windSince) / 15);
  const windDx = windSway(frame, 6) * 75 * gust;
  const tilt =
    idleSway(frame, seed, 4, 90) + lerp(0, def.tilt ?? 0, Math.min(1, pop(frame, emo.at, fps))) - windLean(frame, 6) * 14 * gust;
  return (
    <Bulb
      {...rest}
      x={x + (react.dx + windDx) * scale}
      y={y + (idleBob(frame, seed, 9, 54) + react.dy * 0.6) * scale}
      rays={emo.emotion === "shocked" || emo.emotion === "happy"}
      expression={expression}
      pose={{ tilt }}
    />
  );
};
